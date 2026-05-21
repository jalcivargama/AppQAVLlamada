//Interfaz que utilizo para definir la estructura de los datos ordenados por fecha de alta
// export interface dataSortedMonitor {
//     id:                     number;
//     color:                  string | null;
//     quienReporto:           string;
//     fechaPendiente:         Date | null;
//     beneficioId:            number;
//     asignacionId:           number;
//     reporte:                string;
//     fechaReporte:           Date;
//     fechaAlta:              Date;
//     estatusCorto:           string;
//     estatusServicio:        string;
//     asegurado:              string;
//     cobertura:              string | null;
//     oficina:                null | string;
//     gerente:                string;
//     agente:                 string;
//     servicio:               string;
//     tipoServicio:           string;
//     estadoId:               number;
//     avPlus:                 string;
//     cobranzaId:             number;
//     citaId:                 number;
//     poliza:                 string;
//     inciso:                 string;
//     fechaOcurrido:          Date;
//     placas:                 string;
//     serie:                  null | string;
//     marca:                  string;
//     paquete:                string;
//     reportesise:            null | string;
//     reportesac:             string;
//     polizaestatus:          string;
//     proveedoravqemi:        null | string;
//     modelo:                 string;
//     usuarioGestion:         null;
//     fechaPorConfirmar:      Date | null;
//     rem:                    string;
//     reporteId:              number;
//     usuarioGestionCobranza: null | string;
//     inicioGestionCobranza:  null | Date;
//     comoOcurrioUnoEvento:   string;
//     fechaReporte2:          string;
//     fechaReporte3:          string;
// }


export interface dataSortedMonitor {
  reporteId:              number;
  beneficioId:            number;
  asignacionId:           number;
  citaId:                 number;
  cobranzaId:             number;
  estadoId:               number;
  tipoServicio:           string;
  avPlus:                 string;
  rem:                    string;
  servicio:               string;
  agente:                 string;
  gerente:                string;
  oficina:                null;
  cobertura:              string;
  asegurado:              string;
  reporte:                string;
  usuarioGestion:         null;
  estatusServicio:        string;
  estatusCorto:           string;
  fechaPorConfirmar:      null;
  fechaPendiente:         null;
  fechaAlta:              Date;
  fechaReporte:           Date;
  id:                     number;
  usuarioGestionCobranza: string;
  inicioGestionCobranza:  Date;
  reportesac:             string;
  reportesise:            string;
  poliza:                 string;
  inciso:                 string;
  quienReporto:           string;
  fechaOcurrido:          Date;
  paquete:                string;
  comoOcurrioUnoEvento:   string;
  polizaestatus:          string;
  proveedoravqemi:        string;
  fechaReporte2:          string;
  fechaReporte3:          string;
  tpoliTatus:             TpoliTatus[];
}

export interface TpoliTatus {
  idPoliza:        string;
  color:           string;
  mensaje:         string;
  generaDi:        null;
  idDatadicCuenta: null;
}
