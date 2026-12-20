/**
 * Tipos del banco adverso de los modulos nuevos · duet/banco-adverso-modulos
 *
 * Esto es un banco sin codigo de producto: casos que intentan romper los
 * modulos cerrados de presupuesto y de liquidez desde la boca real, cada
 * uno con la salida que la especificacion cerrada de su modulo manda.
 * Las formas de entrada y salida son las de los modulos mismos, copiadas
 * aqui para que el banco se sostenga solo; el corredor que lo corra
 * contra los modulos adapta por estructura, sin traducir cifras.
 */

export interface Tasa {
  readonly de: string;
  readonly a: string;
  readonly tasa: number;
}

export interface LineaPresupuesto {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly nota?: string;
  readonly categoria?: string;
  readonly tasas?: readonly Tasa[];
}

export interface Presupuesto {
  readonly categoria: string;
  readonly tope: number;
  readonly moneda: string;
}

export interface OpcionesPresupuesto {
  readonly moneda: string;
  readonly desde: string;
  readonly hasta: string;
}

export interface ResultadoPresupuesto {
  readonly porCategoria: readonly {
    readonly categoria: string;
    readonly tope: number;
    readonly gastado: number;
    readonly restante: number;
    readonly porcentaje: number | null;
    readonly estado: string;
  }[];
  readonly sinPresupuesto: readonly { readonly categoria: string; readonly gastado: number }[];
  readonly totales: {
    readonly tope: number;
    readonly gastado: number;
    readonly restante: number;
    readonly gastadoSinPresupuesto: number;
  };
  readonly faltas: readonly { readonly dato: string; readonly linea?: number }[];
  readonly conteos: {
    readonly enPeriodo: number;
    readonly aplicadas: number;
    readonly noAplican: number;
  };
}

export interface LineaLiquidez {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta?: string;
  readonly hacia?: string;
  readonly nota?: string;
  readonly tasas?: readonly Tasa[];
}

export interface OpcionesLiquidez {
  readonly hoy: string;
  readonly hasta: string;
  readonly moneda: string;
  readonly tasas?: readonly Tasa[];
}

export interface ResultadoLiquidez {
  readonly porCuenta: readonly {
    readonly cuenta: string;
    readonly moneda: string;
    readonly saldo: number;
    readonly comprometido: number;
    readonly libre: number;
    readonly estado: string;
    readonly compromisos: readonly {
      readonly linea: number;
      readonly fecha: string;
      readonly monto: number;
      readonly vencido: boolean;
    }[];
    readonly entradasProgramadas: readonly {
      readonly linea: number;
      readonly fecha: string;
      readonly monto: number;
    }[];
  }[];
  readonly totales: { readonly saldo: number; readonly comprometido: number; readonly libre: number };
  readonly faltas: readonly { readonly dato: string; readonly linea?: number; readonly cuenta?: string }[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly enSaldo: number;
    readonly programasEnVentana: number;
    readonly programasFueraDeVentana: number;
    readonly futurasNoPrograma: number;
  };
}

/** Las familias de ataque del banco, nombradas en la especificacion. */
export type FamiliaAtaque =
  /** Tipos, categorias y cuentas escritos como se dictan: mayusculas, acentos, espacios. */
  | 'dictado_sucio'
  /** Montos con el signo al reves de lo que el tipo dice. */
  | 'cifras_al_reves'
  /** Categorias, cuentas y destinos que el libro no conoce. */
  | 'cuenta_ausente'
  /** Fechas imposibles en formas nuevas: el 31 de noviembre, el mes 13, la fecha con hora. */
  | 'fecha_imposible'
  /** Tasas ausentes, en cero o pedidas al reves. */
  | 'tasa_trampa'
  /** El mismo presupuesto escrito dos veces con la escritura sucia entre una y otra. */
  | 'duplicado_sucio';

export interface CasoAdversoPresupuesto {
  readonly id: string;
  readonly modulo: 'presupuesto';
  readonly familia: FamiliaAtaque;
  readonly descripcion: string;
  readonly entrada: {
    readonly libro: readonly LineaPresupuesto[];
    readonly presupuestos: readonly Presupuesto[];
    readonly opciones: OpcionesPresupuesto;
  };
  readonly esperado: ResultadoPresupuesto;
}

export interface CasoAdversoLiquidez {
  readonly id: string;
  readonly modulo: 'liquidez';
  readonly familia: FamiliaAtaque;
  readonly descripcion: string;
  readonly entrada: {
    readonly libro: readonly LineaLiquidez[];
    readonly opciones: OpcionesLiquidez;
  };
  readonly esperado: ResultadoLiquidez;
}

export type CasoAdverso = CasoAdversoPresupuesto | CasoAdversoLiquidez;
