/**
 * El banco adverso del lector de metas · duet/metas-banco-adverso
 *
 * Casos contra el lector de metas (duet/metas, cerrado en su v1.1),
 * fijados a mano contra su especificacion cerrada. El juez lo sella
 * sobre su SHA antes de que corra contra el modulo.
 */
export { CASOS } from './casos.ts';
export { verificarCaso } from './verificar.ts';
export type {
  CasoAdverso,
  DatoFaltanteAdverso,
  FamiliaAdversa,
  FaltaEsperada,
  LineaAdversa,
  MetaEsperada,
  SalidaEsperada,
  TasaAdversa,
} from './tipos.ts';
