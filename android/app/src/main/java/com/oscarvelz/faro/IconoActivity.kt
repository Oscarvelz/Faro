package com.oscarvelz.faro

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.GridLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView

/**
 * La hoja del icono de un vencimiento (orden de Oscar, 2026-12-25: el
 * selector se abre en el widget). Tocar el icono de una fila del widget
 * de Vencimientos abre esta hoja del shell, en el registro Señal de la
 * familia: el nombre del vencimiento, la rejilla de los 16 iconos en
 * sus tabletas y «Automático» para volver al que el nombre propone.
 * La elección se guarda en el shell por nombre (DueIcon.elegir) y manda
 * sobre el nombre; el campo icon de la foto, cuando la app lo traiga,
 * manda sobre esta hoja. Tocar fuera cierra sin cambiar nada.
 */
class IconoActivity : Activity() {

    companion object { const val EXTRA_NOMBRE = "nombre" }

    private fun dp(v: Int): Int = Math.round(v * resources.displayMetrics.density)

    private fun fondo(color: Int, radio: Int, borde: Int = 0, bordeColor: Int = 0): GradientDrawable =
        GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            setColor(color)
            cornerRadius = dp(radio).toFloat()
            if (borde > 0) setStroke(dp(borde), bordeColor)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val nombre = intent.getStringExtra(EXTRA_NOMBRE) ?: ""
        if (nombre.isEmpty()) { finish(); return }
        val snap = FaroWidgets.load(this)
        val en = snap?.en == true

        // La misma envoltura de las hojas del shell: velo, tarjeta centrada.
        window.setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT)
        window.setGravity(Gravity.CENTER)
        window.attributes = window.attributes.apply { dimAmount = 0.72f }
        window.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
        window.setBackgroundDrawableResource(android.R.color.transparent)

        val cuerpo = Color.rgb(0x16, 0x12, 0x0F)
        val tinta = Color.rgb(0xF2, 0xEA, 0xD9)
        val tenue = Color.rgb(0xA7, 0x9B, 0x88)
        val chip = Color.rgb(0x24, 0x1E, 0x19)
        val chipLinea = Color.rgb(0x45, 0x3B, 0x31)
        val ambar = Color.rgb(0xFF, 0xC2, 0x3A)

        val raiz = FrameLayout(this).apply {
            setPadding(dp(20), dp(20), dp(20), dp(20))
            setOnClickListener { finish() }
        }
        val tarjeta = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = fondo(cuerpo, 24, 1, chipLinea)
            setPadding(dp(16), dp(14), dp(16), dp(14))
            elevation = dp(24).toFloat()
            setOnClickListener { }
        }
        raiz.addView(tarjeta, FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))

        tarjeta.addView(TextView(this).apply {
            text = nombre
            textSize = 15f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(tinta)
        })
        tarjeta.addView(TextView(this).apply {
            text = if (en) "Its icon" else "Su icono"
            textSize = 11.5f
            setTextColor(tenue)
            setPadding(0, dp(2), 0, dp(10))
        })

        val actual = DueIcon.eleccion(this, nombre)
        val rejilla = GridLayout(this).apply { columnCount = 4 }
        for ((clave, dibujo, etiqueta) in DueIcon.TODOS) {
            val celda = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER
                setPadding(dp(4), dp(6), dp(4), dp(6))
                val elegida = clave == actual
                background = fondo(if (elegida) Color.argb(0x29, 0xFF, 0xC2, 0x3A) else chip, 10, 1, if (elegida) ambar else chipLinea)
                setOnClickListener {
                    DueIcon.elegir(this@IconoActivity, nombre, clave)
                    FaroWidgets.refreshAll(this@IconoActivity)
                    finish()
                }
            }
            celda.addView(ImageView(this).apply {
                setImageResource(dibujo)
                layoutParams = LinearLayout.LayoutParams(dp(19), dp(19))
            })
            celda.addView(TextView(this).apply {
                text = etiqueta
                textSize = 9.5f
                setTextColor(if (clave == actual) ambar else tenue)
                gravity = Gravity.CENTER
                setPadding(0, dp(3), 0, 0)
            })
            rejilla.addView(celda, GridLayout.LayoutParams().apply {
                width = 0
                columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                setMargins(dp(3), dp(3), dp(3), dp(3))
            })
        }
        tarjeta.addView(rejilla)

        // Automático: la elección se retira y el nombre vuelve a proponer.
        tarjeta.addView(TextView(this).apply {
            text = if (en) "Automatic — from its name" else "Automático — el que su nombre propone"
            textSize = 12.5f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(if (actual.isEmpty()) ambar else tinta)
            gravity = Gravity.CENTER
            background = fondo(chip, 11, 1, chipLinea)
            setPadding(0, dp(10), 0, dp(10))
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(10) }
            setOnClickListener {
                DueIcon.elegir(this@IconoActivity, nombre, "")
                FaroWidgets.refreshAll(this@IconoActivity)
                finish()
            }
        })

        setContentView(raiz)
    }
}
