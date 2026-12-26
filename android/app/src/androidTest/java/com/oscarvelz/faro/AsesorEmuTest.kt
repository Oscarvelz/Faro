package com.oscarvelz.faro

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONObject
import org.junit.Assert.fail
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.time.YearMonth

/**
 * El paso del emulador, acto de la ventana: la torre se aloja en
 * HostActivity (un lanzador en miniatura con ventana de verdad) porque
 * el selector de tamaños de la vista anfitrión solo elige la
 * composición grande con la vista pegada a una ventana; fuera de
 * ventana siempre infló la corta (medido en seis corridas). Aquí se
 * siembra la foto, se da el permiso de alojar y se lanza la ventana;
 * la ventana pinta, espera su cara, fotografía y deja su parte.
 */
@RunWith(AndroidJUnit4::class)
class AsesorEmuTest {

    private val instr get() = InstrumentationRegistry.getInstrumentation()
    private val appCtx: Context get() = InstrumentationRegistry.getInstrumentation().targetContext

    /** La foto fresca del libro de la maqueta, la misma de la lupa. */
    private fun semilla(conRespuesta: Boolean = false) {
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
            .put("due", JSONObject().put("name", "Luz").put("on", hoy.plusDays(1).toString()).put("amt", 8640).put("rel", "vence mañana"))
            .put("yTop", JSONObject().put("name", "Comida fuera").put("amt", 21430)))
        if (conRespuesta) o.put("respuesta", JSONObject()
            .put("q", "¿Cómo voy?")
            .put("verdict", "Vas bien.")
            .put("note", "Hoy te quedan $1,110.36 con tus pagos ya apartados, y a 10 días de cerrar el mes tu ritmo no te pasa de ahí.")
            .put("at", Instant.now().toString()))
        FaroWidgets.save(appCtx, o.toString())
    }

    private fun shell(cmd: String) {
        val fd = instr.uiAutomation.executeShellCommand(cmd)
        java.io.FileInputStream(fd.fileDescriptor).use { it.readBytes() }
        fd.close()
        Thread.sleep(400)
    }

    /** Lanza la ventana anfitrión y espera el parte que deja al cerrar. */
    private fun ventana(archivo: String, oscuro: Boolean, conDia: Boolean, alto: Int, corta: Int, ancho: Int = 360, cara: String = "torre", dues: Boolean = false) {
        val dir = File(appCtx.getExternalFilesDir(null), "shots").apply { mkdirs() }
        File(dir, "$archivo.txt").delete()
        val intent = Intent()
            .setComponent(ComponentName(appCtx.packageName, "com.oscarvelz.faro.HostActivity"))
            .putExtra("alto", alto)
            .putExtra("ancho", ancho)
            .putExtra("oscuro", oscuro)
            .putExtra("conDia", conDia)
            .putExtra("archivo", archivo)
            .putExtra("corta", corta)
            .putExtra("cara", cara)
            .putExtra("dues", dues)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        // La ventana vive en el juego debug de la app: corre en el
        // proceso de la app, con su cargador de clases entero (en el
        // apk de pruebas corría sola, sin el Kotlin de la app, y moría).
        // Se cierra sola y el parte en disco es la señal.
        appCtx.startActivity(intent)
        val limite = System.currentTimeMillis() + 120_000
        while (System.currentTimeMillis() < limite) {
            val parte = File(dir, "$archivo.txt")
            if (parte.exists()) {
                val texto = parte.readText()
                if (texto != "ok") fail("la ventana reporta: $texto")
                return
            }
            Thread.sleep(800)
        }
        fail("la ventana no dejó parte en 120 s")
    }

    private fun prepara() {
        semilla()
        shell("cmd appwidget grantbind --package ${appCtx.packageName} --user 0")
        // Alojar sin el selector del sistema pide BIND_APPWIDGET: la
        // identidad de la shell la tiene en el emulador.
        instr.uiAutomation.adoptShellPermissionIdentity("android.permission.BIND_APPWIDGET")
    }

    @Test
    fun torreDia() {
        prepara()
        try {
            // La del día a su alto natural (421 de la maqueta + el
            // acolchado de la vista) y la corta al suyo (234 + 16).
            ventana("asesor-torre-day", oscuro = false, conDia = true, alto = 437, corta = 250)
            esperaParte("asesor-corta-day")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun torreNoche() {
        prepara()
        try {
            ventana("asesor-torre-night", oscuro = true, conDia = true, alto = 437, corta = 250)
            esperaParte("asesor-corta-night")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun barraNoche() {
        prepara()
        try {
            // La barra a su medida de maqueta: 342×58 de celda, con el
            // acolchado de la vista en cada dimensión.
            ventana("asesor-barra-night", oscuro = true, conDia = false, alto = 74, corta = 0, ancho = 358, cara = "barra")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun cifraDia() {
        prepara()
        try {
            // La cifra a la suya: 160×110 de celda, con su acolchado.
            ventana("asesor-cifra-day", oscuro = false, conDia = false, alto = 126, corta = 0, ancho = 176, cara = "cifra")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun respuestaEnLaTorre() {
        // La semilla con la respuesta de hoy: la torre la pinta en su
        // cara (el acto la verifica por sus textos y su orden).
        semilla(conRespuesta = true)
        shell("cmd appwidget grantbind --package ${appCtx.packageName} --user 0")
        instr.uiAutomation.adoptShellPermissionIdentity("android.permission.BIND_APPWIDGET")
        try {
            ventana("asesor-respuesta-night", oscuro = true, conDia = false, alto = 250, corta = 0, cara = "respuesta")
            ventana("asesor-respuesta-dia-night", oscuro = true, conDia = true, alto = 437, corta = 0, cara = "respuesta")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun hojaDeIcono() {
        prepara()
        try {
            val intent = Intent()
                .setComponent(ComponentName(appCtx.packageName, "com.oscarvelz.faro.IconoActivity"))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                .putExtra(IconoActivity.EXTRA_NOMBRE, "Netflix")
            appCtx.startActivity(intent)
            val act = actividadViva("IconoActivity")
            // La foto espera a que la hoja se asiente: en la primera
            // corrida el lanzador del emulador se cruzó con su diálogo
            // de «no responde» sobre la hoja recién abierta.
            enLaActividad(act) { }
            Thread.sleep(1500)
            fotoPantalla("asesor-icono-night")
            // La celda de la Música: la vista cuyo texto es «Música» vive
            // dentro de la celda que se toca.
            var celda: android.view.View? = null
            enLaActividad(act) {
                val todas = vistas(act.window.decorView)
                val etiqueta = todas.filterIsInstance<android.widget.TextView>().firstOrNull { it.text?.toString() == "Música" }
                var v: android.view.View? = etiqueta
                while (v != null && !v.hasOnClickListeners()) v = v.parent as? android.view.View
                celda = v
            }
            if (celda == null) fail("la celda de la Música no apareció en la hoja")
            enLaActividad(act) { celda!!.performClick() }
            // La elección quedó guardada y manda sobre el nombre.
            val limite = System.currentTimeMillis() + 10_000
            while (System.currentTimeMillis() < limite && DueIcon.eleccion(appCtx, "Netflix") != "music") Thread.sleep(300)
            if (DueIcon.eleccion(appCtx, "Netflix") != "music") fail("la elección de la hoja no se guardó")
            val resuelto = DueIcon.of(appCtx, Due("Netflix", "cuota", "2026-11-09", 1599, "pagos", ""))
            if (resuelto != R.drawable.w_ic_music) fail("el icono elegido no manda: $resuelto")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun vencimientosPremium() {
        prepara()
        try {
            // El widget de vencimientos solo, de noche como en el teléfono
            // de Oscar: la línea premium y las tabletas con su icono.
            ventana("asesor-vencimientos-night", oscuro = true, conDia = false, alto = 190, corta = 0, ancho = 358, cara = "dues")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun conviven() {
        prepara()
        try {
            // La torre del Asesor y el widget de vencimientos de la casa
            // en la misma ventana: los dos se pintan y ninguno pisa al otro.
            ventana("asesor-convive-day", oscuro = false, conDia = true, alto = 437, corta = 0, dues = true)
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    /* ---------- Tiempo 2a: el asiento, la luciérnaga y la nota ---------- */

    private fun fotoPantalla(nombre: String) {
        val bmp = instr.uiAutomation.takeScreenshot() ?: run { fail("sin captura de pantalla"); return }
        val dir = File(appCtx.getExternalFilesDir(null), "shots").apply { mkdirs() }
        File(dir, "$nombre.png").outputStream().use { bmp.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }
        bmp.recycle()
    }

    /** La actividad viva, por el monitor del propio proceso: el árbol de
     *  accesibilidad no veía las tarjetas del shell (viven en su tarea y
     *  la ventana activa de accesibilidad no las entrega), así que las
     *  manos son las vistas reales de la actividad reanudada. */
    private fun actividadViva(simple: String, segundos: Int = 30): android.app.Activity {
        val limite = System.currentTimeMillis() + segundos * 1000L
        while (System.currentTimeMillis() < limite) {
            var hallada: android.app.Activity? = null
            instr.runOnMainSync {
                hallada = androidx.test.runner.lifecycle.ActivityLifecycleMonitorRegistry.getInstance()
                    .getActivitiesInStage(androidx.test.runner.lifecycle.Stage.RESUMED)
                    .firstOrNull { it.javaClass.simpleName == simple }
            }
            if (hallada != null) return hallada!!
            Thread.sleep(500)
        }
        fail("no se reanudó la actividad $simple")
        throw IllegalStateException("sin actividad")
    }

    private fun vistas(raiz: android.view.View): List<android.view.View> {
        val out = mutableListOf<android.view.View>()
        fun camina(v: android.view.View) {
            out.add(v)
            if (v is android.view.ViewGroup) for (i in 0 until v.childCount) camina(v.getChildAt(i))
        }
        camina(raiz)
        return out
    }

    private fun enLaActividad(a: android.app.Activity, bloque: () -> Unit) {
        a.runOnUiThread(bloque)
        instr.waitForIdleSync()
    }

    private fun lanzaActividad(clase: String) {
        val intent = Intent()
            .setComponent(ComponentName(appCtx.packageName, clase))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        appCtx.startActivity(intent)
    }

    @Test
    fun asentarEnLaCola() {
        prepara()
        try {
            lanzaActividad("com.oscarvelz.faro.AsentarActivity")
            val act = actividadViva("AsentarActivity")
            // El primer campo de texto es el monto (la fila de arriba).
            val campos = vistas(act.window.decorView).filterIsInstance<android.widget.EditText>()
            org.junit.Assert.assertTrue(campos.isNotEmpty())
            enLaActividad(act) { campos[0].setText("32.50") }
            shell("input keyevent 4") // el teclado se pliega; la tarjeta queda
            Thread.sleep(700)
            fotoPantalla("asesor-forma-night")
            val boton = vistas(act.window.decorView).filterIsInstance<android.widget.Button>()
                .firstOrNull { it.text?.toString() == "Asentar" }
            org.junit.Assert.assertNotNull("la puerta Asentar no está", boton)
            enLaActividad(act) { boton!!.performClick() }
            // La tarjeta se cierra y el asiento queda en la cola, entero.
            val limite = System.currentTimeMillis() + 30_000
            var entradas = AsesorCola.entradas(appCtx)
            while (entradas.isEmpty() && System.currentTimeMillis() < limite) {
                Thread.sleep(500)
                entradas = AsesorCola.entradas(appCtx)
            }
            org.junit.Assert.assertEquals(1, entradas.size)
            val e = entradas[0]
            org.junit.Assert.assertEquals(3250L, e.optLong("minor"))
            org.junit.Assert.assertEquals("USD", e.optString("cur"))
            org.junit.Assert.assertEquals("out", e.optString("sign"))
            org.junit.Assert.assertTrue(e.optString("id").isNotEmpty())
            // Y la memoria del formulario guardó la moneda usada.
            org.junit.Assert.assertEquals("USD", AsesorCola.formaRecordada(appCtx).optString("cur"))
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun luciernagaYNota() {
        prepara()
        try {
            // Un asiento de AYER en la cola: amaneció sin caer.
            val ayer = LocalDate.now().minusDays(1)
            val e = AsesorCola.nuevoAsiento(
                AsesorCola.nuevoId(), 3250, "USD", "Comida fuera", true, "Comida", false, ayer)
            org.junit.Assert.assertTrue(AsesorCola.enqueue(appCtx, e))
            org.junit.Assert.assertTrue(AsesorCola.amanecidoSinCaer(appCtx))
            ventana("asesor-torre-night", oscuro = true, conDia = true, alto = 437, corta = 0)
            // La luciérnaga se busca por su píxel en la esquina de la puerta.
            val dir = File(appCtx.getExternalFilesDir(null), "shots")
            val bmp = android.graphics.BitmapFactory.decodeFile(File(dir, "asesor-torre-night.png").absolutePath)
            var hallada = false
            val x0 = (bmp.width * 0.82).toInt(); val x1 = (bmp.width * 0.96).toInt()
            val y0 = (bmp.height * 0.12).toInt(); val y1 = (bmp.height * 0.26).toInt()
            for (y in y0..y1) for (x in x0..x1) {
                val px = bmp.getPixel(x, y)
                if (android.graphics.Color.red(px) > 240 && android.graphics.Color.green(px) in 170..215 &&
                    android.graphics.Color.blue(px) in 80..130) { hallada = true; break }
            }
            org.junit.Assert.assertTrue("la luciérnaga no se pintó en la puerta", hallada)
            // La nota: su título, su fila y su puerta, y su foto.
            lanzaActividad("com.oscarvelz.faro.PendientesActivity")
            val nota = actividadViva("PendientesActivity")
            val textos = vistas(nota.window.decorView).filterIsInstance<android.widget.TextView>()
                .map { it.text?.toString() ?: "" }
            org.junit.Assert.assertTrue("la nota no trae su título: $textos", "POR CAER EN TU LIBRO" in textos)
            org.junit.Assert.assertTrue("la nota no trae la fila: $textos", "Comida fuera" in textos)
            org.junit.Assert.assertTrue("la nota no trae su puerta: $textos", "Abrir Faro" in textos)
            fotoPantalla("asesor-nota-night")
            shell("input keyevent 4")
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    /** La foto corta llega después de la alta: su parte se espera, no se exige al instante. */
    private fun esperaParte(nombre: String) {
        val dir = File(appCtx.getExternalFilesDir(null), "shots")
        val parte = File(dir, "$nombre.txt")
        val limite = System.currentTimeMillis() + 90_000
        while (System.currentTimeMillis() < limite) {
            if (parte.exists()) {
                val texto = parte.readText()
                if (texto != "ok") fail("la corta reporta: $texto")
                return
            }
            Thread.sleep(800)
        }
        fail("la corta no dejó parte en 90 s")
    }
}
