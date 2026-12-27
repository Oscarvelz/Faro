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
 * Recibe por extras: alto (dp), ancho (dp), oscuro (bool), conDia
 * (bool), archivo (nombre de la foto), cara (torre, barra o cifra) y,
 * si corta > 0, una segunda foto en ese alto con la bandeja ausente.
 * Con dues = true aloja además el widget de vencimientos de la casa
 * bajo el del Asesor, para la foto de la convivencia. Escribe la foto
 * y un parte (ok o los textos vivos) en los archivos externos de la
 * app y se cierra.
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
        val ancho = intent.getIntExtra("ancho", 360)
        val oscuro = intent.getBooleanExtra("oscuro", false)
        val conDia = intent.getBooleanExtra("conDia", true)
        val archivo = intent.getStringExtra("archivo") ?: "asesor-torre"
        val corta = intent.getIntExtra("corta", 0)
        val cara = intent.getStringExtra("cara") ?: "torre"
        val dues = intent.getBooleanExtra("dues", false)
        Thread { trabaja(alto, ancho, oscuro, conDia, archivo, corta, cara, dues) }.start()
    }

    private fun parte(dir: File, nombre: String, texto: String) {
        File(dir, "$nombre.txt").writeText(texto)
    }

    private fun trabaja(alto: Int, ancho: Int, oscuro: Boolean, conDia: Boolean, archivo: String, corta: Int, cara: String, dues: Boolean) {
        val dir = File(getExternalFilesDir(null) ?: filesDir, "shots").apply { mkdirs() }
        val host = AppWidgetHost(this, 78)
        var id = -1
        var idDues = -1
        try {
            host.startListening()
            val manager = AppWidgetManager.getInstance(this)
            if (cara == "dues") {
                // Solo el widget de vencimientos, en su ventana: su foto
                // juzga el acabado premium (la línea y las tabletas).
                idDues = host.allocateAppWidgetId()
                val compD = ComponentName("com.oscarvelz.faro", "com.oscarvelz.faro.DuesWidget")
                if (!manager.bindAppWidgetIdIfAllowed(idDues, compD)) {
                    parte(dir, archivo, "FALLO bind devolvió false")
                    return
                }
                lateinit var vistaD: AppWidgetHostView
                val latchD = CountDownLatch(1)
                runOnUiThread {
                    vistaD = host.createView(this, idDues, manager.getAppWidgetInfo(idDues)) as AppWidgetHostView
                    val d = resources.displayMetrics.density
                    val col = android.widget.LinearLayout(this)
                    col.orientation = android.widget.LinearLayout.VERTICAL
                    col.addView(vistaD, android.widget.LinearLayout.LayoutParams(Math.round(ancho * d), Math.round(alto * d)))
                    setContentView(col)
                    vistaD.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF((ancho - 18).toFloat(), alto.toFloat())))
                    latchD.countDown()
                }
                latchD.await(10, TimeUnit.SECONDS)
                val limiteD = System.currentTimeMillis() + 60_000
                var listo = false
                while (System.currentTimeMillis() < limiteD && !listo) {
                    Thread.sleep(700)
                    val textos = mutableListOf<String>()
                    val latchT = CountDownLatch(1)
                    runOnUiThread {
                        vistaD.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF((ancho - 18).toFloat(), alto.toFloat())))
                        textosDe(vistaD, textos)
                        latchT.countDown()
                    }
                    latchT.await(5, TimeUnit.SECONDS)
                    listo = textos.any { it.contains("Vencimientos") } &&
                        textos.any { it.contains("Gimnasio") } && textos.any { it.contains("Netflix") }
                }
                if (!listo) {
                    parte(dir, archivo, "FALLO los vencimientos no se pintaron")
                    return
                }
                tiro(vistaD.parent as View, ancho, alto, oscuro, archivo, dir)
                parte(dir, archivo, "ok")
                return
            }
            id = host.allocateAppWidgetId()
            val comp = ComponentName("com.oscarvelz.faro", AsesorWidgetReceiver::class.java.name)
            if (!manager.bindAppWidgetIdIfAllowed(id, comp)) {
                parte(dir, archivo, "FALLO bind devolvió false")
                return
            }
            val info = manager.getAppWidgetInfo(id)
            lateinit var view: AppWidgetHostView
            var viewDues: AppWidgetHostView? = null
            lateinit var root: View
            val latchVista = CountDownLatch(1)
            runOnUiThread {
                view = host.createView(this, id, info) as AppWidgetHostView
                val d = resources.displayMetrics.density
                val col = android.widget.LinearLayout(this)
                col.orientation = android.widget.LinearLayout.VERTICAL
                col.addView(view, android.widget.LinearLayout.LayoutParams(Math.round(ancho * d), Math.round(alto * d)))
                if (dues) {
                    idDues = host.allocateAppWidgetId()
                    val compDues = ComponentName("com.oscarvelz.faro", "com.oscarvelz.faro.DuesWidget")
                    if (manager.bindAppWidgetIdIfAllowed(idDues, compDues)) {
                        val vd = host.createView(this, idDues, manager.getAppWidgetInfo(idDues)) as AppWidgetHostView
                        val lp = android.widget.LinearLayout.LayoutParams(Math.round(ancho * d), Math.round(150 * d))
                        lp.topMargin = Math.round(12 * d)
                        col.addView(vd, lp)
                        vd.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF(340f, 150f)))
                        viewDues = vd
                    }
                }
                root = col
                setContentView(col)
                view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF((ancho - 18).toFloat(), alto.toFloat())))
                latchVista.countDown()
            }
            latchVista.await(10, TimeUnit.SECONDS)
            val altoFoto = if (dues) alto + 162 else alto
            if (esperaCara(view, oscuro, conDia, dir, archivo, alto, cara, ancho, viewDues)) {
                tiro(root, ancho, altoFoto, oscuro, archivo, dir)
                if (corta > 0) {
                    runOnUiThread {
                        view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF((ancho - 18).toFloat(), corta.toFloat())))
                        val lp = view.layoutParams
                        lp.height = Math.round(corta * resources.displayMetrics.density)
                        view.layoutParams = lp
                    }
                    val nombreCorta = archivo.replace("torre", "corta")
                    if (esperaCara(view, oscuro, false, dir, nombreCorta, corta, "torre", ancho, null)) {
                        tiro(root, ancho, corta, oscuro, nombreCorta, dir)
                    }
                }
            }
        } catch (t: Throwable) {
            parte(dir, archivo, "FALLO ${t.javaClass.simpleName}: ${t.message}")
        } finally {
            if (id >= 0) runCatching { host.deleteAppWidgetId(id) }
            if (idDues >= 0) runCatching { host.deleteAppWidgetId(idDues) }
            runCatching { host.stopListening() }
            finish()
        }
    }

    /** Espera la cara entera en la jerarquía de la ventana; si no llega, deja el parte. */
    private fun esperaCara(view: AppWidgetHostView, oscuro: Boolean, conDia: Boolean, dir: File, nombre: String, altoDp: Int, cara: String, anchoDp: Int, vistaDues: AppWidgetHostView?): Boolean {
        val limite = System.currentTimeMillis() + 60_000
        var vistos: List<String> = emptyList()
        var rojoFondo = -1
        while (System.currentTimeMillis() < limite) {
            Thread.sleep(700)
            val textos = mutableListOf<String>()
            val textosDues = mutableListOf<String>()
            val franjas = mutableListOf<Triple<String, Int, Int>>()
            val latch = CountDownLatch(1)
            var rojo = -1
            var altoVista = 0
            runOnUiThread {
                // Un lanzador reafirma el tamaño en cada trazado; la vista
                // anfitrión elige la composición contra ese tamaño. Sin la
                // reafirmación se queda con la composición de su nacimiento
                // (medido: la corta, aun en ventana de verdad).
                view.updateAppWidgetSize(Bundle(), listOf(android.util.SizeF((anchoDp - 18).toFloat(), altoDp.toFloat())))
                textosDe(view, textos)
                if (vistaDues != null) textosDe(vistaDues, textosDues)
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
            val dentroOk = franjas.all { it.third <= altoVista + 4 }
            val ordenOk = dias != null && pregunta != null &&
                pregunta.second > dias.second &&
                (resumen == null || resumen.second > pregunta.second) && dentroOk
            val duesOk = vistaDues == null || textosDues.any { it.isNotBlank() }
            val caraOk = when (cara) {
                "barra" -> textos.any { it.contains("$") } && pregunta == null && resumen == null && dentroOk
                "cifra" -> textos.any { it.contains("$") } && textos.any { it.contains("PUEDES GASTAR") } && pregunta == null && dentroOk
                "respuesta" -> textos.any { it.contains("Asesor de Faro") } &&
                    textos.any { it.contains("Vas bien") } &&
                    textos.any { it.contains("¿Cómo voy?") } &&
                    pregunta != null && textos.none { it.contains("PUEDES GASTAR") } && dentroOk
                else -> {
                    val diaOk = if (conDia) {
                        resumen != null &&
                            textos.any { it.contains("vence") } &&
                            textos.any { it.contains("Ayer") } && ordenOk
                    } else {
                        resumen == null && ordenOk
                    }
                    textos.any { it.contains("Asesor de Faro") } && diaOk
                }
            }
            if (paletaOk && caraOk && duesOk) {
                parte(dir, nombre, "ok")
                return true
            }
        }
        parte(dir, nombre, "FALLO sin cara en 60 s; textos vivos: $vistos; rojo del fondo: $rojoFondo")
        return false
    }

    /** La foto: la vista anfitrión sobre papel pintado, como las fotos de la casa. */
    private fun tiro(view: View, wDp: Int, hDp: Int, night: Boolean, nombre: String, dir: File) {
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
