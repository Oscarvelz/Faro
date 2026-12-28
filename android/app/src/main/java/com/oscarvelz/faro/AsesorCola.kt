package com.oscarvelz.faro

import android.content.Context
import android.os.SystemClock
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.util.UUID

/**
 * La cola durable del Asesor (Tiempo 2a, diseño en
 * ~/workspace/faro-widget/ESCRITURA.md): todo movimiento nacido en el
 * widget vive aquí, en el almacenamiento privado del shell, hasta que
 * el libro lo confirma de vuelta por el puente (peek/ack, el mismo
 * protocolo en dos fases de los apuntes rápidos).
 *
 * Escribir antes de enseñar: el asiento se guarda con commit() — la
 * transacción entera, volcada a disco — y solo si el guardado dice
 * que sí se cierra el formulario. Si dice que no, el formulario se
 * queda abierto con el error a la vista. La pérdida silenciosa no
 * existe en este diseño.
 *
 * Cada entrada lleva su identificador único (que será el de su línea
 * en el libro: recoger dos veces nunca duplica), el movimiento entero,
 * su libro destino, su nacimiento en dos relojes (el de pared informa;
 * el monótono ordena, para que un cambio de hora no reordene la
 * caída) y su cuenta de intentos.
 */
object AsesorCola {
    private const val PREFS = "faro-asesor-cola"
    private const val KEY = "queue"
    private const val MEM = "faro-asesor-form"

    /** El mismo techo que la tarjeta rápida: $999,999,999.99. */
    const val MAX_MINOR = 99_999_999_999L

    private fun leer(ctx: Context): JSONArray {
        val raw = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, "[]") ?: "[]"
        return runCatching { JSONArray(raw) }.getOrDefault(JSONArray())
    }

    private fun guardar(ctx: Context, arr: JSONArray): Boolean {
        val e = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
        if (arr.length() == 0) e.remove(KEY) else e.putString(KEY, arr.toString())
        return e.commit()
    }

    /**
     * Asienta una entrada en la cola. Devuelve true solo cuando la
     * escritura quedó volcada. Un identificador que ya espera no se
     * duplica: el reintento del mismo asiento es el mismo asiento.
     */
    fun enqueue(ctx: Context, entry: JSONObject): Boolean {
        val id = entry.optString("id")
        if (id.isEmpty()) return false
        val arr = leer(ctx)
        for (i in 0 until arr.length()) {
            if (arr.optJSONObject(i)?.optString("id") == id) return true
        }
        arr.put(entry)
        return guardar(ctx, arr)
    }

    /** La cola entera como texto, SIN vaciarla (la fase de mirar). */
    fun peek(ctx: Context): String = leer(ctx).toString()

    /** Las entradas, en orden de nacimiento (el reloj monótono manda). */
    fun entradas(ctx: Context): List<JSONObject> {
        val arr = leer(ctx)
        val out = ArrayList<JSONObject>(arr.length())
        for (i in 0 until arr.length()) arr.optJSONObject(i)?.let { out.add(it) }
        return out.sortedBy { it.optLong("mono", Long.MAX_VALUE) }
    }

    /**
     * Quita de la cola SOLO los ids que el libro confirma asentados;
     * todo lo demás — incluido lo rechazado, con su razón guardada —
     * se queda esperando. Nada se pierde y nada se descarta solo.
     */
    fun ack(ctx: Context, idsJson: String) {
        val ids = runCatching {
            val a = JSONArray(idsJson)
            (0 until a.length()).mapNotNull { a.optString(it).takeIf { s -> s.isNotEmpty() } }.toSet()
        }.getOrDefault(emptySet())
        if (ids.isEmpty()) return
        val arr = leer(ctx)
        val kept = JSONArray()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i)
            if (o == null || o.optString("id") !in ids) kept.put(arr.opt(i))
        }
        guardar(ctx, kept)
    }

    /** Marca el rechazo de una entrada: se queda, con su razón a la vista. */
    fun rechazar(ctx: Context, id: String, razon: String) {
        val arr = leer(ctx)
        var tocado = false
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            if (o.optString("id") == id) {
                o.put("rechazo", razon)
                o.put("intentos", o.optInt("intentos", 0) + 1)
                tocado = true
            }
        }
        if (tocado) guardar(ctx, arr)
    }

    /**
     * La luciérnaga: hay algo que AMANECIÓ sin caer — nació antes de
     * hoy y sigue en la cola. Lo de hoy no enciende nada: su espera es
     * la normal y vive tras cortinas.
     */
    fun amanecidoSinCaer(ctx: Context, hoy: LocalDate = LocalDate.now()): Boolean =
        entradas(ctx).any { e ->
            runCatching { LocalDate.parse(e.optString("day")) }.getOrNull()?.isBefore(hoy) == true
        }

    /** Un asiento nuevo, con su identificador nacido en el formulario. */
    fun nuevoAsiento(
        id: String, minor: Long, cur: String, concepto: String, esGasto: Boolean,
        categoria: String, libroFijo: Boolean, hoy: LocalDate = LocalDate.now(),
    ): JSONObject = JSONObject()
        .put("id", id)
        .put("via", "asesor")
        .put("minor", minor)
        .put("cur", cur)
        .put("concept", concepto)
        .put("sign", if (esGasto) "out" else "in")
        .put("cat", categoria)
        .put("libro", if (libroFijo) "fixed" else "variable")
        .put("day", hoy.toString())
        .put("at", java.time.Instant.now().toString())
        .put("mono", SystemClock.elapsedRealtime())
        .put("intentos", 0)

    fun nuevoId(): String = UUID.randomUUID().toString()

    /* ---------- la memoria del formulario ---------- */

    /** Lo último asentado: el formulario abre con estos valores y solo
     *  el monto se escribe de nuevo. Lo que cambie será la próxima
     *  memoria. */
    fun recordarForma(ctx: Context, concepto: String, esGasto: Boolean, categoria: String, libroFijo: Boolean, cur: String) {
        ctx.getSharedPreferences(MEM, Context.MODE_PRIVATE).edit()
            .putString("concepto", concepto)
            .putBoolean("gasto", esGasto)
            .putString("categoria", categoria)
            .putBoolean("fijo", libroFijo)
            .putString("cur", cur)
            .commit()
    }

    fun formaRecordada(ctx: Context): JSONObject {
        val p = ctx.getSharedPreferences(MEM, Context.MODE_PRIVATE)
        return JSONObject()
            .put("concepto", p.getString("concepto", "") ?: "")
            .put("gasto", p.getBoolean("gasto", true))
            .put("categoria", p.getString("categoria", "") ?: "")
            .put("fijo", p.getBoolean("fijo", false))
            .put("cur", p.getString("cur", "") ?: "")
    }
}

