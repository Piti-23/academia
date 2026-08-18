import { Estudiante } from './estudiante';

export interface Pago {

  id?: number;

  estudiante: Estudiante;

  monto: number;

  fechaPago?: string | null;

  fechaVencimiento: string;

  periodo: string;

  metodoPago?: string | null;

  estado: 'PENDIENTE' | 'PAGADO' | 'VENCIDO';

  observaciones?: string | null;

}