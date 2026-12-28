package com.oscarvelz.faro

import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.ColorFilter
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalContext
import androidx.glance.LocalSize
import androidx.glance.action.ActionParameters
import androidx.glance.action.clickable
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxHeight
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.semantics.semantics
import androidx.glance.semantics.testTag
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import java.time.LocalDate
import java.time.YearMonth
import java.time.ZoneId

/**
 * El widget del Asesor (Tiempo 1): la torre en Glance sobre la foto de
 * siempre (FaroWidgets.load). Convive con los widgets RemoteViews de hoy;
 * no los toca.
 *
 * La cara la decide el modo del ojo, que es del widget y de nadie más
 * (AsesorMode, guardado por instancia): el widget NACE en «Mostrar cifra»
 * y la llave de la app ni lo cierra ni lo abre — son dos decisiones. El
 * `hide` de la foto es la entrada de los widgets viejos y aquí no manda.
 *
 * Caras: con dato (la cifra es `left`, la Queda única de Central), cifra
 * oculta (el ritmo queda visible: no es dinero), con llave (no enseña
 * nada del libro; el toque abre la app, que pide su llave y luego cae en
 * el Asesor — la disciplina de ruta de siempre), sin dato (foto vieja o
 * de otro día: jamás la cifra de ayer como si fuera la de hoy) y sin foto
 * (nunca se abrió Faro en este aparato).
 *
 * Puertas de Tiempo 1: todo cae en el Asesor (go «asesor», con el campo
 * enfocado al llegar); la fila del vencimiento cae en su propio destino;
 * Cámara e Imágenes entran por la isla de la cámara, como en la tarjeta.
 */
object AsesorMode {
    const val SHOW = 0
    const val HIDE = 1
    const val LOCK = 2
    private const val PREFS = "faro-widget"
    fun get(ctx: Context, appWidgetId: Int): Int =
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt("amode_$appWidgetId", SHOW)
    fun set(ctx: Context, appWidgetId: Int, mode: Int) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putInt("amode_$appWidgetId", mode).apply()
    }
}

/** La cara ya resuelta: la composición solo pinta. */
data class AsesorFace(
    val kind: Int,
    val en: Boolean,
    val name: String,
    val mode: Int,
    val figure: String,
    val pace: String?,
    val dueText: String?,
    val dueAmt: String?,
    val dueGo: String,
    val topText: String?,
    val topAmt: String?,
    val daysText: String,
    val appWidgetId: Int,
    val hourText: String = "",
    /** La luciérnaga: algo amaneció sin caer en la cola del Asesor. */
    val luciernaga: Boolean = false,
    /** La respuesta del Asesor (Tiempo 2b), cuando la cara es RESPUESTA. */
    val respQ: String = "",
    val respVerdict: String = "",
    val respNote: String = "",
    val respAt: String = "",
) {
    companion object {
        const val DATA = 0
        const val SIN_DATO = 1
        const val SIN_FOTO = 2
        const val CON_LLAVE = 3
        const val RESPUESTA = 4

        fun of(ctx: Context, snap: Snap?, mode: Int, appWidgetId: Int): AsesorFace {
            val vista = ctx.getSharedPreferences("faro-widget", Context.MODE_PRIVATE)
                .getString("aresp_vista", "") ?: ""
            val f = de(snap, mode, appWidgetId, LocalDate.now(), vista)
            // La luciérnaga vigila las dos colas: un asiento sin caer
            // (2a) o una pregunta sin contestar (2c) que amanecieron.
            return if (f.kind == DATA && (AsesorCola.amanecidoSinCaer(ctx) || AsesorPreguntas.amanecidoSinCaer(ctx))) f.copy(luciernaga = true) else f
        }

        /** La cara contra un hoy dado: la medianoche se prueba aquí, con
         *  el mismo snap y dos hoy distintos, sin pedirle al reloj de la
         *  lupa lo que el reloj del sistema no le promete. */
        fun de(snap: Snap?, mode: Int, appWidgetId: Int, today: LocalDate, respVista: String = ""): AsesorFace {
            if (snap == null) {
                return AsesorFace(SIN_FOTO, false, "Asesor de Faro", mode, "", null, null, null, "asesor", null, null, "", appWidgetId)
            }
            val en = snap.en
            // El encabezado del widget dice el nombre dado: «Asesor de
            // Faro» (orden de Oscar, 2026-12-27), traducido como la casa
            // ya lo traduce («Faro Advisor» en inglés). Ni el nombre
            // puesto en la app ni un null entran en la cabecera.
            val name = if (en) "Faro Advisor" else "Asesor de Faro"
            if (mode == AsesorMode.LOCK && snap.lock) {
                return AsesorFace(CON_LLAVE, en, name, mode, "", null, null, null, "asesor", null, null, "", appWidgetId)
            }
            // Foto fresca: su mes es el mes en curso y nació hoy. Otra cosa
            // es la cifra de otro día y la cara honesta es «Sin dato».
            val fresh = runCatching {
                snap.month == YearMonth.from(today).toString() &&
                    LocalDate.ofInstant(java.time.Instant.parse(snap.at), ZoneId.systemDefault()) == today
            }.getOrDefault(snap.month == YearMonth.from(today).toString())
            if (!fresh || snap.asesor == null) {
                return AsesorFace(SIN_DATO, en, name, mode, "", null, null, null, "asesor", null, null, "", appWidgetId)
            }
            val hidden = mode == AsesorMode.HIDE
            val paceWord = when (snap.pace?.verdict) {
                "under" -> if (en) "doing well" else "vas bien"
                "on" -> if (en) "on pace" else "vas en tu ritmo"
                "over" -> if (en) "over pace" else "vas por encima"
                else -> null
            }
            val ym = YearMonth.parse(snap.month)
            val daysLeft = ym.atEndOfMonth().dayOfMonth - today.dayOfMonth
            val daysText = when {
                daysLeft <= 0 -> if (en) "The month closes today" else "Hoy cierra el mes"
                daysLeft == 1 -> if (en) "1 day to the month's close" else "A 1 día de cerrar el mes"
                else -> if (en) "$daysLeft days to the month's close" else "A $daysLeft días de cerrar el mes"
            }
            val a = snap.asesor
            // La frase del vencimiento llega compuesta en la foto
            // (widget.ts): la bandeja del Día se compone en la página
            // y la carcasa solo la pinta — componer la fecha aquí
            // acusó en el censo de la cáscara (modos-ola14, 1.3.1086).
            val dueText = if (a?.dueName != null && a.dueRel != null) {
                if (en) "${a.dueName} ${a.dueRel}, already set aside from your QUEDA"
                else "${a.dueName} ${a.dueRel}, ya apartados de tu QUEDA"
            } else null
            val topText = if (a?.topName != null) {
                if (en) "Yesterday: the biggest was ${a.topName}" else "Ayer: lo mayor fue ${a.topName}"
            } else null
            // La hora de la foto, en la forma de la casa: «7:42 a. m.».
            val hourText = runCatching {
                val z = java.time.Instant.parse(snap.at).atZone(ZoneId.systemDefault())
                val h12 = (z.hour + 11) % 12 + 1
                val mm = z.minute.toString().padStart(2, '0')
                if (en) "$h12:$mm ${if (z.hour < 12) "AM" else "PM"}"
                else "$h12:$mm ${if (z.hour < 12) "a. m." else "p. m."}"
            }.getOrDefault("")
            val base = AsesorFace(
                kind = DATA, en = en, name = name, mode = mode,
                figure = if (hidden) "• • • •" else Fmt.money(snap.left, snap.cur),
                hourText = hourText,
                pace = paceWord?.let { if (en) "Pace: $it" else "Ritmo: $it" },
                dueText = dueText,
                dueAmt = a?.dueAmt?.let { Fmt.money(it, snap.cur) },
                dueGo = snap.dues.firstOrNull()?.go ?: "pagos",
                topText = topText,
                topAmt = a?.topAmt?.let { Fmt.money(it, snap.cur) },
                daysText = daysText,
                appWidgetId = appWidgetId,
            )
            // La respuesta (2b): la última de hoy manda sobre el vistazo
            // hasta que la persona la cierra; con la cifra oculta no se
            // enseña, porque una respuesta nombra dinero.
            if (mode == AsesorMode.SHOW && a?.respVerdict != null && a.respAt.isNotEmpty() && a.respAt > respVista) {
                return base.copy(
                    kind = RESPUESTA,
                    respQ = a.respQ ?: "",
                    respVerdict = a.respVerdict,
                    respNote = a.respNote,
                    respAt = a.respAt,
                )
            }
            return base
        }

    }
}

