package com.oscarvelz.faro

import android.app.Activity
import android.appwidget.AppWidgetHost
import android.appwidget.AppWidgetHostView
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * Un lanzador en miniatura para el paso del emulador: aloja la torre en
 * una ventana de verdad, porque el selector de tamaños de la vista
 * anfitrión solo elige la composición grande con la vista pegada a una
 * ventana y dibujada por el sistema; fuera de ventana se queda con la
 * composición corta siempre (medido en las corridas 51722582474 a
 * 51730068503).
 *
 * Recibe por extras: alto (dp), oscuro (bool), conDia (bool), archivo
 * (nombre de la foto) y, si corta > 0, una segunda foto en ese alto con
 * la bandeja ausente. Escribe la foto y un parte (ok o los textos
 * vivos) en los archivos externos de la app y se cierra.
 */
class HostActivity : Activity() {

    private fun textosDe(v: View, out: MutableList<String>) {
        if (v is android.widget.TextView) out.add(v.text?.toString() ?: "")
        if (v is ViewGroup) for (i in 0 until v.childCount) textosDe(v.getChildAt(i), out)
    }

    /** Los textos con su franja vertical dentro de la ventana: existir en
     *  la jerarquía no basta, la pieza tiene que caer a la vista. */
    private fun textosConFranja(v: View, raiz: View, out: MutableList<Triple<String, Int, Int>>) {
        if (v is android.widget.TextView) {
            val a = IntArray(2); val b = IntArray(2)
            raiz.getLocationInWindow(a); v.getLocationInWindow(b)
            out.add(Triple(v.text?.toString() ?: "", b[1] - a[1], b[1] - a[1] + v.height))
        }
        if (v is ViewGroup) for (i in 0 until v.childCount) textosConFranja(v.getChildAt(i), raiz, out)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val alto = intent.getIntExtra("alto", 292)
        val oscuro = intent.getBooleanExtra("oscuro", false)
        val conDia = intent.getBooleanExtra("conDia", true)
        val archivo = intent.getStringExtra("archivo") ?: "asesor-torre"
        val corta = intent.getIntExtra("corta", 0)
        Thread { trabaja(alto, oscuro, conDia, archivo, corta) }.start()
    }

    private fun parte(dir: File, nombre: String, texto: String) {
        File(dir, "$nombre.txt").writeText(texto)
    }

