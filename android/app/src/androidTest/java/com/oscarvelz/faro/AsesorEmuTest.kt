package com.oscarvelz.faro

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import androidx.test.core.app.ActivityScenario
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
    private val testCtx: Context get() = InstrumentationRegistry.getInstrumentation().context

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

    private fun shell(cmd: String) {
        val fd = instr.uiAutomation.executeShellCommand(cmd)
        java.io.FileInputStream(fd.fileDescriptor).use { it.readBytes() }
        fd.close()
        Thread.sleep(400)
    }

    /** Lanza la ventana anfitrión y espera el parte que deja al cerrar. */
    private fun ventana(archivo: String, oscuro: Boolean, conDia: Boolean, alto: Int, corta: Int) {
        val dir = File(testCtx.getExternalFilesDir(null), "shots").apply { mkdirs() }
        File(dir, "$archivo.txt").delete()
        val intent = Intent()
            .setComponent(ComponentName(testCtx.packageName, HostActivity::class.java.name))
            .putExtra("alto", alto)
            .putExtra("oscuro", oscuro)
            .putExtra("conDia", conDia)
            .putExtra("archivo", archivo)
            .putExtra("corta", corta)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        // ActivityScenario, no startActivitySync: la ventana vive en el
        // proceso de pruebas y startActivitySync solo lanza actividades
        // del proceso bajo prueba.
        val scenario = ActivityScenario.launch<HostActivity>(intent)
        try {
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
        } finally {
            runCatching { scenario.close() }
        }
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
            ventana("asesor-torre-day", oscuro = false, conDia = true, alto = 292, corta = 0)
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }

    @Test
    fun torreNoche() {
        prepara()
        try {
            ventana("asesor-torre-night", oscuro = true, conDia = true, alto = 292, corta = 196)
            // La corta deja su propio parte.
            val dir = File(testCtx.getExternalFilesDir(null), "shots")
            val parte = File(dir, "asesor-corta-night.txt")
            if (!parte.exists() || parte.readText() != "ok") {
                fail("la corta reporta: ${if (parte.exists()) parte.readText() else "sin parte"}")
            }
        } finally {
            instr.uiAutomation.dropShellPermissionIdentity()
        }
    }
}
