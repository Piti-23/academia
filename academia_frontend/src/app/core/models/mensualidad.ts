import { Estudiante } from './estudiante';

export interface Mensualidad {

  id?: number;

  estudiante: Estudiante;

  monto: number;

  periodo: string;

  fechaVencimiento: string;

  fechaPago?: string | null;

  metodoPago?: string | null;

  estado:
    | 'PENDIENTE'
    | 'PAGADO'
    | 'VENCIDO';

  observaciones?: string | null;

}