// Los cortes se declaran en dp ÚTIL, no en dp de celda: la plataforma
// casa el mapa de tamaños contra el tamaño útil, que es el de la celda
// menos el acolchado de la vista anfitrión (8 dp por lado, 16 en cada
// dimensión). Una celda de 340×292 ofrece 324×276 útil: un corte
// declarado a 340×292 jamás casa y el sistema cae siempre al corte
// corto (medido en las corridas del emulador 51722582474 a 51740039358).
// Los altos son los de la maqueta v46 medida en su DOM: la torre 4×2
// mide 342×234 y la del día 342×421; aquí van menos el acolchado.
// La barra 4×1 mide 342×58 y la cifra 2×2, 160×110, en la misma medida.
private val BARRA = DpSize(326.dp, 42.dp)
private val CIFRA = DpSize(144.dp, 94.dp)
private val TORRE_CORTA = DpSize(326.dp, 218.dp)
private val TORRE_DIA = DpSize(326.dp, 405.dp)

class AsesorWidget : GlanceAppWidget() {
    override val sizeMode: SizeMode = SizeMode.Responsive(setOf(BARRA, CIFRA, TORRE_CORTA, TORRE_DIA))

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val appWidgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
        val face = AsesorFace.of(context, FaroWidgets.load(context), AsesorMode.get(context, appWidgetId), appWidgetId)
        provideContent { Cara(face) }
    }
}

/** La anatomía la manda el tamaño útil: la barra por su alto, la cifra
 *  por su ancho, y la torre en sus dos formas por el suyo. */
@Composable
fun Cara(face: AsesorFace) {
    val size = LocalSize.current
    val dark = (LocalContext.current.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) != Configuration.UI_MODE_NIGHT_NO
    val p = paleta(dark)
    // La cara se elige por ENCAJE, no por orden de llegada (Oscar,
    // 2026-12-27, sobre su foto al colocar el widget: la torre salía
    // recortada en una celda ancha y corta — la etiqueta asomaba y la
    // cifra quedaba bajo el borde de la celda): la torre solo se
    // compone cuando su corte corto cabe entero, la cifra cuando el
    // suyo cabe, y todo lo demás es la barra, que es la cara de una
    // fila y cabe en cualquier celda de esa altura.
    when {
        size.height >= 218.dp && size.width > 200.dp -> Torre(face)
        size.height >= 120.dp && size.width <= 200.dp -> Cifra(face, p)
        else -> Barra(face, p)
    }
}

