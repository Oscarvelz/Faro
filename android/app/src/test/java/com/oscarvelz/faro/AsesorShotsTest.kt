package com.oscarvelz.faro

import android.content.Context
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.testing.unit.hasTestTag
import androidx.glance.testing.unit.hasText
import androidx.glance.appwidget.testing.unit.runGlanceAppWidgetUnitTest
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.Instant
import java.time.LocalDate
import java.time.YearMonth

/**
 * La torre del Asesor bajo la lupa de Glance (Tiempo 1): la cara se compone
 * desde una foto de la forma nueva (la de widget-sample-es con el bloque del
 * Asesor inyectado, como la página nueva la escribe) y se juzga por sus
 * piezas y sus textos en los dos tamaños y en las tres caras del ojo.
 * La foto en píxeles la da el paso del emulador; aquí se prueba que la
 * torre se compone entera y dice lo que la maqueta dice.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
class AsesorShotsTest {

    /** La foto del libro de la maqueta, fresca: nació ahora y su mes es el corriente. */
    private fun foto(lock: Boolean = false): Snap {
        val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
        val o = JSONObject(raw)
        val hoy = LocalDate.now()
        o.put("at", Instant.now().toString())
        o.put("month", YearMonth.from(hoy).toString())
        o.put("hide", false)
        o.put("lock", lock)
        o.put("pace", JSONObject()
            .put("status", "ready").put("verdict", "under")
            .put("spent", 40000).put("expected", 52000).put("projected", 90000).put("income", 150000))
        o.put("day", JSONObject()
            .put("due", JSONObject().put("name", "Luz").put("on", hoy.plusDays(1).toString()).put("amt", 8640).put("rel", "vence mañana"))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        return Snap.parse(o)
    }

    /** La misma foto fresca, con la respuesta de hoy en el registro. */
    private fun fotoRespuesta(): Snap {
        val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
        val o = JSONObject(raw)
        val hoy = LocalDate.now()
        o.put("at", Instant.now().toString())
        o.put("month", YearMonth.from(hoy).toString())
        o.put("hide", false)
        o.put("lock", false)
        o.put("pace", JSONObject()
            .put("status", "ready").put("verdict", "under")
            .put("spent", 40000).put("expected", 52000).put("projected", 90000).put("income", 150000))
        o.put("day", JSONObject()
            .put("due", JSONObject().put("name", "Luz").put("on", hoy.plusDays(1).toString()).put("amt", 8640).put("rel", "vence mañana"))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        o.put("respuesta", JSONObject()
            .put("q", "¿Cómo voy?")
            .put("verdict", "Vas bien.")
            .put("note", "Hoy te quedan $1,110.36 con tus pagos ya apartados.")
            .put("at", "2026-12-25T14:00:00.000Z"))
        return Snap.parse(o)
    }

    private fun cara(snap: Snap, modo: Int): AsesorFace {
        val ctx = ApplicationProvider.getApplicationContext<Context>()
        return AsesorFace.of(ctx, snap, modo, 7)
    }

    private fun ctx(): Context = ApplicationProvider.getApplicationContext()

    @Test fun laRespuestaSeLeeDeLaFoto() {
        val a = fotoRespuesta().asesor
        assertEquals("¿Cómo voy?", a?.respQ)
        assertEquals("Vas bien.", a?.respVerdict)
        assertEquals("2026-12-25T14:00:00.000Z", a?.respAt)
    }

    @Test fun laRespuestaMandaHastaQueSeCierra() {
        val snap = fotoRespuesta()
        val hoy = LocalDate.now()
        val abierta = AsesorFace.de(snap, AsesorMode.SHOW, 7, hoy, "")
        assertEquals(AsesorFace.RESPUESTA, abierta.kind)
        assertEquals("Vas bien.", abierta.respVerdict)
        // Cerrada esa respuesta, el vistazo vuelve; con la cifra oculta
        // o con llave, la respuesta no se enseña.
        assertEquals(AsesorFace.DATA, AsesorFace.de(snap, AsesorMode.SHOW, 7, hoy, "2026-12-25T14:00:00.000Z").kind)
        assertEquals(AsesorFace.DATA, AsesorFace.de(snap, AsesorMode.HIDE, 7, hoy, "").kind)
    }

    @Test fun torreConRespuesta() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(342.dp, 234.dp))
        provideComposable { Torre(cara(fotoRespuesta(), AsesorMode.SHOW)) }
        onNode(hasTestTag("w-respuesta")).assert(hasText("Vas bien."))
        onNode(hasTestTag("w-nombre")).assert(hasText("Asesor de Faro"))
    }

    @Test fun torreConDia() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(342.dp, 421.dp))
        provideComposable { Torre(cara(foto(), AsesorMode.SHOW)) }
        onNode(hasTestTag("w-nombre")).assert(hasText("Asesor de Faro"))
        onNode(hasTestTag("w-figura")).assert(hasText("$1,110.36"))
        onNode(hasTestTag("w-ritmo")).assert(hasText("Ritmo: vas bien"))
        onNode(hasTestTag("w-vence")).assert(hasText("Luz vence mañana, ya apartados de tu QUEDA"))
        onNode(hasTestTag("w-ayer")).assert(hasText("Ayer: lo mayor fue Comida fuera"))
    }

    @Test fun torreCortaSinDia() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(342.dp, 234.dp))
        provideComposable { Torre(cara(foto(), AsesorMode.SHOW)) }
        onNode(hasTestTag("w-figura")).assert(hasText("$1,110.36"))
        onNode(hasTestTag("w-vence")).assertDoesNotExist()
    }

    @Test fun caraOculta() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(360.dp, 292.dp))
        provideComposable { Torre(cara(foto(), AsesorMode.HIDE)) }
        onNode(hasTestTag("w-figura")).assert(hasText("• • • •"))
        onNode(hasTestTag("w-ritmo")).assert(hasText("Ritmo: vas bien"))
    }

    @Test fun caraConLlave() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(360.dp, 292.dp))
        provideComposable { Torre(cara(foto(lock = true), AsesorMode.LOCK)) }
        onNode(hasTestTag("w-llave")).assert(hasText("Faro está con llave"))
        onNode(hasTestTag("w-figura")).assertDoesNotExist()
    }

    /** La misma foto pero vieja: nació el mes pasado, su cifra no es la de hoy. */
    private fun fotoVieja(): Snap {
        val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
        val o = JSONObject(raw)
        val antes = YearMonth.now().minusMonths(1)
        o.put("at", antes.atDay(15).atTime(11, 42).toInstant(java.time.ZoneOffset.UTC).toString())
        o.put("month", antes.toString())
        o.put("hide", false)
        o.put("lock", false)
        o.put("day", JSONObject()
            .put("due", JSONObject().put("name", "Luz").put("on", antes.atDay(16).toString()).put("amt", 8640).put("rel", "vence hoy"))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        return Snap.parse(o)
    }

    @Test fun caraSinDato() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(360.dp, 292.dp))
        provideComposable { Torre(cara(fotoVieja(), AsesorMode.SHOW)) }
        onNode(hasTestTag("w-sindato")).assert(hasText("Sin dato"))
        onNode(hasTestTag("w-figura")).assertDoesNotExist()
    }

    /* ---------- la barra y la cifra ---------- */

    @Test fun barraConDato() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(342.dp, 58.dp))
        provideComposable { Cara(cara(foto(), AsesorMode.SHOW)) }
        onNode(hasTestTag("w-figura")).assert(hasText("$1,110.36"))
        onNode(hasTestTag("w-vence")).assertDoesNotExist()
    }

    @Test fun cifraConDato() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(160.dp, 110.dp))
        provideComposable { Cara(cara(foto(), AsesorMode.SHOW)) }
        onNode(hasTestTag("w-figura")).assert(hasText("$1,110.36"))
        onNode(hasTestTag("w-vence")).assertDoesNotExist()
    }

    @Test fun barraConLlave() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(342.dp, 58.dp))
        provideComposable { Cara(cara(foto(lock = true), AsesorMode.LOCK)) }
        onNode(hasTestTag("w-llave")).assert(hasText("Faro está con llave"))
        onNode(hasTestTag("w-figura")).assertDoesNotExist()
    }

    /* ---------- la frescura: medianoche y cruce de mes ---------- */

    /** La foto fresca de hoy, pero con el mes pasado escrito en ella. */
    private fun fotoMesAjeno(): Snap {
        val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
        val o = JSONObject(raw)
        o.put("at", Instant.now().toString())
        o.put("month", YearMonth.now().minusMonths(1).toString())
        o.put("hide", false)
        o.put("lock", false)
        o.put("day", JSONObject()
            .put("due", JSONObject().put("name", "Luz").put("on", LocalDate.now().plusDays(1).toString()).put("amt", 8640).put("rel", "vence mañana"))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        return Snap.parse(o)
    }

    @Test fun elMesAjenoEsSinDato() {
        org.junit.Assert.assertEquals(AsesorFace.SIN_DATO, cara(fotoMesAjeno(), AsesorMode.SHOW).kind)
    }

    @Test fun laMedianocheApagaLaFoto() {
        // El día forzado: la misma foto, con el hoy de su nacimiento y
        // con el hoy de mañana. Cruzada la medianoche, la cifra de ayer
        // ya no se enseña como la de hoy.
        val snap = foto()
        val hoy = LocalDate.now()
        org.junit.Assert.assertEquals(AsesorFace.DATA, AsesorFace.de(snap, AsesorMode.SHOW, 7, hoy).kind)
        org.junit.Assert.assertEquals(AsesorFace.SIN_DATO, AsesorFace.de(snap, AsesorMode.SHOW, 7, hoy.plusDays(1)).kind)
    }

    /* ---------- la lectura de la foto: formas que no deben romperla ---------- */

    private fun jsonFoto(): JSONObject {
        val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
        val o = JSONObject(raw)
        val hoy = LocalDate.now()
        o.put("at", Instant.now().toString())
        o.put("month", YearMonth.from(hoy).toString())
        o.put("hide", false)
        o.put("lock", false)
        o.put("day", JSONObject()
            .put("due", JSONObject().put("name", "Luz").put("on", hoy.plusDays(1).toString()).put("amt", 8640).put("rel", "vence mañana"))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        return o
    }

    @Test fun fotoSinDiaNiNombreNoTieneAsesor() {
        val o = jsonFoto()
        o.remove("day")
        org.junit.Assert.assertNull(Snap.parse(o).asesor)
    }

    @Test fun fotoSoloConNombre() {
        val o = jsonFoto()
        o.remove("day")
        o.put("asesorName", "Don Óscar")
        val a = Snap.parse(o).asesor
        org.junit.Assert.assertNotNull(a)
        org.junit.Assert.assertEquals("Don Óscar", a!!.name)
        org.junit.Assert.assertNull(a.dueName)
        org.junit.Assert.assertNull(a.topName)
    }

    @Test fun vencimientoSinCifraNoRompe() {
        val o = jsonFoto()
        o.getJSONObject("day").getJSONObject("due").remove("amt")
        val a = Snap.parse(o).asesor
        org.junit.Assert.assertNotNull(a)
        org.junit.Assert.assertEquals("Luz", a!!.dueName)
        org.junit.Assert.assertNull(a.dueAmt)
    }
}
