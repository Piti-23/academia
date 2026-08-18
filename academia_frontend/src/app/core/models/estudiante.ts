import { Categoria } from './categoria';
import { Apoderado } from './apoderado';

export interface Estudiante {

  id?: number;

  nombres: string;

  apellidos: string;

  dni?: string | null;

  fechaNacimiento: string;

  sexo: string;

  telefono?: string | null;

  fechaIngreso: string;

  montoMensual?: number | null;

  diaPago?: number | null;

  categoria?: Categoria | null;

  apoderado?: Apoderado | null;

  estado: boolean;

  observaciones?: string | null;

}