/** El ojo, el mismo en las tres anatomías: abre la hoja de los tres modos. */
@Composable
private fun Ojo(face: AsesorFace, p: Paleta, caja: Dp, glifo: Dp) {
    val ctx = LocalContext.current
    val ojo = when (face.mode) {
        AsesorMode.HIDE -> R.drawable.ic_w_eye_off
        AsesorMode.LOCK -> R.drawable.ic_w_lock
        else -> R.drawable.ic_w_eye
    }
    Box(
        modifier = GlanceModifier.size(caja)
            .clickable(actionStartActivity(
                Intent(ctx, AsesorModeActivity::class.java)
                    .setData(Uri.parse("faro-widget://mode/${face.appWidgetId}"))
                    .putExtra(AsesorModeActivity.EXTRA_WIDGET, face.appWidgetId)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            )),
        contentAlignment = Alignment.Center,
    ) {
        Image(
            provider = ImageProvider(ojo),
            contentDescription = if (face.en) "Amounts" else "Montos",
            modifier = GlanceModifier.size(glifo),
            colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
        )
    }
}

@Composable
private fun Compas(p: Paleta) {
    Image(
        provider = ImageProvider(if (p.dark) R.drawable.ic_w_compass else R.drawable.ic_w_compass_claro),
        contentDescription = null,
        modifier = GlanceModifier.size(32.dp).padding(2.dp),
    )
}

/**
 * La barra 4×1: una sola fila. El compás, la etiqueta con su cifra y el
 * ojo; el toque cae en el Asesor. Con llave enseña el candado y su
 * nombre corto; sin dato, su palabra en el sitio de la cifra.
 */
@Composable
private fun Barra(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    Row(
        modifier = GlanceModifier.fillMaxSize().background(ImageProvider(p.cardBg))
            .padding(horizontal = 12.dp, vertical = 8.dp)
            .clickable(actionStartActivity(openGo(ctx, "asesor"))),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Compas(p)
        Spacer(GlanceModifier.width(10.dp))
        when (face.kind) {
            AsesorFace.CON_LLAVE -> {
                Image(
                    provider = ImageProvider(R.drawable.ic_w_lock),
                    contentDescription = null,
                    modifier = GlanceModifier.size(16.dp),
                    colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
                )
                Spacer(GlanceModifier.width(7.dp))
                Text(
                    text = if (face.en) "Faro is locked" else "Faro está con llave",
                    style = TextStyle(color = ColorProvider(p.ink), fontSize = 13.sp, fontWeight = FontWeight.Bold),
                    modifier = GlanceModifier.defaultWeight().semantics { testTag = "w-llave" },
                )
            }
            AsesorFace.SIN_FOTO -> {
                Text(
                    text = if (face.en) "Open Faro once" else "Abre Faro una vez",
                    style = TextStyle(color = ColorProvider(p.ink), fontSize = 13.sp, fontWeight = FontWeight.Bold),
                    modifier = GlanceModifier.defaultWeight(),
                )
            }
            else -> {
                Column(modifier = GlanceModifier.defaultWeight()) {
                    Text(
                        text = if (face.en) "YOU CAN SPEND TODAY" else "HOY PUEDES GASTAR",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 10.sp, fontWeight = FontWeight.Medium),
                    )
                    if (face.kind == AsesorFace.SIN_DATO) {
                        Text(
                            text = if (face.en) "No data" else "Sin dato",
                            style = TextStyle(color = ColorProvider(p.muted), fontSize = 15.sp, fontWeight = FontWeight.Bold),
                            modifier = GlanceModifier.semantics { testTag = "w-sindato" },
                        )
                    } else {
                        Text(
                            text = face.figure,
                            style = TextStyle(color = ColorProvider(p.ink), fontSize = 19.sp, fontWeight = FontWeight.Bold),
                            modifier = GlanceModifier.semantics { testTag = "w-figura" },
                        )
                    }
                }
            }
        }
        if (face.kind != AsesorFace.CON_LLAVE && face.kind != AsesorFace.SIN_FOTO) {
            Ojo(face, p, 40.dp, 22.dp)
        }
    }
}

/**
 * La cifra 2×2: el rincón. El compás y el ojo arriba, la etiqueta y la
 * cifra debajo; el toque cae en el Asesor.
 */
