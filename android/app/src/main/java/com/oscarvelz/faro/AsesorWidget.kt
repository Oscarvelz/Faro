package com.oscarvelz.faro

import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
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
import androidx.glance.action.clickable
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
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
import java.time.format.DateTimeFormatter
import java.util.Locale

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
) {
    companion object {
        const val DATA = 0
        const val SIN_DATO = 1
        const val SIN_FOTO = 2
        const val CON_LLAVE = 3

        fun of(ctx: Context, snap: Snap?, mode: Int, appWidgetId: Int): AsesorFace {
            val today = LocalDate.now()
            if (snap == null) {
                return AsesorFace(SIN_FOTO, false, "Asesor de Faro", mode, "", null, null, null, "asesor", null, null, "", appWidgetId)
            }
            val en = snap.en
            val name = snap.asesor?.name ?: if (en) "Faro Advisor" else "Asesor de Faro"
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
            val dueText = if (a?.dueName != null && a.dueOn != null) {
                val rel = relDay(a.dueOn, today, en)
                if (en) "${a.dueName} $rel, already set aside from your QUEDA"
                else "${a.dueName} $rel, ya apartados de tu QUEDA"
            } else null
            val topText = if (a?.topName != null) {
                if (en) "Yesterday: the biggest was ${a.topName}" else "Ayer: lo mayor fue ${a.topName}"
            } else null
            return AsesorFace(
                kind = DATA, en = en, name = name, mode = mode,
                figure = if (hidden) "• • • •" else Fmt.money(snap.left, snap.cur),
                pace = paceWord?.let { if (en) "Pace: $it" else "Ritmo: $it" },
                dueText = dueText,
                dueAmt = a?.dueAmt?.let { Fmt.money(it, snap.cur) },
                dueGo = snap.dues.firstOrNull()?.go ?: "pagos",
                topText = topText,
                topAmt = a?.topAmt?.let { Fmt.money(it, snap.cur) },
                daysText = daysText,
                appWidgetId = appWidgetId,
            )
        }

        private fun relDay(iso: String, today: LocalDate, en: Boolean): String {
            val d = runCatching { LocalDate.parse(iso) }.getOrNull() ?: return ""
            val diff = d.toEpochDay() - today.toEpochDay()
            return when {
                diff <= 0L -> if (en) "is due today" else "vence hoy"
                diff == 1L -> if (en) "is due tomorrow" else "vence mañana"
                else -> {
                    val loc = if (en) Locale.US else Locale("es")
                    val f = DateTimeFormatter.ofPattern(if (en) "MMM d" else "d 'de' MMMM", loc)
                    if (en) "is due ${d.format(f)}" else "vence el ${d.format(f)}"
                }
            }
        }

    }
}

// Los cortes se declaran en dp ÚTIL, no en dp de celda: la plataforma
// casa el mapa de tamaños contra el tamaño útil, que es el de la celda
// menos el acolchado de la vista anfitrión (8 dp por lado, 16 en cada
// dimensión). Una celda de 340×292 ofrece 324×276 útil: un corte
// declarado a 340×292 jamás casa y el sistema cae siempre al corte
// corto (medido en las corridas del emulador 51722582474 a 51740039358).
private val TORRE_CORTA = DpSize(300.dp, 180.dp)
private val TORRE_DIA = DpSize(300.dp, 260.dp)

class AsesorWidget : GlanceAppWidget() {
    override val sizeMode: SizeMode = SizeMode.Responsive(setOf(TORRE_CORTA, TORRE_DIA))

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val appWidgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
        val face = AsesorFace.of(context, FaroWidgets.load(context), AsesorMode.get(context, appWidgetId), appWidgetId)
        provideContent { Torre(face) }
    }
}

class AsesorWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = AsesorWidget()
}

/* ---------- la pintura ---------- */

private class Paleta(val card: Color, val plate: Color, val line: Color, val ink: Color, val muted: Color, val amber: Color, val askFill: Color, val askBorder: Color)

