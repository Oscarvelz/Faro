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
import android.text.InputFilter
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
import java.math.BigDecimal
import java.math.RoundingMode

/**
 * El formulario de asentar del widget del Asesor (Tiempo 2a): la forma
 * asentada de la maqueta v46, como tarjeta del shell sobre el lanzador
 * — la torre no puede alojar un teclado, así que su formulario vive en
 * esta ventana con la misma cara. Al tocar Asentar, el movimiento se
 * escribe en la cola durable (AsesorCola) con su identificador, y solo
 * entonces la tarjeta se cierra: escribir antes de enseñar. El libro
 * lo recoge al abrir Faro, por el puente, y la cifra del widget lo
 * cuenta solo cuando el libro confirma.
 *
 * El formulario abre con la memoria del último asiento (concepto,
 * tipo, categoría, libro y moneda); solo el monto se escribe de
 * nuevo. El identificador nace en el primer toque de Asentar y no
 * cambia nunca en esta sesión: un reintento es el mismo asiento.
 */
class AsentarActivity : Activity() {

    companion object { const val EXTRA_WIDGET = "appWidgetId" }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
    private val oscuro get() =
        (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) != Configuration.UI_MODE_NIGHT_NO

    // Los tonos de la torre (la paleta de la maqueta v46), en las dos luces.
    private val ink get() = if (oscuro) Color.rgb(0xF5, 0xF5, 0xF7) else Color.rgb(0x1C, 0x1C, 0x1E)
    private val ink2 get() = if (oscuro) Color.rgb(0xE8, 0xE8, 0xEA) else Color.rgb(0x3A, 0x3A, 0x3C)
    private val muted get() = if (oscuro) Color.rgb(0x9A, 0x9A, 0xA0) else Color.rgb(0x6D, 0x6D, 0x72)
    private val chev get() = if (oscuro) Color.rgb(0x63, 0x63, 0x6A) else Color.rgb(0x8E, 0x8E, 0x93)
    private val amber get() = if (oscuro) Color.rgb(0xE8, 0xA3, 0x3D) else Color.rgb(0xA8, 0x6E, 0x14)
    private val onAmber = Color.rgb(0x20, 0x18, 0x0A)
    private val orange = Color.rgb(0xFF, 0x9D, 0x2A)
    private val orangeDark = Color.rgb(0xB0, 0x5F, 0x00)
    private val line get() = if (oscuro) Color.argb(0x17, 0xFF, 0xFF, 0xFF) else Color.argb(0x14, 0, 0, 0)
    private val rose get() = if (oscuro) Color.rgb(0xD9, 0x8A, 0x76) else Color.rgb(0xBC, 0x6A, 0x52)

    private fun solid(c: Int, rDp: Int, strokeDp: Int = 0, stroke: Int = 0): GradientDrawable =
        GradientDrawable().apply {
            setColor(c); cornerRadius = dp(rDp).toFloat()
            if (strokeDp > 0) setStroke(dp(strokeDp), stroke)
        }

    private var asientoId: String? = null
    private var esGasto = true
    private var categoria = ""
    private var libroFijo = false
    private var cur = "USD"
    private var escribiendo = false

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        window.attributes = window.attributes.apply { dimAmount = 0.72f }
        val en = FaroWidgets.load(this)?.en ?: false
        val snap = FaroWidgets.load(this)
        val mem = AsesorCola.formaRecordada(this)
        esGasto = mem.optBoolean("gasto", true)
        categoria = mem.optString("categoria", "")
        libroFijo = mem.optBoolean("fijo", false)
        cur = mem.optString("cur", "").takeIf { it == "USD" || it == "NIO" }
            ?: snap?.cur ?: "USD"
        val concepto0 = mem.optString("concepto", "")

