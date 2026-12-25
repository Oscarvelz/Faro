package com.oscarvelz.faro

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import org.json.JSONArray
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.time.LocalDate

/**
 * La cola del Asesor bajo la lupa (Tiempo 2a): la batería de ESCRITURA
 * en su mitad del shell. Escribir antes de enseñar, el identificador
 * que nunca duplica, el ack que solo retira lo confirmado, el rechazo
 * que se queda con su razón, el orden por el reloj monótono y la
 * luciérnaga que solo enciende con lo que amaneció sin caer.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class AsesorColaTest {

    private fun ctx(): Context = ApplicationProvider.getApplicationContext()

    private fun asiento(id: String, day: LocalDate = LocalDate.now(), mono: Long = 1000L) =
        AsesorCola.nuevoAsiento(id, 3250, "USD", "Comida fuera", true, "Comida", false, day)
            .put("mono", mono)

    @Test fun elAsientoEntraYSeMiraSinVaciar() {
        val c = ctx()
        assertTrue(AsesorCola.enqueue(c, asiento("a1")))
        val peek = AsesorCola.peek(c)
        assertTrue(peek.contains("\"a1\""))
        // Mirar no vacía: la segunda mirada ve lo mismo.
        assertEquals(peek, AsesorCola.peek(c))
        assertEquals(1, AsesorCola.entradas(c).size)
    }

    @Test fun elMismoIdentificadorNoDuplica() {
        val c = ctx()
        val e = asiento("tormenta")
        // La tormenta de reintentos: el mismo asiento, veinte veces.
        repeat(20) { assertTrue(AsesorCola.enqueue(c, e)) }
        assertEquals(1, AsesorCola.entradas(c).size)
    }

    @Test fun elAckSoloRetiraLoConfirmado() {
        val c = ctx()
        AsesorCola.enqueue(c, asiento("queda"))
        AsesorCola.enqueue(c, asiento("cae"))
        AsesorCola.ack(c, JSONArray(listOf("cae")).toString())
        val rest = AsesorCola.entradas(c)
        assertEquals(1, rest.size)
        assertEquals("queda", rest[0].optString("id"))
        // Confirmar dos veces lo mismo no rompe nada.
        AsesorCola.ack(c, JSONArray(listOf("cae")).toString())
        assertEquals(1, AsesorCola.entradas(c).size)
        // Un id que no existe no toca la cola.
        AsesorCola.ack(c, JSONArray(listOf("fantasma")).toString())
        assertEquals(1, AsesorCola.entradas(c).size)
    }

    @Test fun elRechazoSeQuedaConSuRazon() {
        val c = ctx()
        AsesorCola.enqueue(c, asiento("veneno"))
        AsesorCola.enqueue(c, asiento("sano"))
        AsesorCola.rechazar(c, "veneno", "esa categoría ya no existe")
        val es = AsesorCola.entradas(c)
        assertEquals(2, es.size)
        val v = es.first { it.optString("id") == "veneno" }
        assertEquals("esa categoría ya no existe", v.optString("rechazo"))
        assertEquals(1, v.optInt("intentos"))
        // Y la sana cae a su alrededor sin que la envenenada la bloquee.
        AsesorCola.ack(c, JSONArray(listOf("sano")).toString())
        assertEquals(listOf("veneno"), AsesorCola.entradas(c).map { it.optString("id") })
    }

    @Test fun elOrdenEsElDelRelojMonotono() {
        val c = ctx()
        AsesorCola.enqueue(c, asiento("segundo", mono = 2000L))
        AsesorCola.enqueue(c, asiento("primero", mono = 1000L))
        assertEquals(listOf("primero", "segundo"), AsesorCola.entradas(c).map { it.optString("id") })
    }

    @Test fun laLuciernagaSoloConLoAmanecido() {
        val c = ctx()
        assertFalse(AsesorCola.amanecidoSinCaer(c))
        AsesorCola.enqueue(c, asiento("de-hoy"))
        assertFalse("lo de hoy espera tras cortinas", AsesorCola.amanecidoSinCaer(c))
        AsesorCola.enqueue(c, asiento("de-ayer", day = LocalDate.now().minusDays(1)))
        assertTrue("lo que amaneció sin caer enciende", AsesorCola.amanecidoSinCaer(c))
        // Al caer lo de ayer, la marca se apaga aunque quede lo de hoy.
        AsesorCola.ack(c, JSONArray(listOf("de-ayer")).toString())
        assertFalse(AsesorCola.amanecidoSinCaer(c))
    }

    @Test fun laMemoriaDelFormularioVuelve() {
        val c = ctx()
        AsesorCola.recordarForma(c, "Comida fuera", true, "Comida", false, "NIO")
        val m = AsesorCola.formaRecordada(c)
        assertEquals("Comida fuera", m.optString("concepto"))
        assertTrue(m.optBoolean("gasto"))
        assertEquals("Comida", m.optString("categoria"))
        assertFalse(m.optBoolean("fijo"))
        assertEquals("NIO", m.optString("cur"))
    }
}