@Composable
private fun Cifra(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    Column(
        modifier = GlanceModifier.fillMaxSize().background(ImageProvider(p.cardBg))
            .padding(horizontal = 14.dp, vertical = 12.dp)
            .clickable(actionStartActivity(openGo(ctx, "asesor"))),
    ) {
        Row(modifier = GlanceModifier.fillMaxWidth()) {
            Compas(p)
            Spacer(GlanceModifier.defaultWeight())
            if (face.kind != AsesorFace.CON_LLAVE && face.kind != AsesorFace.SIN_FOTO) {
                Ojo(face, p, 32.dp, 22.dp)
            }
        }
        Spacer(GlanceModifier.height(8.dp))
        when (face.kind) {
            AsesorFace.CON_LLAVE -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Image(
                        provider = ImageProvider(R.drawable.ic_w_lock),
                        contentDescription = null,
                        modifier = GlanceModifier.size(16.dp),
                        colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
                    )
                    Spacer(GlanceModifier.width(6.dp))
                    Text(
                        text = if (face.en) "Locked" else "Con llave",
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 13.sp, fontWeight = FontWeight.Bold),
                        modifier = GlanceModifier.semantics { testTag = "w-llave" },
                    )
                }
            }
            AsesorFace.SIN_FOTO -> {
                Text(
                    text = if (face.en) "Open Faro" else "Abre Faro",
                    style = TextStyle(color = ColorProvider(p.ink), fontSize = 14.sp, fontWeight = FontWeight.Bold),
                )
            }
            else -> {
                Text(
                    text = if (face.en) "YOU CAN SPEND TODAY" else "PUEDES GASTAR HOY",
                    style = TextStyle(color = ColorProvider(p.muted), fontSize = 10.5.sp, fontWeight = FontWeight.Medium),
                )
                Spacer(GlanceModifier.height(1.dp))
                if (face.kind == AsesorFace.SIN_DATO) {
                    Text(
                        text = if (face.en) "No data" else "Sin dato",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 17.sp, fontWeight = FontWeight.Bold),
                        modifier = GlanceModifier.semantics { testTag = "w-sindato" },
                    )
                } else {
                    Text(
                        text = face.figure,
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 26.sp, fontWeight = FontWeight.Bold),
                        modifier = GlanceModifier.semantics { testTag = "w-figura" },
                    )
                }
            }
        }
    }
}

class AsesorWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = AsesorWidget()
}

/* ---------- la pintura ---------- */

private class Paleta(
    val dark: Boolean, val card: Color, val plate: Color, val line: Color, val line2: Color,
    val ink: Color, val ink2: Color, val muted: Color, val amber: Color,
    val askFill: Color, val askBorder: Color, val bolt: Color, val rose: Color,
    // Las esquinas viven en dibujos de forma: el cornerRadius de Glance
    // no redondeó nada en el emulador (medido en la corrida 51747981848,
    // la carta y la píldora salieron cuadradas); la casa redondea con
    // formas, como su widget de vencimientos en la misma foto.
    val cardBg: Int, val plateBg: Int, val frameBg: Int,
    val askInBg: Int, val askOutBg: Int, val pillInBg: Int, val pillOutBg: Int,
)

// Los tonos son los de la maqueta v46, medidos en su CSS: grises neutros
// sobre el carbón cálido; el ámbar solo en acentos.
private fun paleta(dark: Boolean): Paleta = if (dark) Paleta(
    dark = true,
    card = Color(0xFF1B1A19), plate = Color(0xFF262422), line = Color(0xFF33302C), line2 = Color(0xFF3F3D3B),
    ink = Color(0xFFF5F5F7), ink2 = Color(0xFFC7C7CC), muted = Color(0xFF9A9AA0), amber = Color(0xFFE8A33D),
    askFill = Color(0xFF29241C), askBorder = Color(0xFF835829),
    bolt = Color(0xFFE0A35C), rose = Color(0xFFD98A76),
    cardBg = R.drawable.bg_card_d, plateBg = R.drawable.bg_plate_d, frameBg = R.drawable.bg_frame_d,
    askInBg = R.drawable.bg_askin_d, askOutBg = R.drawable.bg_askout_d,
    pillInBg = R.drawable.bg_pillin_d, pillOutBg = R.drawable.bg_pillout_d,
) else Paleta(
    dark = false,
    card = Color(0xFFF5F3F0), plate = Color(0xFFECE9E4), line = Color(0xFFE0DCD6), line2 = Color(0xFFD2CEC9),
    ink = Color(0xFF1C1C1E), ink2 = Color(0xFF3A3A3C), muted = Color(0xFF6D6D72), amber = Color(0xFFA86E14),
    askFill = Color(0xFFF2ECE3), askBorder = Color(0xFFD2B78D),
    bolt = Color(0xFFB97A2E), rose = Color(0xFFBC6A52),
    cardBg = R.drawable.bg_card_l, plateBg = R.drawable.bg_plate_l, frameBg = R.drawable.bg_frame_l,
    askInBg = R.drawable.bg_askin_l, askOutBg = R.drawable.bg_askout_l,
    pillInBg = R.drawable.bg_pillin_l, pillOutBg = R.drawable.bg_pillout_l,
)

private fun openGo(ctx: Context, go: String): Intent =
    Intent(ctx, MainActivity::class.java)
        .setAction(FaroWidgets.ACTION_OPEN)
        // La data distingue la intención: Glance envuelve cada acción en un
        // PendingIntent y dos intenciones que solo difieren en extras se
        // confunden en una (filterEquals no mira los extras).
        .setData(Uri.parse("faro-widget://go/$go"))
        .putExtra(FaroWidgets.EXTRA_GO, go)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

private fun islaIntent(ctx: Context, cual: String): Intent =
    Intent(ctx, CapturePhotoActivity::class.java)
        .setData(Uri.parse("faro-widget://$cual"))
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

/** La puerta de preguntar (Tiempo 2c, 2026-12-27): la tarjeta de
 *  preguntar del shell — escribir o dictar sin abrir la app. El
 *  micrófono es su propia zona de toque: levanta la misma tarjeta con
 *  el dictado armado. */
private fun preguntarIntent(ctx: Context, appWidgetId: Int, dictar: Boolean): Intent =
    Intent(ctx, PreguntarActivity::class.java)
        .setData(Uri.parse("faro-widget://preguntar/$appWidgetId/${if (dictar) "voz" else "texto"}"))
        .putExtra(PreguntarActivity.EXTRA_WIDGET, appWidgetId)
        .putExtra(PreguntarActivity.EXTRA_DICTAR, dictar)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

