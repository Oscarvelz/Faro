package com.oscarvelz.faro

import android.app.Activity
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Outline
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.StateListDrawable
import android.os.Bundle
import android.speech.RecognizerIntent
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewOutlineProvider
import android.view.WindowManager
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.glance.appwidget.updateAll

/**
 * La tarjeta de preguntar del widget del Asesor (Tiempo 2c, Oscar,
 * 2026-12-27: «¿qué es el widget si me obliga a abrir la app?»): la
 * pastilla de la torre ya no abre la app — levanta esta tarjeta, donde
 * la pregunta se escribe o se dicta y queda guardada en la cola de
 * preguntas (AsesorPreguntas) antes de que la tarjeta se cierre:
 * escribir antes de enseñar, como su hermana de asentar. La app la
 * contesta contra el libro vivo al abrir y la respuesta vuelve a la
 * torre en la foto, en su cara de respuesta.
 *
 * El dictado es el reconocedor del sistema (una hoja suya, no la
 * app): su texto cae en el campo y la persona lo manda — lo dictado
 * nunca se envía sin verse. Sin reconocedor en el aparato, el botón
 * de dictar no se pinta.
 */
class PreguntarActivity : Activity() {

    companion object {
        const val EXTRA_WIDGET = "appWidgetId"
        const val EXTRA_DICTAR = "dictar"
        private const val REQ_VOZ = 421
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
    private val oscuro get() =
        (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) != Configuration.UI_MODE_NIGHT_NO

    private val ink get() = if (oscuro) Color.rgb(0xF5, 0xF5, 0xF7) else Color.rgb(0x1C, 0x1C, 0x1E)
    private val ink2 get() = if (oscuro) Color.rgb(0xE8, 0xE8, 0xEA) else Color.rgb(0x3A, 0x3A, 0x3C)
    private val muted get() = if (oscuro) Color.rgb(0x9A, 0x9A, 0xA0) else Color.rgb(0x6D, 0x6D, 0x72)
    private val amber get() = if (oscuro) Color.rgb(0xE8, 0xA3, 0x3D) else Color.rgb(0xA8, 0x6E, 0x14)
    private val line get() = if (oscuro) Color.argb(0x17, 0xFF, 0xFF, 0xFF) else Color.argb(0x14, 0, 0, 0)
    private val rose get() = if (oscuro) Color.rgb(0xD9, 0x8A, 0x76) else Color.rgb(0xBC, 0x6A, 0x52)

    private fun solid(c: Int, rDp: Int, strokeDp: Int = 0, stroke: Int = 0): GradientDrawable =
        GradientDrawable().apply {
            setColor(c); cornerRadius = dp(rDp).toFloat()
            if (strokeDp > 0) setStroke(dp(strokeDp), stroke)
        }

    private var preguntaId: String? = null
    private var enviando = false
    private lateinit var campo: EditText

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        window.attributes = window.attributes.apply { dimAmount = 0.72f }
        val snap = FaroWidgets.load(this)
        val en = snap?.en ?: false

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = ContextCompat.getDrawable(
                this@PreguntarActivity, if (oscuro) R.drawable.bg_card_d else R.drawable.bg_card_l)
            setPadding(dp(16), dp(14), dp(16), dp(14))
            elevation = dp(24).toFloat()
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) {
                    outline.setRoundRect(0, 0, view.width, view.height, dp(24).toFloat())
                }
            }
            clipToOutline = true
        }

        // La cabecera de la torre: el compás y el nombre.
        val head = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        head.addView(ImageView(this).apply {
            setImageResource(if (oscuro) R.drawable.ic_w_compass else R.drawable.ic_w_compass_claro)
        }, LinearLayout.LayoutParams(dp(32), dp(32)))
        head.addView(TextView(this).apply {
            text = if (en) "Faro Advisor" else "Asesor de Faro"
            textSize = 19f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(ink)
        }, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
            leftMargin = dp(10)
        })
        card.addView(head)
        card.addView(View(this).apply { setBackgroundColor(line) },
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)).apply { topMargin = dp(9) })

        // El título con su equis.
        val title = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        title.addView(TextView(this).apply {
            text = if (en) "Ask" else "Preguntar"
            textSize = 15f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(ink)
        }, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        title.addView(ImageView(this).apply {
            setImageResource(R.drawable.ic_w_x)
            setColorFilter(muted)
            setPadding(dp(5), dp(5), dp(5), dp(5))
            isClickable = true
            setOnClickListener { finish() }
        }, LinearLayout.LayoutParams(dp(26), dp(26)))
        card.addView(title, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(12) })

        campo = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
            hint = if (en) "How can I help you?" else "¿Cómo puedo ayudarte?"
            textSize = 16f
            setTextColor(ink)
            setHintTextColor(muted)
            background = null
            setPadding(0, 0, 0, 0)
            minLines = 2
            maxLines = 4
            gravity = Gravity.TOP
        }
        card.addView(campo, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(10) })

        // Qué hace la pieza, en una línea: la respuesta no sale aquí,
        // llega a la torre.
        card.addView(TextView(this).apply {
            text = if (en) "The answer lands on the widget." else "La respuesta llega al widget."
            textSize = 12f
            setTextColor(muted)
        }, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(6) })

        val error = TextView(this).apply {
            textSize = 12.5f
            setTextColor(rose)
            visibility = View.GONE
        }
        card.addView(error, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(6) })

        // Dictar: solo si el aparato tiene reconocedor. Su texto cae
        // en el campo; mandar sigue siendo un toque de la persona.
        val hayVoz = runCatching {
            Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).resolveActivity(packageManager) != null
        }.getOrDefault(false)
        if (hayVoz) {
            val btnVoz = Button(this).apply {
                text = if (en) "Dictate" else "Dictar"
                isAllCaps = false
                textSize = 14f
                setTypeface(typeface, Typeface.BOLD)
                setTextColor(ink2)
                background = StateListDrawable().apply {
                    addState(intArrayOf(android.R.attr.state_pressed),
                        solid(if (oscuro) Color.rgb(0x2E, 0x2C, 0x2A) else Color.rgb(0xE2, 0xDE, 0xD8), 12, 1, line))
                    addState(intArrayOf(),
                        solid(if (oscuro) Color.rgb(0x26, 0x24, 0x22) else Color.rgb(0xEC, 0xE9, 0xE4), 12, 1, line))
                }
                setPadding(0, 0, 0, 0)
                setOnClickListener { dictar(en) }
            }
            card.addView(btnVoz, LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(40)
            ).apply { topMargin = dp(12) })
        }

        // Las puertas: Preguntar a la izquierda, Cancelar a la derecha,
        // como en la tarjeta de asentar.
        val doors = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
        }
        val btnOk = Button(this).apply {
            text = if (en) "Ask" else "Preguntar"
            isAllCaps = false
            textSize = 14f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(Color.rgb(0x20, 0x18, 0x0A))
            background = StateListDrawable().apply {
                addState(intArrayOf(android.R.attr.state_pressed), solid(Color.rgb(0xC7, 0x85, 0x28), 12))
                addState(intArrayOf(), solid(amber, 12))
            }
            setPadding(0, 0, 0, 0)
        }
        val btnNo = Button(this).apply {
            text = if (en) "Cancel" else "Cancelar"
            isAllCaps = false
            textSize = 14f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(ink2)
            background = StateListDrawable().apply {
                addState(intArrayOf(android.R.attr.state_pressed),
                    solid(if (oscuro) Color.rgb(0x2E, 0x2C, 0x2A) else Color.rgb(0xE2, 0xDE, 0xD8), 12, 1, line))
                addState(intArrayOf(),
                    solid(if (oscuro) Color.rgb(0x26, 0x24, 0x22) else Color.rgb(0xEC, 0xE9, 0xE4), 12, 1, line))
            }
            setPadding(0, 0, 0, 0)
            setOnClickListener { finish() }
        }
        doors.addView(btnOk, LinearLayout.LayoutParams(0, dp(44), 1f))
        doors.addView(btnNo, LinearLayout.LayoutParams(0, dp(44), 1f).apply { leftMargin = dp(8) })
        card.addView(doors, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(12) })

        btnOk.setOnClickListener {
            if (enviando) return@setOnClickListener
            val q = campo.text.toString().trim()
            if (q.isEmpty()) {
                error.text = if (en) "Write your question." else "Escribe tu pregunta."
                error.visibility = View.VISIBLE
                campo.requestFocus()
                return@setOnClickListener
            }
            // El identificador nace en el primer toque y no cambia: un
            // reintento de esta tarjeta es la misma pregunta.
            val id = preguntaId ?: AsesorPreguntas.nuevoId().also { preguntaId = it }
            enviando = true
            btnOk.isEnabled = false
            if (!AsesorPreguntas.enqueue(this, AsesorPreguntas.nuevaPregunta(id, q))) {
                // La escritura no quedó: la tarjeta se queda abierta con
                // el error a la vista. Nada se perdió en silencio.
                enviando = false
                btnOk.isEnabled = true
                error.text = if (en) "It could not be saved. It is still here — try again."
                    else "No se pudo guardar. Sigue aquí, inténtalo de nuevo."
                error.visibility = View.VISIBLE
                return@setOnClickListener
            }
            runCatching {
                kotlinx.coroutines.runBlocking { AsesorWidget().updateAll(this@PreguntarActivity) }
            }
            finish()
        }

        val wrap = FrameLayout(this).apply {
            setPadding(dp(20), dp(20), dp(20), dp(20))
            addView(card)
        }
        setContentView(wrap)
        window.setLayout(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.WRAP_CONTENT)
        window.setGravity(Gravity.CENTER)
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE)
        campo.requestFocus()
        if (intent.getBooleanExtra(EXTRA_DICTAR, false) && hayVoz) dictar(en)
    }

    private fun dictar(en: Boolean) {
        val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_PROMPT, if (en) "Ask the Advisor" else "Pregúntale al Asesor")
        }
        @Suppress("DEPRECATION")
        runCatching { startActivityForResult(i, REQ_VOZ) }
    }

    @Deprecated("Una sola petición de voz, sin registro.")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != REQ_VOZ || resultCode != RESULT_OK) return
        val dicho = data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull() ?: return
        if (dicho.isNotBlank()) {
            campo.setText(dicho)
            campo.setSelection(campo.text.length)
        }
    }
}