private fun paleta(dark: Boolean): Paleta = if (dark) Paleta(
    card = Color(0xFF1B1A19), plate = Color(0xFF262422), line = Color(0xFF33302C),
    ink = Color(0xFFF2EFE9), muted = Color(0xFFA79E93), amber = Color(0xFFE8A33D),
    askFill = Color(0xFF262019), askBorder = Color(0xFF8A6220),
) else Paleta(
    card = Color(0xFFF5F3F0), plate = Color(0xFFECE8E1), line = Color(0xFFDCD4C8),
    ink = Color(0xFF221F1B), muted = Color(0xFF7A7268), amber = Color(0xFFA86E14),
    askFill = Color(0xFFF8EFDD), askBorder = Color(0xFFC79A4B),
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

@Composable
private fun Cabecera(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    // La cabecera en su propia columna: Glance corta toda columna a 10
    // hijos directos al pasar a RemoteViews; la torre se compone de
    // bloques anidados para que ningún bloque pase de diez.
    Column {
        Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = GlanceModifier.size(32.dp).background(p.plate).cornerRadius(9.dp),
                contentAlignment = Alignment.Center,
            ) {
                Image(
                    provider = ImageProvider(R.drawable.ic_w_compass),
                    contentDescription = null,
                    modifier = GlanceModifier.size(28.dp),
                    colorFilter = ColorFilter.tint(ColorProvider(p.amber)),
                )
            }
            Spacer(GlanceModifier.width(9.dp))
            Text(
                text = face.name,
                style = TextStyle(color = ColorProvider(p.ink), fontSize = 19.sp, fontWeight = FontWeight.Bold),
                modifier = GlanceModifier.defaultWeight().semantics { testTag = "w-nombre" },
            )
            if (face.kind != AsesorFace.SIN_FOTO) {
                val ojo = when (face.mode) {
                    AsesorMode.HIDE -> R.drawable.ic_w_eye_off
                    AsesorMode.LOCK -> R.drawable.ic_w_lock
                    else -> R.drawable.ic_w_eye
                }
                Image(
                    provider = ImageProvider(ojo),
                    contentDescription = if (face.en) "Amounts" else "Montos",
                    modifier = GlanceModifier.size(40.dp).padding(9.dp)
                        .clickable(actionStartActivity(
                            Intent(ctx, AsesorModeActivity::class.java)
                                .setData(Uri.parse("faro-widget://mode/${face.appWidgetId}"))
                                .putExtra(AsesorModeActivity.EXTRA_WIDGET, face.appWidgetId)
                                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        )),
                    colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
                )
            }
        }
        Spacer(GlanceModifier.height(10.dp))
        Box(modifier = GlanceModifier.fillMaxWidth().height(1.dp).background(p.line)) {}
        Spacer(GlanceModifier.height(12.dp))
    }
}

