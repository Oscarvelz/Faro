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
 * píxeles (día, noche y su forma corta). La lupa de Glance juzga la
 * composición; esto juzga la pintura. Las fotos caen en los archivos
 * externos de la app y el flujo las recoge del emulador.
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
     * Espera a que la torre pinte DE VERDAD: la vista de error del sistema
     * («Couldn't add widget.») también pinta píxeles y ya engañó a una
     * sonda de píxeles. La prueba de la pintura es el nombre en la
     * jerarquía; al agotar el tiempo, el fallo nombra lo que sí había.
     */
    private fun esperaPintura(hostView: AppWidgetHostView, wDp: Int, hDp: Int, oscuro: Boolean) {
        val d = appCtx.resources.displayMetrics.density
        val w = Math.round(wDp * d)
        val h = Math.round(hDp * d)
        val limite = System.currentTimeMillis() + 45_000
        var vistos: List<String> = emptyList()
        var rojoFondo = -1
        while (System.currentTimeMillis() < limite) {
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
            // La paleta se juzga por el fondo de la tarjeta, abajo de todo
            // el contenido: noche es carbón (< 70 de rojo), día es claro.
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            frame.draw(Canvas(bmp))
            rojoFondo = Color.red(bmp.getPixel(w / 2, h - Math.round(10 * d)))
            val paletaOk = if (oscuro) rojoFondo in 1..70 else rojoFondo > 180
            if (textos.any { it.contains("Asesor de Faro") } && paletaOk) return
            Thread.sleep(700)
        }
        fail("la torre no pintó su cara (oscuro=$oscuro) en 45 s; textos vivos: $vistos; rojo del fondo: $rojoFondo")
    }

    @Test
    fun torreEnElEmulador() {
        semilla()
        val grant = shell("cmd appwidget grantbind --package ${appCtx.packageName} --user 0")
        // Alojar un widget sin el selector del sistema pide BIND_APPWIDGET:
        // la prueba toma la identidad de la shell, que en el emulador la tiene.
        instr.uiAutomation.adoptShellPermissionIdentity("android.permission.BIND_APPWIDGET")
        val host = AppWidgetHost(appCtx, 77)
        host.startListening()
        try {
            val id = host.allocateAppWidgetId()
            val manager = AppWidgetManager.getInstance(appCtx)
            val comp = ComponentName(appCtx, AsesorWidgetReceiver::class.java)
            val bound = manager.bindAppWidgetIdIfAllowed(id, comp)
            assertTrue("bindAppWidgetIdIfAllowed devolvió false (grantbind dijo: ${grant.trim()})", bound)
            val info = manager.getAppWidgetInfo(id)
            lateinit var view: AppWidgetHostView
            instr.runOnMainSync {
                view = host.createView(appCtx, id, info) as AppWidgetHostView
                // Día, la torre con Día (340×292).
                view.updateAppWidgetSize(Bundle(), 340, 340, 292, 292)
            }
            esperaPintura(view, 360, 292, oscuro = false)
            tiro(view, 360, 292, false, "asesor-torre-day")

            // Noche: el sistema cambia de modo y la torre se recompone.
            shell("cmd uimode night yes")
            runBlocking { AsesorWidget().updateAll(appCtx) }
            esperaPintura(view, 360, 292, oscuro = true)
            tiro(view, 360, 292, true, "asesor-torre-night")

            // La forma corta (340×196): sin la bandeja del Día.
            instr.runOnMainSync { view.updateAppWidgetSize(Bundle(), 340, 340, 196, 196) }
            esperaPintura(view, 360, 196, oscuro = true)
            tiro(view, 360, 196, true, "asesor-corta-night")

            shell("cmd uimode night no")
            host.deleteAppWidgetId(id)
        } finally {
            host.stopListening()
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }
}