@Composable
private fun Cabecera(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    // La cabecera en su propia columna: Glance corta toda columna a 10
    // hijos directos al pasar a RemoteViews; la torre se compone de
    // bloques anidados para que ningún bloque pase de diez.
    Column {
        Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            // El compás sin tableta, como en la maqueta: el círculo en
            // tinta quieta y la aguja en ámbar, horneados en el dibujo.
            Image(
                provider = ImageProvider(if (p.dark) R.drawable.ic_w_compass else R.drawable.ic_w_compass_claro),
                contentDescription = null,
                modifier = GlanceModifier.size(32.dp).padding(2.dp),
            )
            Spacer(GlanceModifier.width(9.dp))
            Text(
                text = face.name,
                style = TextStyle(color = ColorProvider(p.ink), fontSize = 19.sp, fontWeight = FontWeight.Bold),
                modifier = GlanceModifier.defaultWeight().semantics { testTag = "w-nombre" },
            )
            if (face.kind != AsesorFace.SIN_FOTO && face.kind != AsesorFace.CON_LLAVE) {
                val ojo = when (face.mode) {
                    AsesorMode.HIDE -> R.drawable.ic_w_eye_off
                    AsesorMode.LOCK -> R.drawable.ic_w_lock
                    else -> R.drawable.ic_w_eye
                }
                // La caja del ojo mide 23 de ancho: su glifo de 22 queda
                // centrado a 11.5 del borde, el eje de la luciérnaga de
                // la maqueta (el ojo de la maqueta se sale 8.5 del
                // contenido; aquí el centro cae en el mismo sitio).
                Box(
                    modifier = GlanceModifier.width(23.dp).height(40.dp)
                        .clickable(actionStartActivity(
                            Intent(ctx, AsesorModeActivity::class.java)
                                .setData(Uri.parse("faro-widget://mode/${face.appWidgetId}"))
                                .putExtra(AsesorModeActivity.EXTRA_WIDGET, face.appWidgetId)
                                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        )),
                    contentAlignment = Alignment.Center,
                ) {
                    Image(
                        provider = ImageProvider(ojo),
                        contentDescription = if (face.en) "Amounts" else "Montos",
                        modifier = GlanceModifier.size(22.dp),
                        colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
                    )
                }
            }
        }
        Spacer(GlanceModifier.height(9.dp))
        Box(modifier = GlanceModifier.fillMaxWidth().height(1.dp).background(p.line)) {}
    }
}

@Composable
fun Torre(face: AsesorFace) {
    val ctx = LocalContext.current
    val dark = (ctx.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) != Configuration.UI_MODE_NIGHT_NO
    val p = paleta(dark)
    val size = LocalSize.current
    val conDia = size.height >= 300.dp
    Column(
        modifier = GlanceModifier.fillMaxSize().background(ImageProvider(p.cardBg))
            .padding(horizontal = 16.dp, vertical = 14.dp),
    ) {
        Cabecera(face, p)
        when (face.kind) {
            AsesorFace.SIN_FOTO -> {
                Column {
                    Spacer(GlanceModifier.height(10.dp))
                    Text(
                        text = if (face.en) "Open Faro once" else "Abre Faro una vez",
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 17.sp, fontWeight = FontWeight.Bold),
                    )
                    Spacer(GlanceModifier.height(4.dp))
                    Text(
                        text = if (face.en) "Your Advisor is drawn from your book." else "Tu Asesor se dibuja desde tu libro.",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 12.5.sp),
                    )
                }
            }
            AsesorFace.CON_LLAVE -> {
                // La cara con llave de la maqueta: sin ojo, sin puertas;
                // el candado centrado y la carta entera abre la app.
                Column(
                    modifier = GlanceModifier.fillMaxWidth()
                        .clickable(actionStartActivity(openGo(ctx, "asesor"))),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Spacer(GlanceModifier.height(20.dp))
                    Image(
                        provider = ImageProvider(R.drawable.ic_w_lock),
                        contentDescription = null,
                        modifier = GlanceModifier.size(30.dp),
                        colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
                    )
                    Spacer(GlanceModifier.height(9.dp))
                    Text(
                        text = if (face.en) "Faro is locked" else "Faro está con llave",
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 15.5.sp, fontWeight = FontWeight.Bold),
                        modifier = GlanceModifier.semantics { testTag = "w-llave" },
                    )
                    Spacer(GlanceModifier.height(3.dp))
                    Text(
                        text = if (face.en) "Tap to open it with your key" else "Toca para abrirlo con tu llave",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 12.5.sp),
                    )
                    Spacer(GlanceModifier.height(10.dp))
                }
            }
            AsesorFace.SIN_DATO -> {
                QuedaRow(face, p, conCifra = false)
                Spacer(GlanceModifier.height(12.dp))
                AskPill(face, p)
            }
            AsesorFace.RESPUESTA -> {
                RespuestaCara(face, p, corta = !conDia)
                if (conDia) {
                    Spacer(GlanceModifier.height(10.dp))
                    PuertasDia(face, p)
                    ResumenDia(face, p)
                }
            }
            else -> {
                QuedaRow(face, p, conCifra = true)
                Spacer(GlanceModifier.height(12.dp))
                AskPill(face, p)
                if (conDia) {
                    Spacer(GlanceModifier.height(10.dp))
                    PuertasDia(face, p)
                    ResumenDia(face, p)
                }
            }
        }
    }
}

