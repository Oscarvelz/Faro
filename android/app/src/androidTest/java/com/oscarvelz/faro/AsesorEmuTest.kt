package com.oscarvelz.faro

import android.appwidget.AppWidgetHost
import android.appwidget.AppWidgetHostView
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.os.Bundle
import android.view.View
import android.widget.FrameLayout
import androidx.glance.appwidget.updateAll
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.time.YearMonth

/**
 * El paso del emulador: la torre del Asesor alojada de verdad en un
 * AppWidgetHost, sobre la foto del libro de la maqueta, fotografiada en
 * píxeles. Dos métodos porque el modo noche se juzga con el proceso
 * recién nacido bajo esa configuración (el flujo voltea el modo del
 * sistema entre corrida y corrida y fuerza la parada de la app):
 * torreDia pinta de día y torreNoche pinta de noche, la torre y su
 * forma corta. La lupa de Glance juzga la composición; esto juzga la
 * pintura, y cada foto espera su cara entera antes de disparar.
 */
@RunWith(AndroidJUnit4::class)
class AsesorEmuTest {

    private val instr get() = InstrumentationRegistry.getInstrumentation()
    private val appCtx: Context get() = InstrumentationRegistry.getInstrumentation().targetContext

    /** La foto fresca del libro de la maqueta, la misma de la lupa. */
    private fun semilla() {
        val raw = instr.context.assets.open("widget-sample-es.json").bufferedReader().readText()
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
            .put("due", JSONObject().put("name", "Luz").put("on", hoy.plusDays(1).toString()).put("amt", 8640))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        FaroWidgets.save(appCtx, o.toString())
    }

    private fun shell(cmd: String): String {
        val fd = instr.uiAutomation.executeShellCommand(cmd)
        // Drenar la salida: sin lectura el comando se cuelga.
        val out = java.io.FileInputStream(fd.fileDescriptor).use { String(it.readBytes()) }
        fd.close()
        Thread.sleep(400)
        return out
    }

