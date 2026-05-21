export interface ReporteInfo {
  reportData: ReportData;
  carInfo:    CarInfo[];
  polizaInfo: PolizaInfo;
}

export interface CarInfo {
  id:          number;
  marca:       string;
  modelo:      number;
  color:       string;
  placas:      string;
  serie:       string;
  extencionrc: null;
  avReporteId: number;
  adaptacion:  null;
}

export interface PolizaInfo {
  origenConsulta:    string;
  numeroReporte:     string;
  origenInformacion: null;
  poliza:            Poliza;
  pagos:             Pagos;
  vehiculo:          Vehiculo;
  coberturasList:    CoberturasList[];
  siniestroList:     any[];
  reporteList:       any[];
  tatuList:          any[];
}

export interface CoberturasList {
  codigo:           string;
  nombre:           string;
  sumaAsegurada:    string;
  deducible:        null | string;
  importeDeducible: null;
}

export interface Pagos {
  recibosList:  any[];
  ultimoEndoso: string;
}

export interface Poliza {
  poliza:               string;
  inciso:               string;
  oficina:              string;
  gerenciaEmision:      string;
  codigoAsegurado:      string;
  nombreAsegurado:      string;
  codigoAgente:         string;
  nombreAgente:         string;
  fechaEmision:         string;
  fechaInicioVigencia:  string;
  fechaTerminoVigencia: string;
  paquete:              string;
  estatus:              string;
  textoPv:              string;
  textoDi:              string;
  textoEndosoB:         string;
  codigoPostalPoliza:   string;
  condicionesGenerales: string;
  estatusCorto:         string;
  proveedorAv:          string;
  avPlus:               string;
  rem:                  string;
  tonelaje:             string;
  categoria:            string;
}

export interface Vehiculo {
  marca:              string;
  modelo:             string;
  color:              string;
  placas:             string;
  serie:              string;
  adaptacion:         null;
  extencionRC:        null;
  avReporteId:        number;
  tipoDescripcion:    string;
  conductor:          string;
  subramo:            string;
  descripcionRamo:    string;
  descripcionSubramo: string;
  carroceria:         string;
  numeroOcupantes:    string;
  servicio:           string;
  uso:                string;
  tipo:               string;
  carroceria2:        string;
  descripcion:        null;
  ccColorVehiculo:    null;
  extencionValida:    boolean;
  id:                 number;
}

export interface ReportData {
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
  oficina:                string;
  cobertura:              null;
  asegurado:              string;
  reporte:                string;
  usuarioGestion:         string;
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
  telefonouno:            string;
  telefonodos:            null;
  polizaestatus:          string;
  proveedoravqemi:        null;
  tpoliTatus:             any[];
  fechaReporte2:          string;
  fechaReporte3:          string;
}