/** El cierre de la respuesta (2b): la persona la vio y la torre vuelve
 *  al vistazo. Se guarda la marca de la respuesta cerrada — la que la
 *  foto trae en ese momento —, no un interruptor: la próxima respuesta,
 *  más nueva, se enseña sola. */
class RespuestaFuera : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        val at = FaroWidgets.load(context)?.asesor?.respAt ?: ""
        if (at.isNotEmpty()) {
            context.getSharedPreferences("faro-widget", Context.MODE_PRIVATE)
                .edit().putString("aresp_vista", at).commit()
        }
        AsesorWidget().updateAll(context)
    }
}

/** La cara de la respuesta (2b, la escena de la maqueta v30): el eco de
 *  la pregunta con su cierre, el veredicto y la cuenta entera, y la caja
 *  de preguntar debajo. Tocar la respuesta abre el Asesor en la app.
 *  La cuenta va también en la torre corta: corrección de Oscar del
 *  2026-12-26 sobre la cura anterior, que la había retirado de la corta
 *  — su corrección era que una línea cortaba la caja, no que el texto
 *  de la respuesta estuviera mal; sin la cuenta, la corta quedaba con
 *  una cola muerta bajo la caja. Y en la torre alta la cara lleva debajo
 *  el resto de la torre (las puertas del día y su resumen), como la cara
 *  normal: nada de espacio muerto.
 *  En la corta, con la cuenta de vuelta, la cara pasa de la celda por
 *  unos pocos dp y la plataforma recorta la caja de preguntar por abajo
 *  (foto del emulador, corrida de la cura): la forma de hacerla caber,
 *  orden de Oscar del 2026-12-26, es apretar los aires de la cara corta
 *  — nunca quitar texto ni tocar la caja —; la alta guarda sus aires. */
@Composable
private fun RespuestaCara(face: AsesorFace, p: Paleta, corta: Boolean) {
    val ctx = LocalContext.current
    Column {
        Spacer(GlanceModifier.height(if (corta) 6.dp else 10.dp))
        Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text(
                text = face.respQ,
                style = TextStyle(color = ColorProvider(p.ink2), fontSize = 13.5.sp),
                modifier = GlanceModifier.defaultWeight(),
            )
            // La caja de la equis mide 23 de ancho, como la del ojo de la
            // cabecera: su centro cae a 11.5 del borde, en el mismo eje
            // que el ojo (orden de Oscar del 2026-12-26, con su rectángulo
            // dibujado sobre la foto: la equis iba 1.5 dp a la izquierda).
            Box(
                modifier = GlanceModifier.width(23.dp).height(26.dp)
                    .clickable(actionRunCallback<RespuestaFuera>()),
                contentAlignment = Alignment.Center,
            ) {
                Image(
                    provider = ImageProvider(R.drawable.ic_w_x),
                    contentDescription = if (face.en) "Dismiss" else "Cerrar",
                    modifier = GlanceModifier.size(15.dp),
                    colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
                )
            }
        }
        Column(
            modifier = GlanceModifier.fillMaxWidth()
                .clickable(actionStartActivity(openGo(ctx, "asesor"))),
        ) {
            Spacer(GlanceModifier.height(if (corta) 5.dp else 8.dp))
            Text(
                text = face.respVerdict,
                style = TextStyle(color = ColorProvider(p.ink), fontSize = 19.sp, fontWeight = FontWeight.Bold),
                modifier = GlanceModifier.semantics { testTag = "w-respuesta" },
            )
            if (face.respNote.isNotEmpty()) {
                Spacer(GlanceModifier.height(if (corta) 3.dp else 4.dp))
                Text(
                    text = face.respNote,
                    style = TextStyle(color = ColorProvider(p.ink2), fontSize = 12.5.sp),
                )
            }
        }
        Spacer(GlanceModifier.height(if (corta) 8.dp else 12.dp))
        AskPill(face, p)
    }
}

/**
 * El bloque de la Queda, como en la maqueta: a la izquierda la etiqueta,
 * la cifra con su ritmo, el porqué y los días al pie; a la derecha la
 * caja de Asentar, angosta y de la altura entera del bloque. Sin cifra,
 * la palabra «Sin dato» ocupa el sitio de la cifra y el pie no va.
 */