@Composable
fun Torre(face: AsesorFace) {
    val ctx = LocalContext.current
    val dark = (ctx.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) != Configuration.UI_MODE_NIGHT_NO
    val p = paleta(dark)
    val size = LocalSize.current
    val conDia = size.height >= 240.dp
    Column(
        modifier = GlanceModifier.fillMaxSize().background(p.card).cornerRadius(24.dp).padding(16.dp),
    ) {
        Cabecera(face, p)
        when (face.kind) {
            AsesorFace.SIN_FOTO -> {
                Column {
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
                Column(
                    modifier = GlanceModifier.fillMaxWidth().clickable(actionStartActivity(openGo(ctx, "asesor"))),
                ) {
                    Image(
                        provider = ImageProvider(R.drawable.ic_w_lock),
                        contentDescription = null,
                        modifier = GlanceModifier.size(26.dp),
                        colorFilter = ColorFilter.tint(ColorProvider(p.amber)),
                    )
                    Spacer(GlanceModifier.height(8.dp))
                    Text(
                        text = if (face.en) "Faro is locked" else "Faro está con llave",
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 17.sp, fontWeight = FontWeight.Bold),
                        modifier = GlanceModifier.semantics { testTag = "w-llave" },
                    )
                    Spacer(GlanceModifier.height(4.dp))
                    Text(
                        text = if (face.en) "Tap to open it with your key" else "Toca para abrirlo con tu llave",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 12.5.sp),
                    )
                }
            }
            AsesorFace.SIN_DATO -> {
                Column {
                    Text(
                        text = if (face.en) "No data yet" else "Sin dato",
                        style = TextStyle(color = ColorProvider(p.ink), fontSize = 24.sp, fontWeight = FontWeight.Bold),
                        modifier = GlanceModifier.semantics { testTag = "w-sindato" },
                    )
                    Spacer(GlanceModifier.height(4.dp))
                    Text(
                        text = if (face.en) "Your book updates when you open Faro" else "Tu libro se actualiza al abrir Faro",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 12.5.sp),
                    )
                    Spacer(GlanceModifier.height(12.dp))
                    Puertas(face, p)
                }
            }
            else -> {
                Column {
                    Text(
                        text = if (face.en) "YOU CAN SPEND TODAY" else "PUEDES GASTAR HOY",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 10.5.sp, fontWeight = FontWeight.Bold),
                    )
                    Spacer(GlanceModifier.height(2.dp))
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text(
                            text = face.figure,
                            style = TextStyle(color = ColorProvider(p.ink), fontSize = 32.sp, fontWeight = FontWeight.Bold),
                            modifier = GlanceModifier.semantics { testTag = "w-figura" },
                        )
                        if (face.pace != null) {
                            Spacer(GlanceModifier.width(10.dp))
                            Text(
                                text = face.pace,
                                style = TextStyle(color = ColorProvider(p.amber), fontSize = 12.sp, fontWeight = FontWeight.Bold),
                                modifier = GlanceModifier.padding(bottom = 5.dp).semantics { testTag = "w-ritmo" },
                            )
                        }
                    }
                    Spacer(GlanceModifier.height(3.dp))
                    Text(
                        text = if (face.en) "Your payments are already set aside through the close" else "Ya apartados tus pagos hasta el cierre",
                        style = TextStyle(color = ColorProvider(p.muted), fontSize = 12.5.sp),
                    )
                    Spacer(GlanceModifier.height(12.dp))
                    Puertas(face, p)
                }
                if (conDia) {
                    Column {
                        Spacer(GlanceModifier.height(14.dp))
                        Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = if (face.en) "Your day" else "Tu día",
                                style = TextStyle(color = ColorProvider(p.ink), fontSize = 13.sp, fontWeight = FontWeight.Bold),
                                modifier = GlanceModifier.defaultWeight(),
                            )
                            PuertaDia(face, p, R.drawable.ic_w_camera, if (face.en) "Camera" else "Cámara", islaIntent(ctx, "camera"))
                            Spacer(GlanceModifier.width(8.dp))
                            PuertaDia(face, p, R.drawable.ic_w_image, if (face.en) "Images" else "Imágenes", islaIntent(ctx, "pick"))
                        }
                        if (face.dueText != null) {
                            Spacer(GlanceModifier.height(10.dp))
                            FilaDia(face, p, face.dueText, face.dueAmt, openGo(ctx, face.dueGo), "w-vence")
                        }
                        if (face.topText != null) {
                            Spacer(GlanceModifier.height(8.dp))
                            FilaDia(face, p, face.topText, face.topAmt, openGo(ctx, "asesor"), "w-ayer")
                        }
                    }
                }
                Spacer(GlanceModifier.height(10.dp))
                Text(
                    text = face.daysText,
                    style = TextStyle(color = ColorProvider(p.muted), fontSize = 11.5.sp),
                )
            }
        }
    }
}

