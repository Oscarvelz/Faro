package com.oscarvelz.faro

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.glance.appwidget.GlanceAppWidgetManager
import kotlinx.coroutines.runBlocking

/**
 * La hojita del ojo: los tres modos del widget del Asesor, por nombre y con
 * el vigente marcado. Vive fuera del widget porque un lanzador no entrega
 * la pulsación larga (la guarda para mover y redimensionar): el toque del
 * ojo abre esta hoja y la elección es el mismo acto.
 *
 * Entrar en un modo nunca pide la llave: la llave se pide para REVELAR.
 * «Cerrar con llave» sin llave en la app no se guarda: la fila lo dice y
 * su toque abre Faro para crearla.
 */
class AsesorModeActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val widgetId = intent.getIntExtra(EXTRA_WIDGET, -1)
        val snap = FaroWidgets.load(this)
        val en = snap?.en == true
        val dark = (resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) ==
            android.content.res.Configuration.UI_MODE_NIGHT_YES
        val actual = if (widgetId >= 0) AsesorMode.get(this, widgetId) else AsesorMode.SHOW
        val hayLlave = snap?.lock == true

        val cardBg = if (dark) Color.rgb(0x2A, 0x28, 0x25) else Color.rgb(0xFF, 0xFE, 0xFA)
        val ink = if (dark) Color.rgb(0xF2, 0xEF, 0xE9) else Color.rgb(0x22, 0x1F, 0x1B)
        val muted = if (dark) Color.rgb(0xA7, 0x9E, 0x93) else Color.rgb(0x7A, 0x72, 0x68)
        val amber = if (dark) Color.rgb(0xE8, 0xA3, 0x3D) else Color.rgb(0xA8, 0x6E, 0x14)
        val wash = if (dark) Color.argb(0x2E, 0xE8, 0xA3, 0x3D) else Color.argb(0x24, 0xA8, 0x6E, 0x14)

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable().apply {
                setColor(cardBg)
                cornerRadius = dp(16).toFloat()
                setStroke(dp(1), if (dark) Color.argb(0x2E, 0xFF, 0xFF, 0xFF) else Color.argb(0x30, 0x22, 0x1F, 0x1B))
            }
            setPadding(dp(8), dp(8), dp(8), dp(8))
        }

        fun fila(modo: Int, icon: Int, titulo: String, nota: String?) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(10), dp(11), dp(10), dp(11))
                if (modo == actual) background = GradientDrawable().apply { setColor(wash); cornerRadius = dp(10).toFloat() }
                isClickable = true
            }
            val iv = ImageView(this).apply {
                setImageResource(icon)
                setColorFilter(if (modo == actual) amber else muted)
                layoutParams = LinearLayout.LayoutParams(dp(20), dp(20))
            }
            row.addView(iv)
            val textos = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                setPadding(dp(10), 0, dp(6), 0)
            }
            textos.addView(TextView(this).apply {
                text = titulo
                textSize = 14.5f
                setTextColor(ink)
                if (modo == actual) setTypeface(typeface, Typeface.BOLD)
            })
            if (nota != null) textos.addView(TextView(this).apply {
                text = nota
                textSize = 11.5f
                setTextColor(muted)
            })
            row.addView(textos)
            if (modo == actual) {
                row.addView(ImageView(this).apply {
                    setImageResource(R.drawable.ic_w_check)
                    setColorFilter(amber)
                    layoutParams = LinearLayout.LayoutParams(dp(18), dp(18))
                })
            }
            row.setOnClickListener {
                if (modo == AsesorMode.LOCK && !hayLlave) {
                    // Sin llave no hay nada que cerrar: a crearla en la app.
                    startActivity(
                        Intent(this, MainActivity::class.java)
                            .setAction(FaroWidgets.ACTION_OPEN)
                            .putExtra(FaroWidgets.EXTRA_GO, "asesor")
                            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    )
                    finish()
                    return@setOnClickListener
                }
                if (widgetId >= 0) {
                    AsesorMode.set(this, widgetId, modo)
                    runCatching {
                        runBlocking {
                            val manager = GlanceAppWidgetManager(this@AsesorModeActivity)
                            val gid = manager.getGlanceIds(AsesorWidget::class.java)
                                .firstOrNull { manager.getAppWidgetId(it) == widgetId }
                            if (gid != null) AsesorWidget().update(this@AsesorModeActivity, gid)
                        }
                    }
                }
                finish()
            }
            card.addView(row)
        }

        fila(AsesorMode.SHOW, R.drawable.ic_w_eye, if (en) "Show amounts" else "Mostrar cifra", null)
        fila(AsesorMode.HIDE, R.drawable.ic_w_eye_off, if (en) "Hide amounts" else "Ocultar cifra", null)
        fila(
            AsesorMode.LOCK, R.drawable.ic_w_lock, if (en) "Lock with the key" else "Cerrar con llave",
            if (hayLlave) null else if (en) "Create your key in Faro first" else "Primero crea tu llave en Faro",
        )

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.TOP or Gravity.END
            setPadding(dp(24), dp(64), dp(24), dp(24))
            addView(card, LinearLayout.LayoutParams(dp(232), LinearLayout.LayoutParams.WRAP_CONTENT))
            setOnClickListener { finish() }
        }
        setContentView(root)
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    companion object {
        const val EXTRA_WIDGET = "appWidgetId"
    }
}
