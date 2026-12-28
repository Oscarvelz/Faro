package com.oscarvelz.faro

import androidx.glance.appwidget.updateAll
import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.Calendar
import java.util.Locale

/**
 * Faro's home-screen widgets (1.3.121): "Faro · Mes" for the phone, "Faro · Panel" for the tablet and
 * "Faro · Vencimientos" (the dues on their own, phone-sized). Every widget can override whether it shows amounts:
 * the configure screen (WidgetConfigActivity) stores the choice in WidgetCfg and the renderers copy the snapshot
 * with the effective hide before drawing (see Snap.withHide).
 *
 * Data: the web app hands a privacy-safe snapshot to FaroNative.setWidgetData (src/lib/faro/widget.ts on `source`):
 * amounts are integer minor units already in the view currency; dates are ISO days. It is kept here in the app's own
 * private SharedPreferences ("faro-widget") and nothing else: the widgets never use the network or the account.
 * Until the first snapshot arrives they show "Abre Faro una vez".
 *
 * Drawing: plain RemoteViews (TextView, ImageView, ProgressBar with Faro's own drawables), so everything is crisp at any
 * size and follows the phone's day/night (values-night). Android 12+ gets several layouts mapped to sizes, so the launcher
 * swaps them as the widget is resized; Android 11 picks one from the reported size.
 *
 * Taps open MainActivity with action faro.WIDGET and the target ("desk", "pagos", "fixed", "add-out"…); the page takes it
 * with FaroNative.takeOpen() once it is open and unlocked (components/faro/widget-host.tsx).
 */
object FaroWidgets {
    private const val PREFS = "faro-widget"
    private const val KEY = "snap"
    const val ACTION_OPEN = "faro.WIDGET"
    const val EXTRA_GO = "go"
    const val ACTION_TICK = "com.oscarvelz.faro.WIDGET_TICK"

