/**
 * El banco adverso del lector de corte · duet/corte-banco-adverso
 *
 * Casos contra el lector del dia de corte y de deudas de tarjeta
 * (duet/corte, cerrado en su v1.1), fijados a mano contra su
 * especificacion cerrada. El juez lo sella sobre su SHA antes de que
 * corra contra el modulo.
 */
export { CASOS } from './casos.ts';
export { verificarCaso } from './verificar.ts';
export type {
  CasoAdverso,
  DatoFaltanteAdverso,
  FamiliaAdversa,
  FaltaEsperada,
  LineaAdversa,
  SalidaEsperada,
  TarjetaEsperada,
  TasaAdversa,
} from './tipos.ts';
