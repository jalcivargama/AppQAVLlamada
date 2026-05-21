export interface DataReport {
  motivo:string;
  report:string;
  poliza:string;
  datetimeOcurrido: Date;
  asegurado: string;
  servicio: string;
  tiempoRevision: Date;
  tiempoRespuesta: string | null;
  evento:string;
}
