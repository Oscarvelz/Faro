package com.oscarvelz.faro

import android.content.Context
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.testing.unit.hasTestTag
import androidx.glance.testing.unit.hasText
import androidx.glance.appwidget.testing.unit.runGlanceAppWidgetUnitTest
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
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
            .put("due", JSONObject().put("name", "Luz").put("on", hoy.plusDays(1).toString()).put("amt", 8640))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        return Snap.parse(o)
    }

    private fun cara(snap: Snap, modo: Int): AsesorFace {
        val ctx = ApplicationProvider.getApplicationContext<Context>()
        return AsesorFace.of(ctx, snap, modo, 7)
    }

    private fun ctx(): Context = ApplicationProvider.getApplicationContext()

    @Test fun torreConDia() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(360.dp, 292.dp))
        provideComposable { Torre(cara(foto(), AsesorMode.SHOW)) }
        onNode(hasTestTag("w-nombre")).assert(hasText("Asesor de Faro"))
        onNode(hasTestTag("w-figura")).assert(hasText("$1,110.36"))
        onNode(hasTestTag("w-ritmo")).assert(hasText("Ritmo: vas bien"))
        onNode(hasTestTag("w-vence")).assert(hasText("Luz vence mañana, ya apartados de tu QUEDA"))
        onNode(hasTestTag("w-ayer")).assert(hasText("Ayer: lo mayor fue Comida fuera"))
    }

    @Test fun torreCortaSinDia() = runGlanceAppWidgetUnitTest {
        setContext(ctx())
        setAppWidgetSize(DpSize(360.dp, 196.dp))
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
            .put("due", JSONObject().put("name", "Luz").put("on", antes.atDay(16).toString()).put("amt", 8640))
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
}
