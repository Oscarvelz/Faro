package com.oscarvelz.faro

import android.content.Context
import android.widget.FrameLayout
import androidx.core.content.ContextCompat
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
import org.junit.Assert.fail
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Diagnóstico del acabado premium: carga cada dibujo nuevo y aplica la
 * vista de vencimientos; si algo no infla, el fallo lleva la cadena
 * entera de causas en su mensaje.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
class VencimientosInflaTest {

    private fun cadena(t: Throwable): String {
        val sb = StringBuilder()
        var cur: Throwable? = t
        while (cur != null) {
            sb.append("» ").append(cur.javaClass.simpleName).append(": ").append(cur.message).append('\n')
            cur = cur.cause
        }
        return sb.toString()
    }

    @Test fun todoInfla() {
        val ctx = ApplicationProvider.getApplicationContext<Context>()
        val fallos = StringBuilder()
        val dibujos = listOf(
            R.drawable.w_premium, R.drawable.w_plate,
            R.drawable.w_ic_gym, R.drawable.w_ic_tv, R.drawable.w_ic_music,
            R.drawable.w_ic_phone, R.drawable.w_ic_card, R.drawable.w_ic_bell,
            R.drawable.w_ic_bolt, R.drawable.w_ic_drop, R.drawable.w_ic_wifi,
            R.drawable.w_ic_home, R.drawable.w_ic_car, R.drawable.w_ic_shield,
            R.drawable.w_ic_heart, R.drawable.w_ic_cart, R.drawable.w_ic_brief, R.drawable.w_ic_book,
        )
        for (id in dibujos) {
            try {
                ContextCompat.getDrawable(ctx, id)?.setBounds(0, 0, 24, 24)
            } catch (t: Throwable) {
                fallos.append("dibujo ").append(id).append('\n').append(cadena(t))
            }
        }
        try {
            val raw = javaClass.classLoader!!.getResource("widget-sample-es.json")!!.readText()
            val snap = Snap.parse(JSONObject(raw))
            val host = FrameLayout(ctx)
            val v = Render.duesV(ctx, snap, 4).apply(ctx, host)
            host.addView(v)
            host.measure(
                android.view.View.MeasureSpec.makeMeasureSpec(1080, android.view.View.MeasureSpec.EXACTLY),
                android.view.View.MeasureSpec.makeMeasureSpec(570, android.view.View.MeasureSpec.EXACTLY))
            host.layout(0, 0, 1080, 570)
        } catch (t: Throwable) {
            fallos.append("la vista de vencimientos\n").append(cadena(t))
        }
        // El diagnóstico viaja en el artefacto de fotos, que es lo que
        // baja de la corrida; el mensaje del fallo se pierde en el log.
        val out = java.io.File("build/shots/infla-diag.txt")
        out.parentFile!!.mkdirs()
        out.writeText(if (fallos.isEmpty()) "TODO INFLA\n" else fallos.toString())
        if (fallos.isNotEmpty()) fail("hay fallos de inflado; ver infla-diag.txt en el artefacto")
    }
}
