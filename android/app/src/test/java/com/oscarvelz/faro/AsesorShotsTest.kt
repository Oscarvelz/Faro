package com.oscarvelz.faro

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.testing.runGlanceAppWidgetUnitTest
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.time.YearMonth

/**
 * La prueba de Glance de la torre del Asesor (Tiempo 1): la cara se compone
 * desde una foto de la forma nueva (la de widget-sample-es con el bloque del
 * Asesor inyectado, como la página nueva la escribe) y se dibuja a PNG con
 * la misma gráfica nativa de las fotos de los widgets de hoy, noche y día,
 * para compararla contra la maqueta v46 elemento por elemento.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
class AsesorShotsTest {

    /** La foto del libro de la maqueta, fresca: nació ahora y su mes es el corriente. */
    private fun foto(hide: Boolean = false, lock: Boolean = false): Snap {
        val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
        val o = JSONObject(raw)
        val hoy = LocalDate.now()
        o.put("at", Instant.now().toString())
        o.put("month", YearMonth.from(hoy).toString())
        o.put("hide", hide)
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

    private fun tiro(nombre: String, size: DpSize, night: Boolean, face: AsesorFace) {
        RuntimeEnvironment.setQualifiers((if (night) "+night" else "+notnight") + "-xxhdpi")
        runGlanceAppWidgetUnitTest {
            setSize(size)
            provideComposable { Torre(face) }
            val ctx = ApplicationProvider.getApplicationContext<Context>()
            val d = ctx.resources.displayMetrics.density
            val bmp = onRoot().captureToImage().asAndroidBitmap()
            val pad = Math.round(16 * d)
            val out = Bitmap.createBitmap(bmp.width + 2 * pad, bmp.height + 2 * pad, Bitmap.Config.ARGB_8888)
            val c = Canvas(out)
            c.drawColor(if (night) Color.rgb(38, 44, 52) else Color.rgb(196, 204, 212))
            c.drawBitmap(bmp, pad.toFloat(), pad.toFloat(), null)
            val f = File("build/shots/$nombre.png")
            f.parentFile!!.mkdirs()
            f.outputStream().use { out.compress(Bitmap.CompressFormat.PNG, 100, it) }
            assertTrue(f.length() > 1000)
        }
    }

    @Test fun torreConDia() {
        val face = cara(foto(), AsesorMode.SHOW)
        tiro("asesor-torre-night", DpSize(360.dp, 292.dp), true, face)
        tiro("asesor-torre-day", DpSize(360.dp, 292.dp), false, face)
    }

    @Test fun torreCorta() {
        val face = cara(foto(), AsesorMode.SHOW)
        tiro("asesor-corta-night", DpSize(360.dp, 196.dp), true, face)
    }

    @Test fun caras() = runGlanceAppWidgetUnitTest {
        setSize(DpSize(360.dp, 292.dp))
        provideComposable { Torre(cara(foto(), AsesorMode.SHOW)) }
        onNode(hasText("$1,110.36")).assertExists()
        onNode(hasText("Asesor de Faro")).assertExists()
        onNode(hasText("Ritmo: vas bien")).assertExists()
        onNode(hasText("Luz vence mañana, ya apartados de tu QUEDA")).assertExists()
        onNode(hasText("Ayer: lo mayor fue Comida fuera")).assertExists()
    }

    @Test fun caraOculta() = runGlanceAppWidgetUnitTest {
        setSize(DpSize(360.dp, 292.dp))
        provideComposable { Torre(cara(foto(), AsesorMode.HIDE)) }
        onNode(hasText("• • • •")).assertExists()
        onNode(hasText("Ritmo: vas bien")).assertExists()
    }

    @Test fun caraConLlave() = runGlanceAppWidgetUnitTest {
        setSize(DpSize(360.dp, 292.dp))
        provideComposable { Torre(cara(foto(lock = true), AsesorMode.LOCK)) }
        onNode(hasText("Faro está con llave")).assertExists()
        onNode(hasText("$1,110.36")).assertDoesNotExist()
    }
}