/** La barra de pregunta y la caja de Asentar, las dos puertas al Asesor. */
@Composable
private fun Puertas(face: AsesorFace, p: Paleta) {
    val ctx = LocalContext.current
    Row(modifier = GlanceModifier.fillMaxWidth()) {
        Box(
            modifier = GlanceModifier.defaultWeight().height(48.dp).background(p.askBorder).cornerRadius(14.dp).padding(1.dp),
        ) {
            Row(
                modifier = GlanceModifier.fillMaxSize().background(p.askFill).cornerRadius(13.dp)
                    .padding(horizontal = 12.dp)
                    .clickable(actionStartActivity(openGo(ctx, "asesor"))),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = if (face.en) "How can I help you?" else "¿Cómo puedo ayudarte?",
                    style = TextStyle(color = ColorProvider(p.muted), fontSize = 13.5.sp),
                    modifier = GlanceModifier.defaultWeight(),
                )
                Image(
                    provider = ImageProvider(R.drawable.ic_w_mic),
                    contentDescription = null,
                    modifier = GlanceModifier.size(19.dp),
                    colorFilter = ColorFilter.tint(ColorProvider(p.amber)),
                )
            }
        }
        Spacer(GlanceModifier.width(10.dp))
        Column(
            modifier = GlanceModifier.width(84.dp).height(48.dp).background(p.plate).cornerRadius(14.dp)
                .clickable(actionStartActivity(openGo(ctx, "asesor"))),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Image(
                provider = ImageProvider(R.drawable.ic_w_plus),
                contentDescription = null,
                modifier = GlanceModifier.size(17.dp),
                colorFilter = ColorFilter.tint(ColorProvider(p.ink)),
            )
            Text(
                text = if (face.en) "Add" else "Asentar",
                style = TextStyle(color = ColorProvider(p.ink), fontSize = 12.5.sp, fontWeight = FontWeight.Bold),
            )
        }
    }
}

@Composable
private fun PuertaDia(face: AsesorFace, p: Paleta, icon: Int, label: String, intent: Intent) {
    Row(
        modifier = GlanceModifier.background(p.plate).cornerRadius(10.dp)
            .padding(horizontal = 10.dp, vertical = 7.dp)
            .clickable(actionStartActivity(intent)),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Image(
            provider = ImageProvider(icon),
            contentDescription = null,
            modifier = GlanceModifier.size(15.dp),
            colorFilter = ColorFilter.tint(ColorProvider(p.amber)),
        )
        Spacer(GlanceModifier.width(6.dp))
        Text(
            text = label,
            style = TextStyle(color = ColorProvider(p.ink), fontSize = 12.sp, fontWeight = FontWeight.Medium),
        )
    }
}

@Composable
private fun FilaDia(face: AsesorFace, p: Paleta, texto: String, amt: String?, intent: Intent, tag: String) {
    Row(
        modifier = GlanceModifier.fillMaxWidth().clickable(actionStartActivity(intent)),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = GlanceModifier.size(26.dp).background(p.plate).cornerRadius(7.dp),
            contentAlignment = Alignment.Center,
        ) {
            Image(
                provider = ImageProvider(R.drawable.ic_w_receipt),
                contentDescription = null,
                modifier = GlanceModifier.size(14.dp),
                colorFilter = ColorFilter.tint(ColorProvider(p.muted)),
            )
        }
        Spacer(GlanceModifier.width(8.dp))
        Text(
            text = texto,
            style = TextStyle(color = ColorProvider(p.muted), fontSize = 12.sp),
            modifier = GlanceModifier.defaultWeight().semantics { testTag = tag },
        )
        if (amt != null) {
            Spacer(GlanceModifier.width(8.dp))
            Text(
                text = amt,
                style = TextStyle(color = ColorProvider(p.ink), fontSize = 12.sp, fontWeight = FontWeight.Bold),
            )
        }
    }
}
