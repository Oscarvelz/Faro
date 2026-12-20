export { generarCorpus, HOY_DEL_CORPUS } from './generar.ts';
export { detectarContradicciones, esFechaIsoValida, normalizarTipo, verificarActa } from './verificar.ts';
export type {
  ActaPlantacion,
  ClaseContradiccion,
  HallazgoEsperado,
  LibroCorrupto,
  LineaLibro,
  Mutacion,
  SeveridadEsperada,
} from './tipos.ts';
export { ORDEN_CLASES, SEVERIDAD_POR_CLASE } from './tipos.ts';
