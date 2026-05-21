export interface DataReportLlamadas {
  repIdent:             number;
  poliza:               string;
  inciso:               string;
  telefono:             string;
  telefono2:            null;
  telefono3:            null;
  tipoBeneficio:        string;
  nombreCond:           string;
  apCond:               string;
  amCond:               string;
  usuCab:               string;
  idTramo:              null;
  callId:               null;
  fechaCaptura:         null;
  comoOcurrio2:         null;
  geotel:               null;
  origen:               Origen;
  destino:              Destino;
  tipo:                 null;
  vehiculos:            Vehiculo[];
  quienReporta:         null;
  nombreAsegurado:      string;
  condicionesGenerales: string;
  km:                   string;
  fechaOcurrido:        string;
  horaOcurrido:         string;
  fechaReporte:         string;
  horaReporte:          string;
  nombreReporta:        string;
  reporteSac:           string;
  siniestro:            string;
  oficina:              string;
  gerenciaEmision:      string;
  idAgente:             string;
  fechaInicioVigencia:  string;
  fechaTerminoVigencia: string;
  paquete:              string;
  estatus:              string;
  estatusCorto:         string;
  proveedorAv:          string;
  avPlus:               string;
  rem:                  string;
  tonelaje:             string;
  consultadoEn:         string;
  cuestionario:         any[];
  coberturas:           Coberturas[];
  wsGrabacion:          null;
  reporteSise:          string;
  endoso:               string;
}

export interface Coberturas {
  id:               number;
  coberturaclave:   string;
  coberturanombre:  string;
  sumaasegurada:    null | string;
  deducible:        null | string;
  importededucible: null | string;
  avReporteId:      number;
}

export interface Vehiculo {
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


export interface Origen {
  km:             null;
  referencia:     string;
  calleCarretera: string;
  entreCalles:    string;
  colonia:        string;
  edoPob:         string;
  estado:         string;
  idMunicipio:    null;
  municipio:      string;
  latitud:        string;
  longitud:       string;
  cp:             string;
  idTramo:        string;
}

export interface Destino {
  km:             null;
  referencia:     string;
  calleCarretera: string;
  entreCalles:    string;
  colonia:        string;
  edoPob:         string;
  estado:         string;
  idMunicipio:    null;
  municipio:      string;
  latitud:        string;
  longitud:       string;
  cp:             string;
  idTramo:        null;
}
