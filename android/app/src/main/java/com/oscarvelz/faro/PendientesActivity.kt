package com.oscarvelz.faro

import android.app.Activity
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Outline
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.ViewOutlineProvider
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/**
 * La nota de la luciérnaga (Tiempo 2a): «Por caer en tu libro», de solo
 * lectura. En la maqueta abre dentro de la torre; la torre no puede
 * crecer dentro de su celda, así que la nota vive en esta hoja del
 * shell con la misma cara, como la hoja de los tres modos. Nada se
 * edita ni se descarta aquí: corregir un movimiento se hace en la app
 * cuando ya cayó. Su única puerta, «Abrir Faro», es lo que lo hace
 * caer en el acto.
 */
class PendientesActivity : Activity() {

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
    private val oscuro get() =
        (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) != Configuration.UI_MODE_NIGHT_NO
    private val ink get() = if (oscuro) Color.rgb(0xF2, 0xF2, 0xF4) else Color.rgb(0x1C, 0x1C, 0x1E)
    private val muted get() = if (oscuro) Color.rgb(0x9A, 0x9A, 0xA0) else Color.rgb(0x6D, 0x6D, 0x72)
    private val amber get() = if (oscuro) Color.rgb(0xE8, 0xA3, 0x3D) else Color.rgb(0xA8, 0x6E, 0x14)
    private val ayuda get() = if (oscuro) Color.rgb(0xC9, 0xC9, 0xCD) else Color.rgb(0x3A, 0x3A, 0x3C)
    private val rose get() = if (oscuro) Color.rgb(0xD9, 0x8A, 0x76) else Color.rgb(0xBC, 0x6A, 0x52)
    private val line get() = if (oscuro) Color.argb(0x17, 0xFF, 0xFF, 0xFF) else Color.argb(0x14, 0, 0, 0)

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        window.attributes = window.attributes.apply { dimAmount = 0.72f }
        val en = FaroWidgets.load(this)?.en ?: false
        val entradas = AsesorCola.entradas(this)

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = ContextCompat.getDrawable(
                this@PendientesActivity, if (oscuro) R.drawable.bg_card_d else R.drawable.bg_card_l)
            setPadding(dp(16), dp(14), dp(16), dp(14))
            elevation = dp(24).toFloat()
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) {
                    outline.setRoundRect(0, 0, view.width, view.height, dp(24).toFloat())
                }
            }
            clipToOutline = true
        }
        // El panel de la nota, en su superficie tranquila.
        val panel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable().apply {
                setColor(if (oscuro) Color.rgb(0x26, 0x24, 0x22) else Color.rgb(0xEC, 0xE9, 0xE4))
                cornerRadius = dp(14).toFloat()
                setStroke(dp(1), line)
            }
            setPadding(dp(12), dp(11), dp(12), dp(12))
        }
        val ft = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        ft.addView(ImageView(this).apply {
            setImageResource(R.drawable.ic_w_book)
            setColorFilter(amber)
        }, LinearLayout.LayoutParams(dp(15), dp(15)))
        ft.addView(TextView(this).apply {
            text = if (en) "NOT IN YOUR BOOK YET" else "POR CAER EN TU LIBRO"
            textSize = 11f
            setTypeface(typeface, Typeface.BOLD)
            letterSpacing = 0.09f
            setTextColor(amber)
        }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            leftMargin = dp(6)
        })
        panel.addView(ft)
        // La línea premium: un hilo ámbar al 45 que se desvanece en los extremos.
        panel.addView(View(this).apply {
            background = GradientDrawable(
                GradientDrawable.Orientation.LEFT_RIGHT,
                intArrayOf(
                    Color.TRANSPARENT,
                    Color.argb(0x73, 0xE8, 0xA3, 0x3D),
                    Color.argb(0x73, 0xE8, 0xA3, 0x3D),
                    Color.TRANSPARENT,
                ),
            )
        }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)).apply {
            topMargin = dp(9); bottomMargin = dp(3)
        })

        val hoy = LocalDate.now()
        val ayer = hoy.minusDays(1)
        entradas.forEachIndexed { i, e ->
            if (i > 0) panel.addView(View(this).apply { setBackgroundColor(line) },
                LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)))
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(0, dp(7), 0, dp(2))
            }
            val plate = FrameLayout(this).apply {
                background = GradientDrawable().apply {
                    setColor(if (oscuro) Color.argb(0x0D, 0xFF, 0xFF, 0xFF) else Color.argb(0x0A, 0, 0, 0))
                    cornerRadius = dp(8).toFloat()
                    setStroke(dp(1), line)
                }
            }
            plate.addView(ImageView(this).apply {
                setImageResource(R.drawable.ic_w_receipt)
                setColorFilter(muted)
            }, FrameLayout.LayoutParams(dp(14), dp(14), Gravity.CENTER))
            row.addView(plate, LinearLayout.LayoutParams(dp(26), dp(26)))
            val textos = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
            textos.addView(TextView(this).apply {
                text = e.optString("concept").ifEmpty { if (en) "Quick entry" else "Asiento rápido" }
                textSize = 13.5f
                setTextColor(ink)
            })
            val rechazo = e.optString("rechazo", "")
            textos.addView(TextView(this).apply {
                val cuando = cuandoTexto(e.optString("day"), e.optString("at"), hoy, ayer, en)
                text = if (rechazo.isNotEmpty()) "$cuando · $rechazo" else cuando
                textSize = 11f
                setTextColor(if (rechazo.isNotEmpty()) rose else muted)
            }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                topMargin = dp(1)
            })
            row.addView(textos, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                leftMargin = dp(8)
            })
            val esIn = e.optString("sign") == "in"
            row.addView(TextView(this).apply {
                text = (if (esIn) "+" else "−") + Fmt.money(e.optLong("minor"), e.optString("cur", "USD"))
                textSize = 14f
                setTypeface(typeface, Typeface.BOLD)
                setTextColor(if (esIn) amber else ink)
            })
            panel.addView(row)
        }

        panel.addView(TextView(this).apply {
            text = if (en) "It is not in your book yet. As soon as you open Faro, your figure updates automatically."
                else "Todavía no está en tu libro. En cuanto abras Faro, tu cifra se actualiza automáticamente."
            textSize = 11.5f
            setTextColor(ayuda)
            setLineSpacing(0f, 1.45f)
        }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            topMargin = dp(9)
        })
        panel.addView(TextView(this).apply {
            text = if (en) "Open Faro" else "Abrir Faro"
            gravity = Gravity.CENTER
            textSize = 13f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(Color.rgb(0x20, 0x18, 0x0A))
            background = GradientDrawable().apply {
                setColor(amber); cornerRadius = dp(11).toFloat()
            }
            isClickable = true
            setOnClickListener {
                runCatching { FaroWidgets.openIntent(this@PendientesActivity, "asesor").send() }
                finish()
            }
        }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(38)).apply {
            topMargin = dp(10)
        })
        card.addView(panel)

        val wrap = FrameLayout(this).apply {
            setPadding(dp(20), dp(20), dp(20), dp(20))
            addView(card)
            setOnClickListener { finish() }
        }
        card.setOnClickListener { /* la tarjeta no cierra al tocarla */ }
        setContentView(wrap)
        window.setLayout(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.WRAP_CONTENT)
        window.setGravity(Gravity.CENTER)
    }

    /** «Asentado ayer, 9:41 p. m.» — la hora de nacimiento, en palabras. */
    private fun cuandoTexto(day: String, at: String, hoy: LocalDate, ayer: LocalDate, en: Boolean): String {
        val fecha = runCatching { LocalDate.parse(day) }.getOrNull()
        val hora = runCatching {
            val z = Instant.parse(at).atZone(ZoneId.systemDefault())
            val h12 = (z.hour + 11) % 12 + 1
            val mm = z.minute.toString().padStart(2, '0')
            if (en) "$h12:$mm ${if (z.hour < 12) "AM" else "PM"}"
            else "$h12:$mm ${if (z.hour < 12) "a. m." else "p. m."}"
        }.getOrDefault("")
        val diaTxt = when (fecha) {
            hoy -> if (en) "today" else "hoy"
            ayer -> if (en) "yesterday" else "ayer"
            null -> ""
            else -> fecha.format(
                DateTimeFormatter.ofPattern(if (en) "MMMM d" else "d 'de' MMMM", if (en) Locale.US else Locale("es")))
        }
        val verbo = if (en) "Added" else "Asentado"
        return listOf("$verbo $diaTxt", hora).filter { it.isNotEmpty() }.joinToString(", ")
    }
}