/**
 * La cola de preguntas del widget (Tiempo 2c, 2026-12-27): la gemela
 * de la cola de asientos, con su propio almacén. Una pregunta escrita
 * o dictada en la tarjeta de preguntar vive aquí hasta que la app la
 * recoge por el puente (peek/ack, el mismo protocolo en dos fases):
 * la app la contesta contra el libro vivo, la escribe en el registro
 * de preguntas y la respuesta vuelve a la torre en la foto. Escribir
 * antes de enseñar, como su hermana: la tarjeta solo se cierra si el
 * guardado dice que sí. Nada se pierde en silencio: lo que la app no
 * puede contestar sin la persona se le entrega en la caja del Asesor
 * al abrir, y la luciérnaga de la torre vigila lo que amaneció aquí.
 */
object AsesorPreguntas {
    private const val PREFS = "faro-asesor-preguntas"
    private const val KEY = "queue"

    private fun leer(ctx: Context): JSONArray {
        val raw = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, "[]") ?: "[]"
        return runCatching { JSONArray(raw) }.getOrDefault(JSONArray())
    }

    private fun guardar(ctx: Context, arr: JSONArray): Boolean {
        val e = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
        if (arr.length() == 0) e.remove(KEY) else e.putString(KEY, arr.toString())
        return e.commit()
    }

    /** Guarda una pregunta. Devuelve true solo cuando quedó volcada.
     *  Un identificador que ya espera no se duplica. */
    fun enqueue(ctx: Context, entry: JSONObject): Boolean {
        val id = entry.optString("id")
        if (id.isEmpty()) return false
        val arr = leer(ctx)
        for (i in 0 until arr.length()) {
            if (arr.optJSONObject(i)?.optString("id") == id) return true
        }
        arr.put(entry)
        return guardar(ctx, arr)
    }

    /** La cola entera como texto, SIN vaciarla (la fase de mirar). */
    fun peek(ctx: Context): String = leer(ctx).toString()

    /** Las preguntas, en orden de nacimiento (el reloj monótono manda). */
    fun entradas(ctx: Context): List<JSONObject> {
        val arr = leer(ctx)
        val out = ArrayList<JSONObject>(arr.length())
        for (i in 0 until arr.length()) arr.optJSONObject(i)?.let { out.add(it) }
        return out.sortedBy { it.optLong("mono", Long.MAX_VALUE) }
    }

    /** Quita SOLO los ids que la app confirma recogidos. */
    fun ack(ctx: Context, idsJson: String) {
        val ids = runCatching {
            val a = JSONArray(idsJson)
            (0 until a.length()).mapNotNull { a.optString(it).takeIf { s -> s.isNotEmpty() } }.toSet()
        }.getOrDefault(emptySet())
        if (ids.isEmpty()) return
        val arr = leer(ctx)
        val kept = JSONArray()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i)
            if (o == null || o.optString("id") !in ids) kept.put(arr.opt(i))
        }
        guardar(ctx, kept)
    }

    /** La luciérnaga, en esta cola: algo nació antes de hoy y sigue
     *  esperando respuesta. */
    fun amanecidoSinCaer(ctx: Context, hoy: LocalDate = LocalDate.now()): Boolean =
        entradas(ctx).any { e ->
            runCatching { LocalDate.parse(e.optString("day")) }.getOrNull()?.isBefore(hoy) == true
        }

    /** Una pregunta nueva, con su identificador nacido en la tarjeta. */
    fun nuevaPregunta(id: String, q: String, hoy: LocalDate = LocalDate.now()): JSONObject = JSONObject()
        .put("id", id)
        .put("via", "pregunta")
        .put("q", q)
        .put("day", hoy.toString())
        .put("at", java.time.Instant.now().toString())
        .put("mono", android.os.SystemClock.elapsedRealtime())
        .put("intentos", 0)

    fun nuevoId(): String = java.util.UUID.randomUUID().toString()
}