    /** 1.3.408: el veredicto vuelve — antes un JSON que no pasaba la puerta
     *  (v != 1) se tragaba en silencio y la página registraba el empujón como
     *  enviado. true = la foto quedó guardada (o vaciada a propósito). */
    fun save(ctx: Context, json: String): Boolean {
        val clean = json.trim()
        val ok = clean.isEmpty() || runCatching { JSONObject(clean).optInt("v") == 1 }.getOrDefault(false)
        if (!ok) return false
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, clean).apply()
        refreshAll(ctx)
        // La torre del Asesor es Glance: se redibuja en la misma costura, para
        // que ninguna foto nueva deje un widget viejo en pie.
        runCatching { kotlinx.coroutines.runBlocking { AsesorWidget().updateAll(ctx) } }
        FaroNotify.onSnapshot(ctx)
        return true
    }

    fun load(ctx: Context): Snap? {
        val raw = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, "") ?: ""
        if (raw.isBlank()) return null
        return runCatching { Snap.parse(JSONObject(raw)) }.getOrNull()
    }

    fun refreshAll(ctx: Context) {
        val m = AppWidgetManager.getInstance(ctx)
        val phone = m.getAppWidgetIds(ComponentName(ctx, PhoneWidget::class.java))
        val panel = m.getAppWidgetIds(ComponentName(ctx, PanelWidget::class.java))
        val dues = m.getAppWidgetIds(ComponentName(ctx, DuesWidget::class.java))
        for (id in phone) m.updateAppWidget(id, Render.phone(ctx, m, id))
        for (id in panel) m.updateAppWidget(id, Render.panel(ctx, m, id))
        for (id in dues) m.updateAppWidget(id, Render.duesWidget(ctx, m, id))
        // La torre del Asesor es Glance y no cuelga de ningún proveedor
        // RemoteViews: sin este redibujo su única renovación era una
        // foto nueva, y la cara amanecía congelada en el día anterior
        // (los días que quedan, la hora, la puerta de «Sin dato») hasta
        // que Faro se abría (Oscar, 2026-12-27: que el widget actualice
        // su información de forma automática). El tick de medianoche y
        // el arranque ya pasan por aquí, así que la torre rueda con
        // ellos: se redibuja contra el hoy del sistema, con la foto
        // guardada — la cifra de ayer jamás se pinta como la de hoy,
        // porque la cara juzga la frescura contra el día en curso.
        runCatching { kotlinx.coroutines.runBlocking { AsesorWidget().updateAll(ctx) } }
        val torre = runCatching {
            kotlinx.coroutines.runBlocking {
                androidx.glance.appwidget.GlanceAppWidgetManager(ctx).getGlanceIds(AsesorWidget::class.java)
            }
        }.getOrDefault(emptyList())
        if (phone.isNotEmpty() || panel.isNotEmpty() || dues.isNotEmpty() || torre.isNotEmpty()) scheduleMidnight(ctx)
    }

    /** Redraws one widget instance (the configure screen saves and refreshes just that one). */
    fun refreshOne(ctx: Context, id: Int) {
        val m = AppWidgetManager.getInstance(ctx)
        val v = when (m.getAppWidgetInfo(id)?.provider?.className) {
            PhoneWidget::class.java.name -> Render.phone(ctx, m, id)
            PanelWidget::class.java.name -> Render.panel(ctx, m, id)
            DuesWidget::class.java.name -> Render.duesWidget(ctx, m, id)
            else -> return
        }
        m.updateAppWidget(id, v)
    }

    /** Days left change at midnight: one inexact alarm just after it (no exact-alarm permission needed). */
    fun scheduleMidnight(ctx: Context) {
        val am = ctx.getSystemService(AlarmManager::class.java) ?: return
        val c = Calendar.getInstance().apply {
            add(Calendar.DAY_OF_YEAR, 1); set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 1); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
        }
        val i = Intent(ctx, PhoneWidget::class.java).setAction(ACTION_TICK)
        val pi = PendingIntent.getBroadcast(ctx, 41, i, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        runCatching { am.set(AlarmManager.RTC, c.timeInMillis, pi) }
    }

    fun openIntent(ctx: Context, go: String): PendingIntent {
        val i = Intent(ctx, MainActivity::class.java).setAction(ACTION_OPEN).putExtra(EXTRA_GO, go)
            .setData(Uri.parse("faro-widget://open/$go"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        return PendingIntent.getActivity(ctx, go.hashCode(), i, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

    /** Los + / − del widget (línea de ventanas, 2026-11-12): ya no abren la app — levantan la
     *  tarjeta rápida del shell (QuickAddActivity), donde el apunte se escribe sin abrir Faro. */
    fun quickIntent(ctx: Context, sign: String): PendingIntent {
        val i = Intent(ctx, QuickAddActivity::class.java).putExtra(QuickAdd.EXTRA_SIGN, sign)
            .setData(Uri.parse("faro-widget://quick/$sign"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return PendingIntent.getActivity(ctx, sign.hashCode(), i, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

    /** La cámara de los widgets: desde el 2026-12-27 abre la cámara
     *  PROPIA de Faro (el visor del escáner de recibos, en la app),
     *  por la puerta «camera» de siempre — antes levantaba la cámara
     *  del teléfono (la isla de CapturePhotoActivity), y Oscar lo
     *  retiró: «faro tiene su propia cámara». La isla queda solo para
     *  la puerta de Imágenes de la torre, que es un selector. */
    fun cameraIntent(ctx: Context): PendingIntent = openIntent(ctx, "camera")
}

/**
 * 1.3.150: closes the reboot hole FaroNotify documents — Android wipes every alarm on reboot (and on an app
 * update), so the midnight tick that drives the dues/pace/month-close alerts died until the next snapshot.
 * On BOOT_COMPLETED / MY_PACKAGE_REPLACED: re-arm the midnight alarm and redraw the widgets from the last
 * snapshot. Registered in the manifest (exported: both are protected system broadcasts).
 */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        FaroWidgets.scheduleMidnight(ctx)
        FaroWidgets.refreshAll(ctx)
    }
}

/* ---------- per-widget options ---------- */

/**
 * One option per widget instance, chosen on the configure screen (WidgetConfigActivity): whether THIS widget shows
 * amounts. FOLLOW (the default) defers to the snapshot's own hide; SHOW / HIDE win over it. Kept per appWidgetId in
 * its own prefs; the render entry points apply it by copying the snapshot with the effective hide (Snap.withHide).
 */
object WidgetCfg {
    private const val PREFS = "faro-widget-cfg"
    const val FOLLOW = 0
    const val SHOW = 1
    const val HIDE = 2

    fun mode(ctx: Context, id: Int): Int =
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt("hide_$id", FOLLOW)

    fun setMode(ctx: Context, id: Int, mode: Int) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putInt("hide_$id", mode).apply()
    }

    /** Widget ids get recycled by the launcher: a removed widget must not leave its choice behind for the next one. */
    fun forget(ctx: Context, ids: IntArray) {
        val e = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
        for (id in ids) e.remove("hide_$id")
        e.apply()
    }

    /** The snapshot as one widget instance should see it: the per-widget choice overrides its hide when set. */
    fun apply(ctx: Context, id: Int, s: Snap): Snap = when (mode(ctx, id)) {
        SHOW -> s.withHide(false)
        HIDE -> s.withHide(true)
        else -> s
    }
}

/* ---------- the snapshot ---------- */

class Due(val name: String, val kind: String, val on: String, val amt: Long?, val go: String, val icon: String = "")

/**
 * El icono de un vencimiento. La elección de la persona manda: la foto
 * la trae en el campo icon (la app la guardará donde el vencimiento
 * vive y el usuario la elegirá ahí — esa mitad es de la página). Sin
 * elección, el nombre propone el suyo entre los conocidos; lo que no
 * se conoce lleva la campana, sin inventar.
 */
object DueIcon {
    /** El juego entero, en su orden de hoja: clave, dibujo y nombre corto. */
    val TODOS: List<Triple<String, Int, String>> = listOf(
        Triple("gym", R.drawable.w_ic_gym, "Gimnasio"),
        Triple("tv", R.drawable.w_ic_tv, "Pantalla"),
        Triple("music", R.drawable.w_ic_music, "Música"),
        Triple("bolt", R.drawable.w_ic_bolt, "Luz"),
        Triple("drop", R.drawable.w_ic_drop, "Agua"),
        Triple("wifi", R.drawable.w_ic_wifi, "Internet"),
        Triple("phone", R.drawable.w_ic_phone, "Teléfono"),
        Triple("home", R.drawable.w_ic_home, "Casa"),
        Triple("car", R.drawable.w_ic_car, "Carro"),
        Triple("card", R.drawable.w_ic_card, "Tarjeta"),
        Triple("shield", R.drawable.w_ic_shield, "Seguro"),
        Triple("heart", R.drawable.w_ic_heart, "Corazón"),
        Triple("cart", R.drawable.w_ic_cart, "Mercado"),
        Triple("brief", R.drawable.w_ic_brief, "Trabajo"),
        Triple("book", R.drawable.w_ic_book, "Libro"),
        Triple("food", R.drawable.w_ic_food, "Comida"),
        Triple("fuel", R.drawable.w_ic_fuel, "Gasolina"),
        Triple("health", R.drawable.w_ic_health, "Salud"),
        Triple("bank", R.drawable.w_ic_bank, "Banco"),
        Triple("save", R.drawable.w_ic_save, "Ahorro"),
        Triple("gift", R.drawable.w_ic_gift, "Regalo"),
        Triple("plane", R.drawable.w_ic_plane, "Viaje"),
        Triple("paw", R.drawable.w_ic_paw, "Mascota"),
        Triple("bell", R.drawable.w_ic_bell, "Campana"),
    )

    private val porClave: Map<String, Int> = TODOS.associate { it.first to it.second }

    /** La elección hecha en la hoja del widget, por nombre del vencimiento. */
    fun eleccion(ctx: Context, nombre: String): String =
        ctx.getSharedPreferences("faro-widget", Context.MODE_PRIVATE)
            .getString("dueicon_" + nombre.trim().lowercase(), "") ?: ""

    /** Guarda la elección (clave vacía = volver al automático del nombre). */
    fun elegir(ctx: Context, nombre: String, clave: String) {
        val ed = ctx.getSharedPreferences("faro-widget", Context.MODE_PRIVATE).edit()
        val k = "dueicon_" + nombre.trim().lowercase()
        if (clave.isEmpty()) ed.remove(k) else ed.putString(k, clave)
        ed.commit()
    }

    private val porNombre: List<Pair<List<String>, Int>> = listOf(
        listOf("netflix", "hbo", "disney", "hulu", "prime video", "apple tv", "youtube premium", "crunchyroll") to R.drawable.w_ic_tv,
        listOf("spotify", "apple music", "youtube music", "tidal", "deezer") to R.drawable.w_ic_music,
        listOf("gimnasio", "gym", "crossfit") to R.drawable.w_ic_gym,
        listOf("luz", "eléctric", "electric", "energía", "energia") to R.drawable.w_ic_bolt,
        listOf("agua", "water") to R.drawable.w_ic_drop,
        listOf("internet", "wifi", "fibra") to R.drawable.w_ic_wifi,
        listOf("celular", "teléfono", "telefono", "móvil", "movil", "phone") to R.drawable.w_ic_phone,
        listOf("alquiler", "renta", "hipoteca", "mortgage", "rent") to R.drawable.w_ic_home,
        listOf("carro", "coche", "auto", "vehículo", "vehiculo") to R.drawable.w_ic_car,
        listOf("banco", "bank", "préstamo", "prestamo", "loan", "crédito", "credito") to R.drawable.w_ic_bank,
        listOf("tarjeta", "visa", "mastercard", "amex", "paypal", "card") to R.drawable.w_ic_card,
        listOf("comida", "restaurante", "restaurant", "pizza", "food") to R.drawable.w_ic_food,
        listOf("gasolina", "gas", "combustible", "fuel", "diésel", "diesel") to R.drawable.w_ic_fuel,
        listOf("salud", "farmacia", "médico", "medico", "clínica", "clinica", "dentista", "doctor", "pharmacy") to R.drawable.w_ic_health,
        listOf("ahorro", "ahorros", "savings") to R.drawable.w_ic_save,
        listOf("regalo", "gift", "cumpleaños") to R.drawable.w_ic_gift,
        listOf("viaje", "vuelo", "avión", "avion", "hotel", "travel", "flight") to R.drawable.w_ic_plane,
        listOf("mascota", "perro", "gato", "veterinaria", "pet") to R.drawable.w_ic_paw,
        listOf("seguro", "insurance") to R.drawable.w_ic_shield,
        listOf("iglesia", "diezmo", "church") to R.drawable.w_ic_heart,
        listOf("escuela", "colegio", "universidad", "curso", "school") to R.drawable.w_ic_book,
        listOf("mercado", "súper", "super", "compras", "grocery") to R.drawable.w_ic_cart,
        listOf("trabajo", "oficina", "office") to R.drawable.w_ic_brief,
    )

    fun of(ctx: Context, d: Due): Int {
        // Manda, en orden: el campo de la foto (la elección de la app),
        // la elección de la hoja del widget y el nombre.
        porClave[d.icon.trim().lowercase()]?.let { return it }
        porClave[eleccion(ctx, d.name)]?.let { return it }
        val n = d.name.lowercase()
        for ((claves, res) in porNombre) if (claves.any { n.contains(it) }) return res
        return R.drawable.w_ic_bell
    }
}
class Cat(val name: String, val amt: Long, val prev: Long, val save: Boolean, val go: String)
/** Una casa para los apuntes rápidos (quickadd.ts quickHomes): ids de Estructura + nombre.
 *  1.3.251: con `store` la casa es una pieza del catálogo (una fija de Tiendas o de IA):
 *  c y s van vacíos y el id de la pieza manda — el apunte viajará con ella y la página
 *  lo archivará como la compra que la propia app archivaría. */
class QHome(val c: String, val s: String, val n: String, val store: String = "")
/** El juicio del patrón de ritmo (patron.ts paceReading, calculado por la página; 1.3.248):
 *  estado, veredicto ("" mientras aprende) y las cifras que la notificación nombra. */
class Pace(val status: String, val verdict: String, val spent: Long, val expected: Long, val projected: Long, val income: Long)
class Flow(val label: String, val inn: Long, val out: Long, val key: String = "")
class Pocket(val name: String, val amt: Long, val go: String)

class Snap(
    val at: String, val lang: String, val cur: String, val rateE4: Long, val rateSrc: String, val rateAsOf: String, val month: String, val monthLabel: String,
    val hide: Boolean, val have: Long, val spend: Long, val left: Long, val usedPct: Int?, val pay: Long, val tone: String,
    /** La llave de huella de la app (widget.ts la trae desde el principio; la
     *  carcasa no la leía hasta la torre del Asesor: su modo «con llave» la
     *  necesita para saber si hay llave que pedir). */
    val lock: Boolean = false,
    val saveMonth: Long, val saveGoal: Long, val saveTotal: Long, val pockets: List<Pocket>,
    val owed: Long, val owe: Long, val dues: List<Due>, val cats: List<Cat>, val flow: List<Flow>,
    /** 1.3.148: the user's Avisos switch (Ajustes); snapshots from older web builds don't carry it = on. */
    val notify: Boolean = true,
    /** 1.3.377: los tipos de notificación, ya compuestos con el maestro por
     * la página (notifyKindsOf). Una foto de una página anterior no los trae
     * = siguen al maestro, como hoy; FaroNotify juzga cada aviso contra su
     * tipo solo cuando la foto los trae. */
    val notifyDues: Boolean = true,
    val notifyPace: Boolean = true,
    val notifyClose: Boolean = true,
    /** Apuntes rápidos: las casas que la tarjeta ofrece por signo. Una foto escrita por una
     *  página anterior a las casas no las trae = ninguna; desde 1.3.237 la página renueva la
     *  foto del libro real en CADA apertura (también con el ejemplo en pantalla), así que el
     *  shell ya no distingue «foto vieja»: la tarjeta ofrece lo que la foto trae y ningún
     *  texto pide abrir la app. */
    val qhIn: List<QHome> = emptyList(),
    val qhOut: List<QHome> = emptyList(),
    /** 1.3.246: las FIJAS del widget (las categorías que él preestableció en Faro) por
     *  signo. La página ya las deduplicó contra las casas de hábito y rellenó los huecos;
     *  la tarjeta las pinta primero con su marca de pin. Una foto vieja no las trae = lista
     *  vacía, y la tarjeta muestra entonces su línea de anuncio. */
    val qpIn: List<QHome> = emptyList(),
    val qpOut: List<QHome> = emptyList(),
    /** 1.3.251: las fijas del CATÁLOGO (Tiendas e IA) — solo gasto. La página las
     *  validó contra el catálogo vivo; la tarjeta las pinta tras las fijas de
     *  categoría, con su marca de tienda y su marca de fija. Una foto de una página
     *  anterior no las trae = lista vacía y la tarjeta es la de siempre. */
    val qsOut: List<QHome> = emptyList(),
    /** 1.3.241: las monedas que el libro conoce, en el orden de la tarjeta (la foto las trae
     *  desde 1.3.241). Una foto vieja no las trae = lista vacía, y la tarjeta alterna entre
     *  las dos monedas del sistema por su cuenta. */
    val curs: List<String> = emptyList(),
    /** 1.3.248: el bloque del patrón de ritmo. Una foto de una página anterior no lo
     *  trae = null, y FaroNotify.checkPace conserva su recta como respaldo exacto. */
    val pace: Pace? = null,
    /** Ola 14 (Asesor A3): el GASTO verdadero del mes de la foto (Σ isSpendLine,
     *  calculado por la página en widget.ts). `spend` sigue siendo la suma ancha
     *  (gasto + apartado) que la cara «Gastaré» nombra con su lente; lo que un
     *  aviso afirma como gasto se juzga con `spent`. Una foto de una página
     *  anterior no lo trae: parse cae a `spend` (la conducta de hoy, solo para
     *  esa foto). */
    val spent: Long = spend,
    /** El bloque del widget del Asesor (Tiempo 1): el nombre de la cuenta y la
     *  bandeja del Día, compuestos por la página en widget.ts (asesorName, day).
     *  Una foto de una página anterior no lo trae = null, y la torre pinta su
     *  cara «Sin dato» hasta que una foto nueva la alimenta. */
    val asesor: AsesorSnap? = null,
) {
    val en get() = lang == "en"

    /** Lo apartado del mes en la lente de la foto: spend − spent == savingsFlow. */
    val savedOut: Long get() = spend - spent

    /** A copy with another amounts-hidden flag (the per-widget option; see WidgetCfg). All other fields as-is. */
    fun withHide(h: Boolean): Snap = Snap(
        at = at, lang = lang, cur = cur, rateE4 = rateE4, rateSrc = rateSrc, rateAsOf = rateAsOf, month = month, monthLabel = monthLabel,
        hide = h, have = have, spend = spend, left = left, usedPct = usedPct, pay = pay, tone = tone, lock = lock,
        saveMonth = saveMonth, saveGoal = saveGoal, saveTotal = saveTotal, pockets = pockets,
        owed = owed, owe = owe, dues = dues, cats = cats, flow = flow, notify = notify,
        notifyDues = notifyDues, notifyPace = notifyPace, notifyClose = notifyClose,
        qhIn = qhIn, qhOut = qhOut, qpIn = qpIn, qpOut = qpOut, qsOut = qsOut, curs = curs, pace = pace,
        spent = spent, asesor = asesor,
    )

    companion object {
        private fun arr(o: JSONObject, k: String): List<JSONObject> {
            val a: JSONArray = o.optJSONArray(k) ?: return emptyList()
            return (0 until a.length()).mapNotNull { a.optJSONObject(it) }
        }
        fun parse(o: JSONObject) = Snap(
            at = o.optString("at"), lang = o.optString("lang", "es"), cur = o.optString("cur", "USD"), rateE4 = o.optLong("rateE4"),
            rateSrc = o.optString("rateSrc"), rateAsOf = o.optString("rateAsOf"),
            month = o.optString("month"), monthLabel = o.optString("monthLabel"), hide = o.optBoolean("hide"),
            lock = o.optBoolean("lock"),
            notify = o.optBoolean("notify", true),
            notifyDues = o.optBoolean("notifyDues", o.optBoolean("notify", true)),
            notifyPace = o.optBoolean("notifyPace", o.optBoolean("notify", true)),
            notifyClose = o.optBoolean("notifyClose", o.optBoolean("notify", true)),
            have = o.optLong("have"), spend = o.optLong("spend"), left = o.optLong("left"),
            usedPct = if (o.isNull("usedPct") || !o.has("usedPct")) null else o.optInt("usedPct"),
            pay = o.optLong("pay"), tone = o.optString("tone", "neutral"),
            saveMonth = o.optLong("saveMonth"), saveGoal = o.optLong("saveGoal"), saveTotal = o.optLong("saveTotal"),
            pockets = arr(o, "pockets").map { Pocket(it.optString("name"), it.optLong("amt"), it.optString("go", "vault-save")) },
            owed = o.optLong("owed"), owe = o.optLong("owe"),
            dues = arr(o, "dues").map { Due(it.optString("name"), it.optString("kind"), it.optString("on"), if (it.isNull("amt")) null else it.optLong("amt"), it.optString("go", "pagos"), it.optString("icon", "")) },
            cats = arr(o, "cats").map { Cat(it.optString("name"), it.optLong("amt"), it.optLong("prev"), it.optBoolean("save"), it.optString("go", "desk")) },
            flow = arr(o, "flow").map { Flow(it.optString("label"), it.optLong("inn"), it.optLong("out"), it.optString("key")) },
            qhIn = arr(o, "qhIn").map { QHome(it.optString("c"), it.optString("s"), it.optString("n")) },
            qhOut = arr(o, "qhOut").map { QHome(it.optString("c"), it.optString("s"), it.optString("n")) },
            qpIn = arr(o, "qpIn").map { QHome(it.optString("c"), it.optString("s"), it.optString("n")) },
            qpOut = arr(o, "qpOut").map { QHome(it.optString("c"), it.optString("s"), it.optString("n")) },
            qsOut = arr(o, "qsOut").map { QHome(it.optString("c"), it.optString("s"), it.optString("n"), it.optString("store")) },
            curs = (o.optJSONArray("curs")?.let { a -> (0 until a.length()).mapNotNull { a.optString(it).takeIf { s -> s.isNotEmpty() } } } ?: emptyList()),
            pace = o.optJSONObject("pace")?.let { Pace(it.optString("status"), it.optString("verdict"), it.optLong("spent"), it.optLong("expected"), it.optLong("projected"), it.optLong("income")) },
            spent = if (o.has("spent")) o.optLong("spent") else o.optLong("spend"),
            asesor = if (!o.has("day") && !o.has("asesorName") && !o.has("respuesta")) null else {
                val dayO = o.optJSONObject("day")
                val dueO = dayO?.optJSONObject("due")
                val topO = dayO?.optJSONObject("yTop")
                val respO = o.optJSONObject("respuesta")
                AsesorSnap(
                    name = strN(o, "asesorName"),
                    dueName = strN(dueO, "name"),
                    dueOn = strN(dueO, "on"),
                    dueRel = strN(dueO, "rel"),
                    dueAmt = dueO?.let { if (it.isNull("amt")) null else it.optLong("amt") },
                    topName = strN(topO, "name"),
                    topAmt = topO?.let { if (it.isNull("amt")) null else it.optLong("amt") },
                    respQ = strN(respO, "q"),
                    respVerdict = strN(respO, "verdict"),
                    respNote = strV(respO, "note"),
                    respAt = strV(respO, "at"),
                )
            },
        )

        /** org.json devuelve la CADENA «null» por un null de JSON
         *  (optString no lo distingue de un texto): el nombre del
         *  Asesor sin poner llegaba a la torre como el texto «null»
         *  (Oscar, 2026-12-27, con su libro vacío). Toda cadena del
         *  bloque del Asesor pasa por aquí: ausente, JSON null, la
         *  cadena «null» o blanca es «sin dato», nunca un texto. */
        private fun strN(o: JSONObject?, k: String): String? {
            if (o == null || !o.has(k) || o.isNull(k)) return null
            val s = o.optString(k)
            return s.ifBlank { null }?.takeIf { it != "null" }
        }

        /** La gemela con cadena vacía de caída (la nota y la hora de
         *  la respuesta): el «null» de org.json tampoco es un texto. */
        private fun strV(o: JSONObject?, k: String): String {
            if (o == null || !o.has(k) || o.isNull(k)) return ""
            val s = o.optString(k)
            return if (s == "null") "" else s
        }
    }
}

/** Lo que la torre del Asesor lee de la foto: el nombre de la cuenta y la
 *  bandeja del Día ya compuesta por la página (widget.ts). */
class AsesorSnap(
    val name: String?,
    val dueName: String?, val dueOn: String?, val dueRel: String?, val dueAmt: Long?,
    val topName: String?, val topAmt: Long?,
    /** La respuesta del Asesor (Tiempo 2b): el último intercambio de hoy
     *  del registro, compuesto por la página. Vacía en fotos viejas. */
    val respQ: String? = null, val respVerdict: String? = null,
    val respNote: String = "", val respAt: String = "",
)

/* ---------- words and numbers ---------- */

object Fmt {
    private val two = DecimalFormat("#,##0.00", DecimalFormatSymbols(Locale.US))
    const val DOTS = "• • • •"

    /** Faro's own format: "$1,234.56" / "C$1,234.56", the sign before the symbol. */
    fun money(minor: Long, cur: String): String {
        val sign = if (minor < 0) "-" else ""
        val v = Math.abs(minor) / 100.0
        return sign + (if (cur == "NIO") "C$" else "$") + two.format(v)
    }

    fun rate(e4: Long): String = if (e4 <= 0) "—" else "C$" + DecimalFormat("0.0000", DecimalFormatSymbols(Locale.US)).format(e4 / 10000.0)

    fun dayIndex(iso: String): Long? {
        if (iso.length < 10) return null
        return runCatching {
            val c = Calendar.getInstance(); c.clear()
            c.set(iso.substring(0, 4).toInt(), iso.substring(5, 7).toInt() - 1, iso.substring(8, 10).toInt(), 12, 0)
            c.timeInMillis / 86_400_000L
        }.getOrNull()
    }

    fun today(): Long { val c = Calendar.getInstance(); c.set(Calendar.HOUR_OF_DAY, 12); c.set(Calendar.MINUTE, 0); return c.timeInMillis / 86_400_000L }

    fun daysLeft(iso: String): Int? = dayIndex(iso)?.let { (it - today()).toInt() }

    fun daysWord(d: Int, en: Boolean): String = when {
        d < 0 -> if (en) "${-d} d ago" else "hace ${-d} d"
        d == 0 -> if (en) "today" else "hoy"
        d == 1 -> if (en) "tomorrow" else "mañana"
        else -> if (en) "in $d d" else "en $d d"
    }

    fun shortDay(iso: String, en: Boolean): String {
        if (iso.length < 10) return ""
        val m = iso.substring(5, 7).toIntOrNull() ?: return ""
        val es = arrayOf("ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic")
        val e = arrayOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
        val d = iso.substring(8, 10).toInt()
        return if (en) "${e[m - 1]} $d" else "$d ${es[m - 1]}"
    }

    fun clock(iso: String, en: Boolean): String {
        return runCatching {
            val t = java.time.OffsetDateTime.parse(iso).atZoneSameInstant(java.time.ZoneId.systemDefault())
            val today = java.time.LocalDate.now()
            val hm = String.format(Locale.US, "%02d:%02d", t.hour, t.minute)
            if (t.toLocalDate() == today) (if (en) "Updated $hm" else "Actualizado $hm")
            else (if (en) "Updated ${shortDay(t.toLocalDate().toString(), true)}, $hm" else "Actualizado ${shortDay(t.toLocalDate().toString(), false)}, $hm")
        }.getOrDefault("")
    }
}

/* ---------- drawing ---------- */

object Render {
    private val PHONE_S = SizeF(180f, 40f)
    private val PHONE_M = SizeF(250f, 140f)
    private val PHONE_L = SizeF(250f, 200f)
    private val PHONE_XL = SizeF(250f, 280f)
    private val PANEL_M = SizeF(440f, 260f)
    private val PANEL_L = SizeF(700f, 330f)
    private val PANEL_XL = SizeF(1000f, 520f)

    fun phone(ctx: Context, m: AppWidgetManager, id: Int): RemoteViews {
        val s = FaroWidgets.load(ctx)?.let { WidgetCfg.apply(ctx, id, it) } ?: return empty(ctx)
        if (Build.VERSION.SDK_INT >= 31) {
            return RemoteViews(mapOf(
                PHONE_S to phoneS(ctx, s), PHONE_M to phoneM(ctx, s, R.layout.w_phone_m),
                PHONE_L to phoneM(ctx, s, R.layout.w_phone_l), PHONE_XL to phoneM(ctx, s, R.layout.w_phone_xl),
            ))
        }
        val (_, h) = size(ctx, m.getAppWidgetOptions(id))
        return when {
            h < 100 -> phoneS(ctx, s)
            h < 170 -> phoneM(ctx, s, R.layout.w_phone_m)
            h < 255 -> phoneM(ctx, s, R.layout.w_phone_l)
            else -> phoneM(ctx, s, R.layout.w_phone_xl)
        }
    }

    fun panel(ctx: Context, m: AppWidgetManager, id: Int): RemoteViews {
        val s = FaroWidgets.load(ctx)?.let { WidgetCfg.apply(ctx, id, it) } ?: return empty(ctx)
        if (Build.VERSION.SDK_INT >= 31) {
            return RemoteViews(mapOf(
                PANEL_M to panelV(ctx, s, R.layout.w_panel_m), PANEL_L to panelV(ctx, s, R.layout.w_panel_l),
                PANEL_XL to panelV(ctx, s, R.layout.w_panel_xl),
            ))
        }
        val (w, h) = size(ctx, m.getAppWidgetOptions(id))
        return panelV(ctx, s, if (w >= 1000 && h >= 520) R.layout.w_panel_xl else if (w >= 700) R.layout.w_panel_l else R.layout.w_panel_m)
    }

    // La geometría del acabado premium: cabecera 24 + la línea y su aire
    // 16 + filas de 30 + el aire de la placa 23. Cada talla declara la suya.
    private val DUES_1 = SizeF(250f, 92f)
    private val DUES_2 = SizeF(250f, 122f)
    private val DUES_3 = SizeF(250f, 152f)
    private val DUES_4 = SizeF(250f, 182f)

    /** "Faro · Vencimientos": the dues alone. One layout (w_dues); how many rows show follows the widget's height. */
    fun duesWidget(ctx: Context, m: AppWidgetManager, id: Int): RemoteViews {
        val s = FaroWidgets.load(ctx)?.let { WidgetCfg.apply(ctx, id, it) } ?: return empty(ctx)
        if (Build.VERSION.SDK_INT >= 31) {
            return RemoteViews(mapOf(
                DUES_1 to duesV(ctx, s, 1), DUES_2 to duesV(ctx, s, 2),
                DUES_3 to duesV(ctx, s, 3), DUES_4 to duesV(ctx, s, 4),
            ))
        }
        val (_, h) = size(ctx, m.getAppWidgetOptions(id))
        return duesV(ctx, s, if (h < 122) 1 else if (h < 152) 2 else if (h < 182) 3 else 4)
    }

    internal fun duesV(ctx: Context, s: Snap, rows: Int): RemoteViews {
        val v = RemoteViews(ctx.packageName, R.layout.w_dues)
        val list = s.dues.mapNotNull { d -> Fmt.daysLeft(d.on)?.let { d to it } }.filter { it.second <= 31 }.sortedBy { it.second }
        v.setTextViewText(R.id.w_dues_title, L(s, "Vencimientos", "Due dates"))
        v.setTextViewText(R.id.w_stamp, Fmt.clock(s.at, s.en))
        // Sin suma en la cabecera: el día del primer vencimiento ya va en
        // su fila; arriba duplicaba y en rojo (orden de Oscar, 2026-12-25).
        v.setViewVisibility(R.id.w_dues_sum, View.GONE)
        v.setOnClickPendingIntent(R.id.w_dues_head, FaroWidgets.openIntent(ctx, "desk"))
        v.setOnClickPendingIntent(R.id.w_root, FaroWidgets.openIntent(ctx, "desk"))
        dues(ctx, v, s, rows, 31, long = true, premium = true)
        // This widget's own empty line (dues() words it for a section of a bigger widget).
        if (list.isEmpty()) v.setTextViewText(R.id.w_dues_none, L(s, "Sin vencimientos próximos", "No upcoming dues"))
        return v
    }

    /** Width and height in dp for the current orientation (Android 11 path). */
    private fun size(ctx: Context, o: Bundle): Pair<Int, Int> {
        val land = ctx.resources.configuration.orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE
        val w = o.getInt(if (land) AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH else AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val h = o.getInt(if (land) AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT else AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT)
        return w to h
    }

    fun empty(ctx: Context): RemoteViews {
        val v = RemoteViews(ctx.packageName, R.layout.w_empty)
        v.setOnClickPendingIntent(R.id.w_root, FaroWidgets.openIntent(ctx, "desk"))
        return v
    }

    private fun money(s: Snap, minor: Long) = if (s.hide) Fmt.DOTS else Fmt.money(minor, s.cur)
    private fun pct(n: Long, d: Long): Int = if (d <= 0) 0 else Math.max(0, Math.min(1000, Math.round(n * 1000.0 / d).toInt()))
    private fun L(s: Snap, es: String, en: String) = if (s.en) en else es

    /** The month: Queda, the bar, Tengo · Gastaré · Usado (+ Pagos on the panel). */
    private fun hero(ctx: Context, v: RemoteViews, s: Snap) {
        v.setTextViewText(R.id.w_month, s.monthLabel)
        v.setTextViewText(R.id.w_left, money(s, s.left))
        v.setTextColor(R.id.w_left, ctx.getColor(if (s.left < 0 && !s.hide) R.color.w_orange else R.color.w_ink))
        v.setTextViewText(R.id.w_left_lab, L(s, "queda", "left"))
        // Hidden amounts: the big number gives way to one quiet line (dots alone looked like a glitch).
        v.setViewVisibility(R.id.w_left, if (s.hide) View.GONE else View.VISIBLE)
        v.setViewVisibility(R.id.w_left_lab, if (s.hide) View.GONE else View.VISIBLE)
        v.setViewVisibility(R.id.w_left_hid, if (s.hide) View.VISIBLE else View.GONE)
        v.setTextViewText(R.id.w_left_hid, L(s, "Montos ocultos · toca para abrir", "Amounts hidden · tap to open"))
        v.setTextViewText(R.id.w_have_lab, L(s, "Tengo", "Have"))
        v.setTextViewText(R.id.w_spend_lab, L(s, "Gastaré", "Spending"))
        v.setTextViewText(R.id.w_have, money(s, s.have))
        v.setTextViewText(R.id.w_spend, if (s.hide) Fmt.DOTS else "−" + Fmt.money(s.spend, s.cur))
        v.setTextViewText(R.id.w_used, if (s.hide || s.usedPct == null) "" else "${s.usedPct}%")
        // Ola 14 (Asesor A4): la barra se llena con la MISMA cifra que su texto
        // (usedPct = spentPct, el gasto verdadero) — antes se llenaba con la
        // suma ancha y la cara se contradecía: texto 41%, barra 91%.
        val used = if (s.have <= 0) (if (s.spent > 0) 1000 else 0) else pct(s.spent, s.have)
        v.setProgressBar(R.id.w_bar, 1000, used, false)
        v.setContentDescription(R.id.w_hero_box, L(s, "Queda ", "Left ") + money(s, s.left))
        v.setOnClickPendingIntent(R.id.w_hero_box, FaroWidgets.openIntent(ctx, "desk"))
        v.setOnClickPendingIntent(R.id.w_add_in, FaroWidgets.quickIntent(ctx, "in"))
        v.setOnClickPendingIntent(R.id.w_add_out, FaroWidgets.quickIntent(ctx, "out"))
        // 1.3.408: el tercer botón — la cámara — y la hora de la foto también en
        // el teléfono (el sello vivía solo en el Panel; sin él no había manera
        // de saber si la foto era de ahora o de ayer). En los tamaños sin
        // cabecera (el S) el sello no cabe: verdad de tamaño, como su − solo.
        v.setOnClickPendingIntent(R.id.w_add_cam, FaroWidgets.cameraIntent(ctx))
        v.setTextViewText(R.id.w_stamp, Fmt.clock(s.at, s.en))
        v.setOnClickPendingIntent(R.id.w_lamp, FaroWidgets.openIntent(ctx, "desk"))
    }

    /** The most urgent due (the phone's "Próximo pago"). 1.3.408: lo vencido
     *  manda — antes el filtro `>= 0` escondía todo pago vencido y la celda
     *  leía «Nada en 31 días» con la Central mostrando vencidos. El menor
     *  número de días gana: el vencido más viejo primero, luego el que viene. */
    private fun nextDue(s: Snap): Pair<Due, Int>? =
        s.dues.mapNotNull { d -> Fmt.daysLeft(d.on)?.let { d to it } }.minByOrNull { it.second }

    private fun pay(ctx: Context, v: RemoteViews, s: Snap, withAmount: Boolean) {
        v.setTextViewText(R.id.w_pay_k, L(s, "Próximo pago", "Next payment"))
        val n = nextDue(s)
        if (n == null) {
            v.setTextViewText(R.id.w_pay_name, L(s, "Nada en 31 días", "Nothing in 31 days"))
            v.setTextViewText(R.id.w_pay_days, "")
            if (withAmount) v.setTextViewText(R.id.w_pay_amt, "")
        } else {
            val (d, days) = n
            v.setTextViewText(R.id.w_pay_name, d.name)
            v.setTextViewText(R.id.w_pay_days, Fmt.daysWord(days, s.en))
            v.setTextColor(R.id.w_pay_days, ctx.getColor(if (days < 0) R.color.w_bad else if (days <= 3) R.color.w_amber else R.color.w_muted))
            if (withAmount) v.setTextViewText(R.id.w_pay_amt, d.amt?.let { money(s, it) } ?: "")
        }
        v.setOnClickPendingIntent(R.id.w_c_pay, FaroWidgets.openIntent(ctx, n?.first?.go ?: "pagos"))
    }

    private fun scale(ctx: Context, v: RemoteViews, s: Snap) {
        v.setTextViewText(R.id.w_scale_k, L(s, "Me deben · Debo", "Owed to me · I owe"))
        val total = s.owed + s.owe
        v.setViewVisibility(R.id.w_scale, if (total > 0) View.VISIBLE else View.GONE)
        v.setViewVisibility(R.id.w_scale_zero, if (total > 0) View.GONE else View.VISIBLE)
        if (total > 0) v.setProgressBar(R.id.w_scale, 1000, pct(s.owed, total), false)
        v.setTextViewText(R.id.w_owed, money(s, s.owed))
        v.setTextViewText(R.id.w_owe, money(s, s.owe))
        v.setOnClickPendingIntent(R.id.w_c_debt, FaroWidgets.openIntent(ctx, if (s.owe >= s.owed) "vault-owe" else "vault-owed"))
    }

    private fun savings(ctx: Context, v: RemoteViews, s: Snap, panel: Boolean) {
        val p = pct(s.saveMonth, s.saveGoal)
        v.setProgressBar(R.id.w_ring, 1000, if (s.saveGoal > 0) p else 0, false)
        val shown = if (s.saveGoal > 0) Math.round(s.saveMonth * 100.0 / s.saveGoal).toInt() else null
        v.setTextViewText(R.id.w_save_pct, if (shown == null || s.hide) "" else "$shown%")
        if (panel) {
            v.setTextViewText(R.id.w_save_k, L(s, "Ahorros", "Savings"))
            v.setTextViewText(R.id.w_save_total, money(s, s.saveTotal))
            v.setTextViewText(R.id.w_save_amt, when {
                s.hide -> L(s, "Este mes ", "This month ") + Fmt.DOTS
                s.saveGoal > 0 -> L(s, "Este mes ${Fmt.money(s.saveMonth, s.cur)} de ${Fmt.money(s.saveGoal, s.cur)}", "This month ${Fmt.money(s.saveMonth, s.cur)} of ${Fmt.money(s.saveGoal, s.cur)}")
                else -> L(s, "Este mes ${Fmt.money(s.saveMonth, s.cur)}", "This month ${Fmt.money(s.saveMonth, s.cur)}")
            })
        } else {
            v.setTextViewText(R.id.w_save_k, L(s, "Ahorro", "Saved"))
            v.setTextViewText(R.id.w_save_amt, money(s, s.saveMonth))
        }
        v.setOnClickPendingIntent(R.id.w_c_save, FaroWidgets.openIntent(ctx, "vault-save"))
    }

    private val DUE_ROWS = intArrayOf(R.id.w_d0, R.id.w_d1, R.id.w_d2, R.id.w_d3, R.id.w_d4, R.id.w_d5)
    private val DUE_DOT = intArrayOf(R.id.w_d0_dot, R.id.w_d1_dot, R.id.w_d2_dot, R.id.w_d3_dot, R.id.w_d4_dot, R.id.w_d5_dot)
    private val DUE_ICON = intArrayOf(R.id.w_d0_icon, R.id.w_d1_icon, R.id.w_d2_icon, R.id.w_d3_icon, R.id.w_d4_icon, R.id.w_d5_icon)
    private val DUE_NAME = intArrayOf(R.id.w_d0_name, R.id.w_d1_name, R.id.w_d2_name, R.id.w_d3_name, R.id.w_d4_name, R.id.w_d5_name)
    private val DUE_DAYS = intArrayOf(R.id.w_d0_days, R.id.w_d1_days, R.id.w_d2_days, R.id.w_d3_days, R.id.w_d4_days, R.id.w_d5_days)
    private val DUE_AMT = intArrayOf(R.id.w_d0_amt, R.id.w_d1_amt, R.id.w_d2_amt, R.id.w_d3_amt, R.id.w_d4_amt, R.id.w_d5_amt)
    private val POCKETS = arrayOf(intArrayOf(R.id.w_p0, R.id.w_p0_name, R.id.w_p0_amt), intArrayOf(R.id.w_p1, R.id.w_p1_name, R.id.w_p1_amt), intArrayOf(R.id.w_p2, R.id.w_p2_name, R.id.w_p2_amt))

    /** Overdue first (red dot), then by date: amber within 3 days, muted later. `horizon` in days. */
    private fun dues(ctx: Context, v: RemoteViews, s: Snap, rows: Int, horizon: Int, long: Boolean, premium: Boolean = false): Long {
        val list = s.dues.mapNotNull { d -> Fmt.daysLeft(d.on)?.let { d to it } }.filter { it.second <= horizon }.sortedBy { it.second }
        var total = 0L
        for (i in 0 until 6) {
            val row = list.getOrNull(i)
            if (i >= rows || row == null) { v.setViewVisibility(DUE_ROWS[i], View.GONE); continue }
            val (d, days) = row
            if (days >= 0) total += d.amt ?: 0
            v.setViewVisibility(DUE_ROWS[i], View.VISIBLE)
            // El acabado premium cambia el punto por la tableta con el icono
            // del vencimiento; las demás superficies guardan su punto.
            if (premium) {
                v.setImageViewResource(DUE_ICON[i], DueIcon.of(ctx, d))
                // El icono mismo es la puerta de su hoja: tocarlo abre el
                // selector en el widget; el resto de la fila sigue yendo
                // al vencimiento en la app.
                val hoja = Intent(ctx, IconoActivity::class.java)
                    .setData(Uri.parse("faro-widget://icono/$i"))
                    .putExtra(IconoActivity.EXTRA_NOMBRE, d.name)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                v.setOnClickPendingIntent(DUE_ICON[i],
                    PendingIntent.getActivity(ctx, 700 + i, hoja,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
            }
            else v.setImageViewResource(DUE_DOT[i], if (days < 0) R.drawable.w_dot_bad else if (days <= 3) R.drawable.w_dot_amber else R.drawable.w_dot_muted)
            v.setTextViewText(DUE_NAME[i], d.name)
            v.setTextViewText(DUE_DAYS[i], if (long && days > 3) Fmt.shortDay(d.on, s.en) + " · " + Fmt.daysWord(days, s.en) else Fmt.daysWord(days, s.en))
            // El rojo vive en las filas: la cabecera ya no lo duplica,
            // así que cada día lleva su color de urgencia sin competir
            // con nada de arriba (orden de Oscar, 2026-12-25).
            v.setTextColor(DUE_DAYS[i], ctx.getColor(if (days < 0) R.color.w_bad else if (days <= 3) R.color.w_amber else R.color.w_muted))
            v.setTextViewText(DUE_AMT[i], d.amt?.let { money(s, it) } ?: "")
            v.setOnClickPendingIntent(DUE_ROWS[i], FaroWidgets.openIntent(ctx, d.go))
        }
        for (d in list.drop(rows)) if (d.second >= 0) total += d.first.amt ?: 0
        val none = list.isEmpty()
        v.setViewVisibility(R.id.w_dues_none, if (none) View.VISIBLE else View.GONE)
        if (none) v.setTextViewText(R.id.w_dues_none, if (horizon <= 14) L(s, "Nada vence en 14 días.", "Nothing due in 14 days.") else L(s, "Nada vence pronto.", "Nothing due soon."))
        return total
    }

    internal fun phoneS(ctx: Context, s: Snap): RemoteViews {
        val v = RemoteViews(ctx.packageName, R.layout.w_phone_s)
        v.setTextViewText(R.id.w_month, L(s, "Queda · ", "Left · ") + s.monthLabel)
        v.setTextViewText(R.id.w_left, money(s, s.left))
        v.setTextColor(R.id.w_left, ctx.getColor(if (s.left < 0 && !s.hide) R.color.w_orange else R.color.w_ink))
        v.setOnClickPendingIntent(R.id.w_hero_box, FaroWidgets.openIntent(ctx, "desk"))
        v.setOnClickPendingIntent(R.id.w_add_out, FaroWidgets.quickIntent(ctx, "out"))
        pay(ctx, v, s, withAmount = false)
        return v
    }

    internal fun phoneM(ctx: Context, s: Snap, layout: Int): RemoteViews {
        val v = RemoteViews(ctx.packageName, layout)
        hero(ctx, v, s)
        // Every size from M up carries the cells row (next payment · the scale · savings): at Oscar's word
        // (2026-11-07) the medium widget showed only the hero and looked poor next to the tablet dashboard.
        // M is the compact take (cells under the hero), L spreads them with a flexible spacer, XL adds the dues.
        pay(ctx, v, s, withAmount = true)
        scale(ctx, v, s)
        savings(ctx, v, s, panel = false)
        if (layout == R.layout.w_phone_xl) dues(ctx, v, s, 3, 31, long = true)
        return v
    }

    private val FLOW = arrayOf(
        intArrayOf(R.id.w_f0, R.id.w_f0_in, R.id.w_f0_out, R.id.w_f0_lab), intArrayOf(R.id.w_f1, R.id.w_f1_in, R.id.w_f1_out, R.id.w_f1_lab),
        intArrayOf(R.id.w_f2, R.id.w_f2_in, R.id.w_f2_out, R.id.w_f2_lab), intArrayOf(R.id.w_f3, R.id.w_f3_in, R.id.w_f3_out, R.id.w_f3_lab),
        intArrayOf(R.id.w_f4, R.id.w_f4_in, R.id.w_f4_out, R.id.w_f4_lab), intArrayOf(R.id.w_f5, R.id.w_f5_in, R.id.w_f5_out, R.id.w_f5_lab),
    )
    private val CATS = arrayOf(
        intArrayOf(R.id.w_k0, R.id.w_k0_name, R.id.w_k0_amt, R.id.w_k0_bar, R.id.w_k0_sav), intArrayOf(R.id.w_k1, R.id.w_k1_name, R.id.w_k1_amt, R.id.w_k1_bar, R.id.w_k1_sav),
        intArrayOf(R.id.w_k2, R.id.w_k2_name, R.id.w_k2_amt, R.id.w_k2_bar, R.id.w_k2_sav), intArrayOf(R.id.w_k3, R.id.w_k3_name, R.id.w_k3_amt, R.id.w_k3_bar, R.id.w_k3_sav),
        intArrayOf(R.id.w_k4, R.id.w_k4_name, R.id.w_k4_amt, R.id.w_k4_bar, R.id.w_k4_sav),
    )

    private fun flowChart(ctx: Context, v: RemoteViews, s: Snap) {
        v.setTextViewText(R.id.w_six_k, L(s, "Seis meses", "Six months"))
        v.setTextViewText(R.id.w_leg_in, L(s, "Tengo", "Have"))
        v.setTextViewText(R.id.w_leg_out, L(s, "Gastaré", "Spending"))
        val peak = s.flow.maxOfOrNull { Math.max(it.inn, it.out) } ?: 0L
        for (i in 0 until 6) {
            val f = s.flow.getOrNull(i)
            val ids = FLOW[i]
            v.setProgressBar(ids[1], 1000, if (f == null) 0 else pct(f.inn, peak), false)
            v.setProgressBar(ids[2], 1000, if (f == null) 0 else pct(f.out, peak), false)
            v.setTextViewText(ids[3], f?.label ?: "")
            v.setTextColor(ids[3], ctx.getColor(if (i == 5) R.color.w_ink else R.color.w_muted))
            v.setOnClickPendingIntent(ids[0], FaroWidgets.openIntent(ctx, "stats"))
        }
    }

    internal fun panelV(ctx: Context, s: Snap, layout: Int): RemoteViews {
        val v = RemoteViews(ctx.packageName, layout)
        hero(ctx, v, s)
        v.setTextViewText(R.id.w_rate_k, L(s, "Tasa", "Rate"))
        v.setTextViewText(R.id.w_rate, Fmt.rate(s.rateE4))
        v.setOnClickPendingIntent(R.id.w_rate_box, FaroWidgets.openIntent(ctx, "tools"))
        if (layout != R.layout.w_panel_m) {
            // US$100 in córdobas: 10 000 cents × rateE4 / 10 000 = rateE4 córdoba cents.
            v.setTextViewText(R.id.w_rate_ex, if (s.rateE4 > 0) "US$100 = " + Fmt.money(s.rateE4, "NIO") else "")
            val src = listOf(s.rateSrc.trim(), if (s.rateAsOf.length >= 10) Fmt.shortDay(s.rateAsOf, s.en) else "").filter { it.isNotEmpty() }.joinToString(" · ")
            v.setTextViewText(R.id.w_rate_sub, src)
        }
        v.setTextViewText(R.id.w_pay_lab, L(s, "Pagos", "Payments"))
        v.setTextViewText(R.id.w_pay, money(s, s.pay))
        // Faro's debt signal: the month's credit payments as a share of income (green / yellow / red by its own caps).
        val share = if (s.have > 0) Math.round(s.pay * 100.0 / s.have).toInt() else null
        v.setTextViewText(R.id.w_pay_pct, if (share == null || s.hide) "" else L(s, "$share% del ingreso", "$share% of income"))
        v.setTextColor(R.id.w_pay_pct, ctx.getColor(when (s.tone) { "warn" -> R.color.w_amber; "bad" -> R.color.w_bad; else -> R.color.w_muted }))
        v.setOnClickPendingIntent(R.id.w_pay_box, FaroWidgets.openIntent(ctx, "pagos"))
        // Six months: both bars share one scale (the biggest month), so heights compare across months.
        if (layout != R.layout.w_panel_m) flowChart(ctx, v, s)
        if (layout != R.layout.w_panel_m) {
            val xl = layout == R.layout.w_panel_xl
            v.setTextViewText(R.id.w_cats_k, if (xl) L(s, "Gastos por categoría", "Spending by category") else L(s, "Categorías", "Categories"))
            v.setTextViewText(R.id.w_cats_vs, L(s, "gris: mes pasado", "grey: last month"))
            for (i in 0 until 3) {
                val p = if (i < (if (xl) 3 else 2)) s.pockets.getOrNull(i) else null
                val ids = POCKETS[i]
                if (p == null) { v.setViewVisibility(ids[0], View.GONE); continue }
                v.setViewVisibility(ids[0], View.VISIBLE)
                v.setTextViewText(ids[1], p.name)
                v.setTextViewText(ids[2], money(s, p.amt))
                v.setOnClickPendingIntent(ids[0], FaroWidgets.openIntent(ctx, p.go))
            }
            val top = s.cats.maxOfOrNull { Math.max(it.amt, it.prev) } ?: 0L
            for (i in 0 until 5) {
                val c = if (i < (if (xl) 5 else 4)) s.cats.getOrNull(i) else null
                val ids = CATS[i]
                if (c == null) { v.setViewVisibility(ids[0], View.GONE); continue }
                v.setViewVisibility(ids[0], View.VISIBLE)
                v.setTextViewText(ids[1], c.name)
                v.setTextViewText(ids[2], money(s, c.amt))
                v.setViewVisibility(ids[3], if (c.save) View.GONE else View.VISIBLE)
                v.setViewVisibility(ids[4], if (c.save) View.VISIBLE else View.GONE)
                val bar = if (c.save) ids[4] else ids[3]
                v.setProgressBar(bar, 1000, pct(c.amt, top), false)
                v.setInt(bar, "setSecondaryProgress", pct(c.prev, top))
                v.setOnClickPendingIntent(ids[0], FaroWidgets.openIntent(ctx, c.go))
            }
            v.setViewVisibility(R.id.w_cats_none, if (s.cats.isEmpty()) View.VISIBLE else View.GONE)
            if (s.cats.isEmpty()) v.setTextViewText(R.id.w_cats_none, L(s, "Sin gastos este mes.", "No spending this month."))
        }
        v.setTextViewText(R.id.w_due_k, L(s, "Vence en 14 días", "Due in 14 days"))
        val total = dues(ctx, v, s, when (layout) { R.layout.w_panel_m -> 3; R.layout.w_panel_l -> 4; else -> 6 }, 14, long = layout == R.layout.w_panel_xl)
        v.setTextViewText(R.id.w_due_total, if (total > 0) money(s, total) else "")
        scale(ctx, v, s)
        v.setTextViewText(R.id.w_net, if (s.hide) "" else L(s, "Neto ", "Net ") + Fmt.money(s.owed - s.owe, s.cur))
        v.setViewVisibility(R.id.w_net, if (layout == R.layout.w_panel_m) View.GONE else View.VISIBLE)
        // The smallest panel keeps month, six months, dues and the scale; savings start at the larger sizes.
        if (layout != R.layout.w_panel_m) savings(ctx, v, s, panel = true)
        return v
    }
}

/* ---------- the three providers ---------- */

open class FaroWidgetBase : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, m: AppWidgetManager, ids: IntArray) {
        FaroWidgets.refreshAll(ctx)
    }

    override fun onDeleted(ctx: Context, ids: IntArray) {
        WidgetCfg.forget(ctx, ids)
    }

    override fun onAppWidgetOptionsChanged(ctx: Context, m: AppWidgetManager, id: Int, options: Bundle) {
        FaroWidgets.refreshAll(ctx)
    }

    override fun onReceive(ctx: Context, intent: Intent) {
        when (intent.action) {
            FaroWidgets.ACTION_TICK -> { FaroWidgets.refreshAll(ctx); FaroNotify.onTick(ctx) }
            Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_TIME_CHANGED, Intent.ACTION_LOCALE_CHANGED -> FaroWidgets.refreshAll(ctx)
            else -> super.onReceive(ctx, intent)
        }
    }
}

/** "Faro · Mes": the phone widget (4×1 to 4×4). */
class PhoneWidget : FaroWidgetBase()

/** "Faro · Panel": the tablet dashboard (6×4 and up). */
class PanelWidget : FaroWidgetBase()

/** "Faro · Vencimientos": the dues on their own (4×2 by default, resizable). */
class DuesWidget : FaroWidgetBase()
