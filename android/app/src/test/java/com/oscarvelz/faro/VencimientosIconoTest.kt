package com.oscarvelz.faro

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/**
 * El icono de cada vencimiento (la orden de Oscar, 2026-12-25): la
 * elección que la foto trae manda; sin elección, el nombre propone el
 * suyo; lo desconocido lleva la campana y no se inventa.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class VencimientosIconoTest {

    private val ctx: Context get() = ApplicationProvider.getApplicationContext()

    private fun due(name: String, icon: String = "") = Due(name, "cuota", "2026-11-02", 2500, "pagos", icon)

    @Test fun laFotoTraeElIcono() {
        val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
        val snap = Snap.parse(JSONObject(raw))
        val spotify = snap.dues.first { it.name == "Spotify" }
        assertEquals("heart", spotify.icon)
        val gimnasio = snap.dues.first { it.name == "Gimnasio" }
        assertEquals("", gimnasio.icon)
    }

    @Test fun elNombreProponeElSuyo() {
        assertEquals(R.drawable.w_ic_gym, DueIcon.of(ctx, due("Gimnasio")))
        assertEquals(R.drawable.w_ic_tv, DueIcon.of(ctx, due("Netflix")))
        assertEquals(R.drawable.w_ic_phone, DueIcon.of(ctx, due("Celular")))
        assertEquals(R.drawable.w_ic_card, DueIcon.of(ctx, due("PayPal")))
        assertEquals(R.drawable.w_ic_bolt, DueIcon.of(ctx, due("Luz")))
        assertEquals(R.drawable.w_ic_drop, DueIcon.of(ctx, due("Agua potable")))
        assertEquals(R.drawable.w_ic_home, DueIcon.of(ctx, due("Alquiler")))
    }

    @Test fun laEleccionDeLaPersonaManda() {
        // Spotify por nombre sería música; su foto dice corazón y eso va.
        assertEquals(R.drawable.w_ic_heart, DueIcon.of(ctx, due("Spotify", "heart")))
        // Una clave que no existe no rompe: cae al nombre.
        assertEquals(R.drawable.w_ic_tv, DueIcon.of(ctx, due("Netflix", "no-existe")))
    }

    @Test fun laHojaDelWidgetMandaSobreElNombre() {
        // Sin elección, Netflix es pantalla; elegida la música en la hoja,
        // la música manda; al volver a Automático, la pantalla regresa.
        assertEquals(R.drawable.w_ic_tv, DueIcon.of(ctx, due("Netflix")))
        DueIcon.elegir(ctx, "Netflix", "music")
        assertEquals(R.drawable.w_ic_music, DueIcon.of(ctx, due("Netflix")))
        DueIcon.elegir(ctx, "Netflix", "")
        assertEquals(R.drawable.w_ic_tv, DueIcon.of(ctx, due("Netflix")))
        // Y el campo de la foto sigue mandando sobre la hoja.
        DueIcon.elegir(ctx, "Netflix", "music")
        assertEquals(R.drawable.w_ic_heart, DueIcon.of(ctx, due("Netflix", "heart")))
    }

    @Test fun loDesconocidoLlevaLaCampana() {
        assertEquals(R.drawable.w_ic_bell, DueIcon.of(ctx, due("Cuota de la asociación")))
    }
}