        // Las casas que el libro ya recibe para cada signo (fijas y
        // hábito, en su orden), como nombres; la fila recorre la lista.
        fun casas(gasto: Boolean): List<String> {
            if (snap == null) return listOf("")
            val pins = if (gasto) snap.qpOut else snap.qpIn
            val homes = if (gasto) snap.qhOut else snap.qhIn
            val names = (pins + homes).map { it.n }.filter { it.isNotEmpty() }.distinct()
            return names + ""
        }
        var cats = casas(esGasto)
        if (categoria !in cats) categoria = cats.first()

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = ContextCompat.getDrawable(
                this@AsentarActivity, if (oscuro) R.drawable.bg_card_d else R.drawable.bg_card_l)
            setPadding(dp(16), dp(14), dp(16), dp(14))
            elevation = dp(24).toFloat()
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) {
                    outline.setRoundRect(0, 0, view.width, view.height, dp(24).toFloat())
                }
            }
            clipToOutline = true
        }

        // La cabecera de la torre: el compás, el nombre y el ojo.
        val head = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        head.addView(ImageView(this).apply {
            setImageResource(if (oscuro) R.drawable.ic_w_compass else R.drawable.ic_w_compass_claro)
        }, LinearLayout.LayoutParams(dp(32), dp(32)))
        head.addView(TextView(this).apply {
            text = snap?.asesor?.name ?: if (en) "Faro Advisor" else "Asesor de Faro"
            textSize = 19f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(ink)
        }, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
            leftMargin = dp(10)
        })
        // El ojo de la cabecera, como en la forma de la maqueta: abre la
        // hoja de los tres modos de este widget.
        head.addView(ImageView(this).apply {
            val modo = AsesorMode.get(this@AsentarActivity, intent.getIntExtra(EXTRA_WIDGET, -1))
            setImageResource(when (modo) {
                AsesorMode.HIDE -> R.drawable.ic_w_eye_off
                AsesorMode.LOCK -> R.drawable.ic_w_lock
                else -> R.drawable.ic_w_eye
            })
            setColorFilter(muted)
            isClickable = true
            setOnClickListener {
                startActivity(Intent(this@AsentarActivity, AsesorModeActivity::class.java)
                    .setData(android.net.Uri.parse("faro-widget://mode/${intent.getIntExtra(EXTRA_WIDGET, -1)}"))
                    .putExtra(AsesorModeActivity.EXTRA_WIDGET, intent.getIntExtra(EXTRA_WIDGET, -1)))
            }
        }, LinearLayout.LayoutParams(dp(23), dp(40)))
        card.addView(head)
        card.addView(View(this).apply { setBackgroundColor(line) },
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)).apply { topMargin = dp(9) })

        // El título con su equis.
        val title = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        title.addView(TextView(this).apply {
            text = if (en) "Add entry" else "Asentar"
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

        // El monto: su rótulo, la cifra héroe y la pastilla dividida de
        // la moneda (60×28, las mitades exactas, como se asentó).
        val amtRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        amtRow.addView(TextView(this).apply {
            text = if (en) "AMOUNT" else "MONTO"
            textSize = 12f
            setTypeface(typeface, Typeface.BOLD)
            letterSpacing = 0.08f
            setTextColor(muted)
        }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            rightMargin = dp(8)
        })
        val monto = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL
            hint = "0.00"
            textSize = 31f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(ink)
            setHintTextColor(muted)
            background = null
            setPadding(0, 0, 0, 0)
            isSingleLine = true
        }
        amtRow.addView(monto, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        val mitadUsd = TextView(this).apply {
            text = "$"; gravity = Gravity.CENTER; textSize = 13.5f
            setTypeface(typeface, Typeface.BOLD)
            isClickable = true
        }
        val mitadNio = TextView(this).apply {
            text = "C$"; gravity = Gravity.CENTER; textSize = 12.5f
            setTypeface(typeface, Typeface.BOLD)
            isClickable = true
        }
        fun pintaMoneda() {
            val onBg = if (oscuro) Color.argb(0x33, 0xFF, 0x9D, 0x2A) else Color.argb(0x2E, 0xFF, 0x9D, 0x2A)
            mitadUsd.setBackgroundColor(if (cur == "USD") onBg else Color.TRANSPARENT)
            mitadUsd.setTextColor(if (cur == "USD") (if (oscuro) orange else orangeDark) else muted)
            mitadNio.setBackgroundColor(if (cur == "NIO") onBg else Color.TRANSPARENT)
            mitadNio.setTextColor(if (cur == "NIO") (if (oscuro) orange else orangeDark) else muted)
        }
        mitadUsd.setOnClickListener { cur = "USD"; pintaMoneda() }
        mitadNio.setOnClickListener { cur = "NIO"; pintaMoneda() }
        val pill = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            background = solid(Color.TRANSPARENT, 9, 1,
                if (oscuro) Color.argb(0x1F, 0xFF, 0xFF, 0xFF) else Color.argb(0x24, 0, 0, 0))
            clipToOutline = true
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) {
                    outline.setRoundRect(0, 0, view.width, view.height, dp(9).toFloat())
                }
            }
        }
        pill.addView(mitadUsd, LinearLayout.LayoutParams(dp(30), dp(28)))
        pill.addView(View(this).apply {
            setBackgroundColor(if (oscuro) Color.argb(0x1F, 0xFF, 0xFF, 0xFF) else Color.argb(0x24, 0, 0, 0))
        }, LinearLayout.LayoutParams(dp(1), LinearLayout.LayoutParams.MATCH_PARENT))
        pill.addView(mitadNio, LinearLayout.LayoutParams(dp(30), dp(28)))
        pintaMoneda()
        amtRow.addView(pill)
        card.addView(amtRow, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(10) })

        val error = TextView(this).apply {
            textSize = 12.5f
            setTextColor(rose)
            visibility = View.GONE
        }
        card.addView(error, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(6) })

        // Las filas: concepto editable, tipo en su segmento, categoría y
        // libro con su chevrones; tocar la fila recorre su lista.
        val rows = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = null
        }
        card.addView(rows, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(12) })
        rows.addView(View(this).apply { setBackgroundColor(line) },
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)))
        fun fila(k: String, conBorde: Boolean = true): Pair<LinearLayout, LinearLayout> {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(1), dp(9), dp(1), dp(9))
            }
            row.addView(TextView(this).apply {
                text = k
                textSize = 11f
                setTypeface(typeface, Typeface.BOLD)
                letterSpacing = 0.09f
                setTextColor(muted)
            }, LinearLayout.LayoutParams(dp(84), LinearLayout.LayoutParams.WRAP_CONTENT))
            val cuerpo = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
            }
            row.addView(cuerpo, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
            rows.addView(row)
            if (conBorde) rows.addView(View(this).apply { setBackgroundColor(line) },
                LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)))
            return row to cuerpo
        }
        fun chevron(): ImageView = ImageView(this).apply {
            setImageResource(R.drawable.ic_w_chev)
            setColorFilter(chev)
        }
        fun valorTxt(): TextView = TextView(this).apply {
            textSize = 13.5f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(ink2)
        }

        val (_, cuerpoConcepto) = fila(if (en) "CONCEPT" else "CONCEPTO")
        val concepto = EditText(this).apply {
            setText(concepto0)
            hint = if (en) "What was it?" else "¿Qué fue?"
            setHintTextColor(muted)
            setTextColor(ink2)
            textSize = 13.5f
            setTypeface(typeface, Typeface.BOLD)
            isSingleLine = true
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
            filters = arrayOf(InputFilter.LengthFilter(60))
            background = null
            setPadding(0, 0, 0, 0)
        }
        cuerpoConcepto.addView(concepto, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))

        val (_, cuerpoTipo) = fila("TIPO")
        val seg = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            background = solid(if (oscuro) Color.argb(0x0D, 0xFF, 0xFF, 0xFF) else Color.argb(0x0A, 0, 0, 0), 10, 1, line)
            setPadding(dp(3), dp(3), dp(3), dp(3))
        }
        fun mitadTipo(txt: String): TextView = TextView(this).apply {
            text = txt
            gravity = Gravity.CENTER
            textSize = 12.5f
            setTypeface(typeface, Typeface.BOLD)
            isClickable = true
            setPadding(0, dp(5), 0, dp(5))
        }
        val segGasto = mitadTipo(if (en) "Expense" else "Gasto")
        val segIngreso = mitadTipo(if (en) "Income" else "Ingreso")
        seg.addView(segGasto, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        seg.addView(segIngreso, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            .apply { leftMargin = dp(3) })
        cuerpoTipo.addView(seg, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))

        val catValor = valorTxt()
        val (filaCat, cuerpoCat) = fila(if (en) "CATEGORY" else "CATEGORÍA")
        cuerpoCat.addView(catValor, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        cuerpoCat.addView(chevron(), LinearLayout.LayoutParams(dp(14), dp(14)))

        val libroValor = valorTxt()
        val (filaLibro, cuerpoLibro) = fila(if (en) "BOOK" else "LIBRO", conBorde = false)
        cuerpoLibro.addView(libroValor, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        cuerpoLibro.addView(chevron(), LinearLayout.LayoutParams(dp(14), dp(14)))

        fun pintaTipo() {
            val onBg = if (oscuro) Color.argb(0x29, 0xE8, 0xA3, 0x3D) else Color.argb(0x29, 0xA8, 0x6E, 0x14)
            segGasto.background = if (esGasto) solid(onBg, 7) else null
            segGasto.setTextColor(if (esGasto) amber else muted)
            segIngreso.background = if (!esGasto) solid(onBg, 7) else null
            segIngreso.setTextColor(if (!esGasto) amber else muted)
        }
        fun pintaCat() {
            catValor.text = categoria.ifEmpty { if (en) "No category" else "Sin categoría" }
        }
        fun pintaLibro() {
            libroValor.text = if (libroFijo) (if (en) "Fixed" else "Fijo") else "Variable"
        }
        segGasto.setOnClickListener {
            if (!esGasto) { esGasto = true; cats = casas(true); if (categoria !in cats) categoria = cats.first(); pintaTipo(); pintaCat() }
        }
        segIngreso.setOnClickListener {
            if (esGasto) { esGasto = false; cats = casas(false); if (categoria !in cats) categoria = cats.first(); pintaTipo(); pintaCat() }
        }
        filaCat.setOnClickListener {
            val i = cats.indexOf(categoria)
            categoria = cats[(i + 1) % cats.size]
            pintaCat()
        }
        filaLibro.setOnClickListener { libroFijo = !libroFijo; pintaLibro() }
        pintaTipo(); pintaCat(); pintaLibro()

        // Las puertas: Asentar ámbar sólido, Cancelar tranquila.
        val doors = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
        }
        val btnOk = Button(this).apply {
            text = if (en) "Add" else "Asentar"
            isAllCaps = false
            textSize = 14f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(onAmber)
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
        // El orden de la maqueta: Asentar a la izquierda, Cancelar a la derecha.
        doors.addView(btnOk, LinearLayout.LayoutParams(0, dp(44), 1f))
        doors.addView(btnNo, LinearLayout.LayoutParams(0, dp(44), 1f).apply { leftMargin = dp(8) })
        card.addView(doors, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(14) })

        btnOk.setOnClickListener {
            if (escribiendo) return@setOnClickListener
            val minor = parseMinor(monto.text.toString())
            if (minor == null) {
                error.text = if (en) "Enter an amount." else "Escribe un monto."
                error.visibility = View.VISIBLE
                monto.requestFocus()
                return@setOnClickListener
            }
            // El identificador nace en el primer toque y no cambia: un
            // reintento de este formulario es el mismo asiento.
            val id = asientoId ?: AsesorCola.nuevoId().also { asientoId = it }
            escribiendo = true
            btnOk.isEnabled = false
            val entry = AsesorCola.nuevoAsiento(
                id = id, minor = minor, cur = cur,
                concepto = concepto.text.toString().trim()
                    .ifEmpty { if (en) "Quick entry" else "Asiento rápido" },
                esGasto = esGasto, categoria = categoria, libroFijo = libroFijo,
            )
            if (!AsesorCola.enqueue(this, entry)) {
                // La escritura no quedó: el formulario se queda abierto
                // con el error a la vista. Nada se perdió en silencio.
                escribiendo = false
                btnOk.isEnabled = true
                error.text = if (en) "It could not be saved. It is still here — try again."
                    else "No se pudo guardar. Sigue aquí, inténtalo de nuevo."
                error.visibility = View.VISIBLE
                return@setOnClickListener
            }
            AsesorCola.recordarForma(this, entry.optString("concept"), esGasto, categoria, libroFijo, cur)
            runCatching {
                kotlinx.coroutines.runBlocking { AsesorWidget().updateAll(this@AsentarActivity) }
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
        monto.requestFocus()
    }

    /** "12.3" → 1230 centavos; null si no es un monto válido dentro del techo. */
    private fun parseMinor(text: String): Long? {
        val t = normalizeAmount(text.trim()) ?: return null
        return runCatching {
            val minor = BigDecimal(t).movePointRight(2).setScale(0, RoundingMode.HALF_UP).longValueExact()
            if (minor in 1..AsesorCola.MAX_MINOR) minor else null
        }.getOrNull()
    }

    /** La misma regla de la tarjeta rápida (1.3.408): la coma decimal no
     *  infla el monto; con los dos separadores manda el último; una coma
     *  con 1–2 dígitos detrás es decimal y las demás son de miles. */
    private fun normalizeAmount(raw: String): String? {
        if (raw.isEmpty()) return null
        val hasDot = raw.contains('.')
        val hasComma = raw.contains(',')
        return when {
            hasDot && hasComma ->
                if (raw.lastIndexOf(',') > raw.lastIndexOf('.')) raw.replace(".", "").replace(',', '.')
                else raw.replace(",", "")
            hasComma -> {
                val parts = raw.split(',')
                when {
                    parts.size == 2 && parts[1].length in 1..2 && parts.all { it.all { c -> c.isDigit() } } -> raw.replace(',', '.')
                    parts.all { it.isNotEmpty() && it.all { c -> c.isDigit() } } -> raw.replace(",", "")
                    else -> null
                }
            }
            else -> raw
        }
    }
}