@Composable
private fun QuedaRow(face: AsesorFace, p: Paleta, conCifra: Boolean) {
    val ctx = LocalContext.current
    Spacer(GlanceModifier.height(10.dp))
    Row(modifier = GlanceModifier.fillMaxWidth()) {
        Column(modifier = GlanceModifier.defaultWeight()) {
            Text(
                text = if (face.en) "YOU CAN SPEND TODAY" else "PUEDES GASTAR HOY",
                style = TextStyle(color = ColorProvider(p.muted), fontSize = 11.sp, fontWeight = FontWeight.Medium),
            )
            Spacer(GlanceModifier.height(1.dp))
            if (conCifra) {
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(
                        text = face.figure,
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 30.sp, fontWeight = FontWeight.Bold),
                        modifier = GlanceModifier.semantics { testTag = "w-figura" },
                    )
                    if (face.pace != null) {
                        Spacer(GlanceModifier.width(9.dp))
                        Text(
                            text = face.pace,
                            style = TextStyle(color = ColorProvider(p.amber), fontSize = 12.sp, fontWeight = FontWeight.Bold),
                            modifier = GlanceModifier.padding(bottom = 4.dp).semantics { testTag = "w-ritmo" },
                        )
                    }
                }
            } else {
                Text(
                    text = if (face.en) "No data" else "Sin dato",
                    style = TextStyle(color = ColorProvider(p.muted), fontSize = 22.sp, fontWeight = FontWeight.Bold),
                    modifier = GlanceModifier.semantics { testTag = "w-sindato" },
                )
            }
            Spacer(GlanceModifier.height(2.dp))
            Text(
                text = if (conCifra) {
                    if (face.en) "Your payments are already set aside through the close" else "Ya apartados tus pagos hasta el cierre"
                } else {
                    if (face.en) "Your book updates when you open Faro" else "Tu libro se actualiza al abrir Faro"
                },
                style = TextStyle(color = ColorProvider(p.ink2), fontSize = 12.5.sp),
            )
            if (conCifra) {
                Spacer(GlanceModifier.height(7.dp))
                Text(
                    text = face.daysText,
                    style = TextStyle(color = ColorProvider(p.muted), fontSize = 11.5.sp),
                )
            }
        }
        Spacer(GlanceModifier.width(12.dp))
        // El borde, como marco: la caja exterior pinta la línea y la
        // interior, 1 dp menor, el fondo. Su alto es el del bloque,
        // escrito: con alto entero la fila se bebe la carta entera y
        // las puertas desaparecen (medido en la corrida 51744070810).
        // La puerta abre el formulario del shell (Tiempo 2a), no la app.
        Box(
            modifier = GlanceModifier.width(54.dp).height(if (conCifra) 91.dp else 60.dp),
        ) {
            Column(
                modifier = GlanceModifier.fillMaxSize()
                    .background(ImageProvider(p.frameBg))
                    .padding(1.dp)
                    .clickable(actionStartActivity(
                        Intent(ctx, AsentarActivity::class.java)
                            .setData(Uri.parse("faro-widget://asentar/${face.appWidgetId}"))
                            .putExtra(AsentarActivity.EXTRA_WIDGET, face.appWidgetId)
                            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    )),
            ) {
                Column(
                    modifier = GlanceModifier.fillMaxSize().background(ImageProvider(p.plateBg)),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Image(
                        provider = ImageProvider(R.drawable.ic_w_plus),
                        contentDescription = null,
                        modifier = GlanceModifier.size(16.dp),
                        colorFilter = ColorFilter.tint(ColorProvider(p.ink2)),
                    )
                    Spacer(GlanceModifier.height(2.dp))
                    Text(
                        text = if (face.en) "Add" else "Asentar",
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 10.5.sp, fontWeight = FontWeight.Bold),
                    )
                }
            }
            if (face.luciernaga) {
                // La luciérnaga: el punto de 7 con su halo, centrado a
                // 10.5 del rincón de la puerta, como en la maqueta. Su
                // toque abre la nota; el resto de la puerta, el formulario.
                // Va sentada con aire (una fila que la empuja al rincón),
                // porque el align de caja no vive en esta Glance.
                Column(modifier = GlanceModifier.fillMaxSize()) {
                    Row(modifier = GlanceModifier.fillMaxWidth()) {
                        Spacer(GlanceModifier.defaultWeight())
                        Box(
                            modifier = GlanceModifier.size(26.dp)
                                .clickable(actionStartActivity(
                                    Intent(ctx, PendientesActivity::class.java)
                                        .setData(Uri.parse("faro-widget://pendientes/${face.appWidgetId}"))
                                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                ))
                                .semantics { testTag = "w-luciernaga" },
                            contentAlignment = Alignment.TopEnd,
                        ) {
                            Box(
                                modifier = GlanceModifier.size(21.dp)
                                    .background(ImageProvider(R.drawable.bg_fly)),
                            ) {}
                        }
                    }
                }
            }
        }
    }
}

/**
 * La barra de pregunta: una píldora entera, con su micrófono dentro.
 * Desde el Tiempo 2c (Oscar, 2026-12-27: «¿qué es el widget si me
 * obliga a abrir la app?») la pastilla ya no es una puerta a la app:
 * su cuerpo levanta la tarjeta de preguntar del shell y el micrófono,
 * en su propia zona de toque, la levanta con el dictado armado. La
 * pregunta se guarda en la cola y la respuesta vuelve a esta torre
 * en su cara de respuesta, como las de la app.
 */
@Composable
private fun AskPill(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    Box(
        modifier = GlanceModifier.fillMaxWidth().height(42.dp).background(ImageProvider(p.askOutBg))
            .padding(1.dp),
    ) {
        Box(
            modifier = GlanceModifier.fillMaxSize().background(ImageProvider(p.askInBg)),
            contentAlignment = Alignment.CenterStart,
        ) {
            Row(
                modifier = GlanceModifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = GlanceModifier.defaultWeight().height(40.dp)
                        .clickable(actionStartActivity(preguntarIntent(ctx, face.appWidgetId, false))),
                    contentAlignment = Alignment.CenterStart,
                ) {
                    Text(
                        text = if (face.en) "How can I help you?" else "¿Cómo puedo ayudarte?",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 13.5.sp),
                        modifier = GlanceModifier.padding(start = 13.dp),
                    )
                }
                Box(
                    modifier = GlanceModifier.width(44.dp).height(40.dp)
                        .clickable(actionStartActivity(preguntarIntent(ctx, face.appWidgetId, true))),
                    contentAlignment = Alignment.Center,
                ) {
                    Image(
                        provider = ImageProvider(R.drawable.ic_w_mic),
                        contentDescription = if (face.en) "Ask by voice" else "Preguntar por voz",
                        modifier = GlanceModifier.size(17.dp),
                        colorFilter = ColorFilter.tint(ColorProvider(p.amber)),
                    )
                }
            }
        }
    }
}

