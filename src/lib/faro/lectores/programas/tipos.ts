/** Idioma de lectura. Cualquier otro valor en tiempo de ejecución produce `null`. */
export type Idioma = 'es' | 'en';

/**
 * Código ISO 4217 en mayúsculas de una moneda nombrada sin ambigüedad
 * (`USD`, `EUR`, `NIO`, …).
 */
export type Moneda = string;

export type RitmoPrograma = {
  unidad: 'dia' | 'semana' | 'mes' | 'anio';
  cada: number;
};

export type DiaSemana =
  | 'lunes'
  | 'martes'
  | 'miercoles'
  | 'jueves'
  | 'viernes'
  | 'sabado'
  | 'domingo';

export type AnclaPrograma =
  | { tipo: 'dia_mes'; dia: number }
  | { tipo: 'dia_semana'; dia: DiaSemana }
  | { tipo: 'fecha_inicio'; fecha: string };

/**
 * Lectura limpia de un programa recurrente dictado.
 * `sujeto` es la cuenta o persona normalizada y es obligatorio.
 * `cantidad` es finita y estrictamente `> 0`.
 * `moneda` es obligatoria: si falta o es ambigua, el lector devuelve `null`.
 * `ancla` es `null` cuando el ritmo está completo y no hay día ni fecha de inicio.
 */
export type ProgramaRecurrenteLeido = {
  sujeto: string;
  cantidad: number;
  moneda: Moneda;
  ritmo: RitmoPrograma;
  ancla: AnclaPrograma | null;
};

/** Decimal exacto no negativo: `scaled / 10^scale`. */
export type Decimal = {
  scaled: bigint;
  scale: number;
};