    private fun trabaja(alto: Int, oscuro: Boolean, conDia: Boolean, archivo: String, corta: Int) {
        val dir = File(getExternalFilesDir(null) ?: filesDir, "shots").apply { mkdirs() }
        val host = AppWidgetHost(this, 78)
        var id = -1
        try {
            host.startListening()
            val manager = AppWidgetManager.getInstance(this)
            id = host.allocateAppWidgetId()
            val comp = ComponentName("com.oscarvelz.faro", AsesorWidgetReceiver::class.java.name)
            if (!manager.bindAppWidgetIdIfAllowed(id, comp)) {
                parte(dir, archivo, "FALLO bind devolvió false")
                return
            }
            val info = manager.getAppWidgetInfo(id)
            lateinit var view: AppWidgetHostView
            val latchVista = CountDownLatch(1)
            runOnUiThread {
                view = host.createView(this, id, info) as AppWidgetHostView
                val d = resources.displayMetrics.density
                val root = FrameLayout(this)
                root.addView(view, FrameLayout.LayoutParams(Math.round(360 * d), Math.round(alto * d)))
                setContentView(root)
                view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF(340f, alto.toFloat())))
                latchVista.countDown()
            }
            latchVista.await(10, TimeUnit.SECONDS)
            if (esperaCara(view, oscuro, conDia, dir, archivo, alto)) {
                tiro(view, 360, alto, oscuro, archivo, dir)
                if (corta > 0) {
                    runOnUiThread {
                        view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF(340f, corta.toFloat())))
                        val lp = view.layoutParams
                        lp.height = Math.round(corta * resources.displayMetrics.density)
                        view.layoutParams = lp
                    }
                    val nombreCorta = archivo.replace("torre", "corta")
                    if (esperaCara(view, oscuro, false, dir, nombreCorta, corta)) {
                        tiro(view, 360, corta, oscuro, nombreCorta, dir)
                    }
                }
            }
        } catch (t: Throwable) {
            parte(dir, archivo, "FALLO ${t.javaClass.simpleName}: ${t.message}")
        } finally {
            if (id >= 0) runCatching { host.deleteAppWidgetId(id) }
            runCatching { host.stopListening() }
            finish()
        }
    }

    /** Espera la cara entera en la jerarquía de la ventana; si no llega, deja el parte. */
    private fun esperaCara(view: AppWidgetHostView, oscuro: Boolean, conDia: Boolean, dir: File, nombre: String, altoDp: Int): Boolean {
        val limite = System.currentTimeMillis() + 60_000
        var vistos: List<String> = emptyList()
        var rojoFondo = -1
        while (System.currentTimeMillis() < limite) {
            Thread.sleep(700)
            val textos = mutableListOf<String>()
            val franjas = mutableListOf<Triple<String, Int, Int>>()
            val latch = CountDownLatch(1)
            var rojo = -1
            var altoVista = 0
            runOnUiThread {
                // Un lanzador reafirma el tamaño en cada trazado; la vista
                // anfitrión elige la composición contra ese tamaño. Sin la
                // reafirmación se queda con la composición de su nacimiento
                // (medido: la corta, aun en ventana de verdad).
                view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF(340f, altoDp.toFloat())))
                textosDe(view, textos)
                textosConFranja(view, view, franjas)
                altoVista = view.height
                val d = resources.displayMetrics.density
                val w = view.width
                val h = view.height
                if (w > 0 && h > 0) {
                    val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                    view.draw(Canvas(bmp))
                    rojo = Color.red(bmp.getPixel(w / 2, h - Math.round(10 * d)))
                }
                latch.countDown()
            }
            latch.await(10, TimeUnit.SECONDS)
            vistos = textos
            rojoFondo = rojo
            val paletaOk = if (oscuro) rojoFondo in 1..70 else rojoFondo > 180
            // A la vista: cada pieza dentro del alto de la ventana y en
            // su orden (la pregunta bajo los días; el resumen, bajo ella).
            fun franjaDe(clave: String) = franjas.firstOrNull { it.first.contains(clave) }
            val dias = franjaDe("cerrar el mes")
            val pregunta = franjaDe("puedo ayudarte")
            val resumen = franjaDe("DÍA EN BREVE")
            val ordenOk = dias != null && pregunta != null &&
                pregunta.second > dias.second &&
                (resumen == null || resumen.second > pregunta.second) &&
                franjas.all { it.third <= altoVista + 4 }
            val diaOk = if (conDia) {
                resumen != null &&
                    textos.any { it.contains("vence") } &&
                    textos.any { it.contains("Ayer") } && ordenOk
            } else {
                resumen == null && ordenOk
            }
            if (textos.any { it.contains("Asesor de Faro") } && paletaOk && diaOk) {
                parte(dir, nombre, "ok")
                return true
            }
        }
        parte(dir, nombre, "FALLO sin cara en 60 s; textos vivos: $vistos; rojo del fondo: $rojoFondo")
        return false
    }

    /** La foto: la vista anfitrión sobre papel pintado, como las fotos de la casa. */
    private fun tiro(view: AppWidgetHostView, wDp: Int, hDp: Int, night: Boolean, nombre: String, dir: File) {
        val latch = CountDownLatch(1)
        runOnUiThread {
            val d = resources.displayMetrics.density
            val w = Math.round(wDp * d)
            val h = Math.round(hDp * d)
            val pad = Math.round(16 * d)
            val bmp = Bitmap.createBitmap(w + 2 * pad, h + 2 * pad, Bitmap.Config.ARGB_8888)
            val c = Canvas(bmp)
            c.drawColor(if (night) Color.rgb(38, 44, 52) else Color.rgb(196, 204, 212))
            c.translate(pad.toFloat(), pad.toFloat())
            view.draw(c)
            val out = File(dir, "$nombre.png")
            out.outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
            latch.countDown()
        }
        latch.await(15, TimeUnit.SECONDS)
    }
}