/** Las puertas del día: Cámara e Imágenes, dos puertas enteras. */
@Composable
private fun PuertasDia(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    Row(modifier = GlanceModifier.fillMaxWidth()) {
        Puerta(face, p, R.drawable.ic_w_camera, if (face.en) "Camera" else "Cámara", openGo(ctx, "camera"), GlanceModifier.defaultWeight())
        Spacer(GlanceModifier.width(8.dp))
        Puerta(face, p, R.drawable.ic_w_image, if (face.en) "Images" else "Imágenes", islaIntent(ctx, "pick"), GlanceModifier.defaultWeight())
    }
}

@Composable
private fun Puerta(face: AsesorFace, p: Paleta, icon: Int, label: String, intent: Intent, modifier: GlanceModifier) {
    Box(
        modifier = modifier.height(42.dp).background(ImageProvider(p.frameBg))
            .padding(1.dp)
            .clickable(actionStartActivity(intent)),
    ) {
        Box(
            modifier = GlanceModifier.fillMaxSize().background(ImageProvider(p.plateBg)),
            contentAlignment = Alignment.Center,
        ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Image(
                provider = ImageProvider(icon),
                contentDescription = null,
                modifier = GlanceModifier.size(15.dp),
                colorFilter = ColorFilter.tint(ColorProvider(p.ink2)),
            )
            Spacer(GlanceModifier.width(7.dp))
            Text(
                text = label,
                style = TextStyle(color = ColorProvider(p.ink), fontSize = 13.sp, fontWeight = FontWeight.Bold),
            )
        }
        }
    }
}

/**
 * El resumen del día, sin tarjeta: una raya y filas. La hora de la
 * pastilla es la hora de la foto, la misma que la página estampa.
 */
@Composable
private fun ResumenDia(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    Column {
        Spacer(GlanceModifier.height(12.dp))
        Box(modifier = GlanceModifier.fillMaxWidth().height(1.dp).background(p.line)) {}
        Spacer(GlanceModifier.height(11.dp))
        Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Box(modifier = GlanceModifier.size(22.dp), contentAlignment = Alignment.Center) {
                Image(
                    provider = ImageProvider(R.drawable.ic_w_sun),
                    contentDescription = null,
                    modifier = GlanceModifier.size(15.dp),
                    colorFilter = ColorFilter.tint(ColorProvider(p.amber)),
                )
            }
            Spacer(GlanceModifier.width(7.dp))
            Text(
                text = if (face.en) "YOUR DAY IN BRIEF" else "TU DÍA EN BREVE",
                style = TextStyle(color = ColorProvider(p.muted), fontSize = 10.5.sp, fontWeight = FontWeight.Bold),
                modifier = GlanceModifier.defaultWeight(),
            )
            if (face.hourText.isNotEmpty()) {
                Box(
                    modifier = GlanceModifier.background(ImageProvider(p.pillOutBg)).padding(1.dp),
                ) {
                    Box(
                        modifier = GlanceModifier.background(ImageProvider(p.pillInBg))
                            .padding(horizontal = 8.dp, vertical = 2.dp),
                    ) {
                        Text(
                            text = face.hourText,
                            style = TextStyle(color = ColorProvider(p.ink2), fontSize = 10.sp, fontWeight = FontWeight.Bold),
                        )
                    }
                }
            }
        }
        if (face.dueText != null) {
            Spacer(GlanceModifier.height(2.dp))
            FilaResumen(face, p, R.drawable.ic_w_bolt, p.bolt, face.dueText, face.dueAmt, openGo(ctx, face.dueGo), "w-vence")
        }
        if (face.topText != null) {
            if (face.dueText != null) {
                Box(modifier = GlanceModifier.fillMaxWidth().height(1.dp).background(p.line)) {}
            }
            FilaResumen(face, p, R.drawable.ic_w_chart, p.rose, face.topText, face.topAmt, openGo(ctx, "asesor"), "w-ayer")
        }
    }
}

@Composable
private fun FilaResumen(face: AsesorFace, p: Paleta, icon: Int, tinte: Color, texto: String, amt: String?, intent: Intent, tag: String) {
    Row(
        modifier = GlanceModifier.fillMaxWidth().padding(vertical = 7.dp)
            .clickable(actionStartActivity(intent)),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(modifier = GlanceModifier.size(22.dp), contentAlignment = Alignment.Center) {
            Image(
                provider = ImageProvider(icon),
                contentDescription = null,
                modifier = GlanceModifier.size(15.dp),
                colorFilter = ColorFilter.tint(ColorProvider(tinte)),
            )
        }
        Spacer(GlanceModifier.width(9.dp))
        Text(
            text = texto,
            style = TextStyle(color = ColorProvider(p.ink2), fontSize = 13.sp),
            modifier = GlanceModifier.defaultWeight().semantics { testTag = tag },
        )
        if (amt != null) {
            Spacer(GlanceModifier.width(8.dp))
            Text(
                text = amt,
                style = TextStyle(color = ColorProvider(p.ink), fontSize = 14.5.sp, fontWeight = FontWeight.Bold),
            )
        }
    }
}