    /** Dibuja la vista alojada sobre un fondo de papel pintado, como las fotos de la casa. */
    private fun tiro(hostView: AppWidgetHostView, wDp: Int, hDp: Int, night: Boolean, nombre: String) {
        val d = appCtx.resources.displayMetrics.density
        val w = Math.round(wDp * d)
        val h = Math.round(hDp * d)
        val frame = FrameLayout(appCtx)
        if (hostView.parent != null) (hostView.parent as android.view.ViewGroup).removeView(hostView)
        frame.addView(hostView, FrameLayout.LayoutParams(w, h))
        frame.measure(
            View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY),
            View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY),
        )
        frame.layout(0, 0, w, h)
        val pad = Math.round(16 * d)
        val bmp = Bitmap.createBitmap(w + 2 * pad, h + 2 * pad, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        c.drawColor(if (night) Color.rgb(38, 44, 52) else Color.rgb(196, 204, 212))
        c.translate(pad.toFloat(), pad.toFloat())
        frame.draw(c)
        val dir = File(appCtx.getExternalFilesDir(null), "shots").apply { mkdirs() }
        val out = File(dir, "$nombre.png")
        out.outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        assertTrue("foto vacía: $nombre", out.length() > 3000)
    }

    /** Los textos vivos en la jerarquía alojada, para juzgar y para diagnosticar. */
    private fun textosDe(v: View, out: MutableList<String>) {
        if (v is android.widget.TextView) out.add(v.text?.toString() ?: "")
        if (v is android.view.ViewGroup) for (i in 0 until v.childCount) textosDe(v.getChildAt(i), out)
    }

    /**
     * Espera la cara entera: el nombre, la paleta pedida y la bandeja del
     * Día presente o ausente según la forma. La vista de error del
     * sistema también pinta píxeles y ya engañó a una sonda ingenua; el
     * nombre y la bandeja no engañan. Al agotar el tiempo, el fallo
     * nombra lo que sí había y las opciones de tamaño que el sistema
     * guardó para el widget.
     */
    private fun esperaCara(
        hostView: AppWidgetHostView,
        manager: AppWidgetManager,
        id: Int,
        wDp: Int,
        hDp: Int,
        oscuro: Boolean,
        conDia: Boolean,
    ) {
        val d = appCtx.resources.displayMetrics.density
        val w = Math.round(wDp * d)
        val h = Math.round(hDp * d)
        val limite = System.currentTimeMillis() + 60_000
        var vistos: List<String> = emptyList()
        var rojoFondo = -1
        while (System.currentTimeMillis() < limite) {
            // El selector de tamaños se reafirma en cada vuelta: la vista
            // anfitrión solo elige la composición grande si su tamaño
            // vigente es el grande al llegar cada actualización.
            instr.runOnMainSync {
                hostView.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF(340f, hDp.toFloat())))
            }
            val frame = FrameLayout(appCtx)
            if (hostView.parent != null) (hostView.parent as android.view.ViewGroup).removeView(hostView)
            frame.addView(hostView, FrameLayout.LayoutParams(w, h))
            frame.measure(
                View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY),
                View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY),
            )
            frame.layout(0, 0, w, h)
            val textos = mutableListOf<String>()
            textosDe(frame, textos)
            vistos = textos
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            frame.draw(Canvas(bmp))
            rojoFondo = Color.red(bmp.getPixel(w / 2, h - Math.round(10 * d)))
            val paletaOk = if (oscuro) rojoFondo in 1..70 else rojoFondo > 180
            val diaOk = if (conDia) textos.any { it == "Tu día" } else textos.none { it == "Tu día" }
            if (textos.any { it.contains("Asesor de Faro") } && paletaOk && diaOk) return
            Thread.sleep(700)
        }
        val op = manager.getAppWidgetOptions(id)
        fail(
            "la cara no llegó en 60 s (oscuro=$oscuro, conDia=$conDia); textos vivos: $vistos; " +
                "rojo del fondo: $rojoFondo; opciones: minH=${op.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, -1)} " +
                "maxH=${op.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, -1)} " +
                "minW=${op.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, -1)} " +
                "maxW=${op.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, -1)}"
        )
    }

    /** Las opciones de tamaño escritas al gestor, sin pasar por la vista. */
    private fun ponTamano(manager: AppWidgetManager, id: Int, hDp: Int) {
        // AppWidgetHostView.updateAppWidgetSize solo llega al gestor con
        // la vista pegada a una ventana; esta vista vive fuera de ventana,
        // así que las opciones se escriben al gestor directamente. Y la
        // lista de tamaños (API 31+) manda sobre min/max: el gestor la
        // siembra al alojar con el tamaño de sus celdas y Glance elige
        // de ella; si no se reescribe, la torre compone siempre corta.
        val b = Bundle()
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 340)
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 340)
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, hDp)
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, hDp)
        b.putParcelableArrayList(
            AppWidgetManager.OPTION_APPWIDGET_SIZES,
            arrayListOf(android.util.SizeF(340f, hDp.toFloat())),
        )
        manager.updateAppWidgetOptions(id, b)
    }

    /** Aloja la torre y la deja en el tamaño pedido, con su vista y su gestor. */
    private fun aloja(host: AppWidgetHost, hDp: Int): Triple<AppWidgetHostView, AppWidgetManager, Int> {
        val id = host.allocateAppWidgetId()
        val manager = AppWidgetManager.getInstance(appCtx)
        val comp = ComponentName(appCtx, AsesorWidgetReceiver::class.java)
        val bound = manager.bindAppWidgetIdIfAllowed(id, comp)
        assertTrue("bindAppWidgetIdIfAllowed devolvió false: sin permiso de alojar", bound)
        val info = manager.getAppWidgetInfo(id)
        lateinit var view: AppWidgetHostView
        instr.runOnMainSync {
            view = host.createView(appCtx, id, info) as AppWidgetHostView
            // Con SizeMode.Responsive, Glance compone TODOS los tamaños y
            // el marco elige la vista por la lista de tamaños del anfitrión
            // (la forma de cuatro enteros quedó en desuso en API 31 y ya
            // no selecciona nada).
            view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF(340f, hDp.toFloat())))
        }
        ponTamano(manager, id, hDp)
        // Una composición fresca ya con el tamaño en las opciones.
        runBlocking { AsesorWidget().updateAll(appCtx) }
        return Triple(view, manager, id)
    }

    private fun conHost(block: (AppWidgetHost) -> Unit) {
        semilla()
        shell("cmd appwidget grantbind --package ${appCtx.packageName} --user 0")
        // Alojar un widget sin el selector del sistema pide BIND_APPWIDGET:
        // la prueba toma la identidad de la shell, que en el emulador la tiene.
        instr.uiAutomation.adoptShellPermissionIdentity("android.permission.BIND_APPWIDGET")
        val host = AppWidgetHost(appCtx, 77)
        host.startListening()
        try {
            block(host)
        } finally {
            host.stopListening()
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun torreDia() {
        conHost { host ->
            val (view, manager, id) = aloja(host, 292)
            esperaCara(view, manager, id, 360, 292, oscuro = false, conDia = true)
            tiro(view, 360, 292, false, "asesor-torre-day")
            host.deleteAppWidgetId(id)
        }
    }

    @Test
    fun torreNoche() {
        conHost { host ->
            val (view, manager, id) = aloja(host, 292)
            esperaCara(view, manager, id, 360, 292, oscuro = true, conDia = true)
            tiro(view, 360, 292, true, "asesor-torre-night")
            // La forma corta: mismo widget, otro tamaño en el selector.
            instr.runOnMainSync { view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF(340f, 196f))) }
            ponTamano(manager, id, 196)
            runBlocking { AsesorWidget().updateAll(appCtx) }
            esperaCara(view, manager, id, 360, 196, oscuro = true, conDia = false)
            tiro(view, 360, 196, true, "asesor-corta-night")
            host.deleteAppWidgetId(id)
        }
    }
}
