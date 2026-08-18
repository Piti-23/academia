export interface Gasto {

  id?: number;

  fecha: string;

  concepto: string;

  categoria: string;

  monto: number;

  metodoPago?: string | null;

  observaciones?: string | null;

}