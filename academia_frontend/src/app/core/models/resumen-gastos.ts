export interface ResumenGastos {

  periodo: string;

  cantidadGastos: number;

  totalGastos: number;

  totalPorCategoria: {
    [categoria: string]: number;
  };

  cantidadPorCategoria: {
    [categoria: string]: number;
  };

}