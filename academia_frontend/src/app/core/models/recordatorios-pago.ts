import { Mensualidad } from './mensualidad';

export interface RecordatoriosPago {

  fecha: string;

  diasAnticipacion: number;

  cantidadVencenHoy: number;

  cantidadProximas: number;

  cantidadVencidas: number;

  totalVencenHoy: number;

  totalProximas: number;

  totalVencidas: number;

  vencenHoy: Mensualidad[];

  proximas: Mensualidad[];

  vencidas: Mensualidad[];

}