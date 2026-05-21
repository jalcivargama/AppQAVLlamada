export interface ReportCreateRequest {
  poliza: string;
  inciso: string;
  telefono: string;
  telefono2: string;
  telefono3: string;
  tipoBeneficio: string;
  nombreCond: string;
  apCond: string;
  amCond: string;
  usuCab: string;
  idTramo: string;
  callId: string;
  comoOcurrio2: string;
  geotel: string;
  origen: {
    km: string;
    referencia: string;
    calleCarretera: string;
    entreCalles: string;
    colonia: string;
    edoPob: string;
    estado: string;
    idMunicipio: string;
    municipio: string;
    latitud: string;
    longitud: string;
    cp: string;
  };
  destino: {
    km: string;
    referencia: string;
    calleCarretera: string;
    entreCalles: string;
    colonia: string;
    edoPob: string;
    estado: string;
    idMunicipio: string;
    municipio: string;
    latitud: string;
    longitud: string;
    cp: string;
  };
  fechaOcurrido: string;
  marca: string;
  tipo: string;
  modelo: string;
  color: string;
  serie: string;
  placas: string;
  quienReporta: string;
  nombreAsegurado: string;
  endoso: string;
  condicionesGenerales: string;
  cuestionario: any;
  coberturas: any;
  extensionRC: any;
  fechaCaptura: string;
  tonelaje?: string;
  dataDic?: {
    idDatAdic: string;
    numEconomico: string;
    numEmpleado: string;
    organismo: string;
    marca: string;
    modelo: string;
    serie: string;
    placas: string;
    tipoUnidad?: string;
    claseVehiculo?: string;
    numOrganismo?: string;
    ficha?: string
    ticketId?: string;
  };
  cita?: string;
  citaDatos?: {
    fechaCita: string;
    horaCita: string;
    coordenadasOrigen: string;
    estadoOrigen:string;
    municipioOrigen:string;
    referencias:string;
    coordenadasDestino:string;
    estadoDestino:string;
    municipioDestino:string;
    atendida:number;
    reembolso:string;
  }
};

export interface VinRequest {
    serie: string;
};

export interface QuestionRequest {
    idReporte?: number;
    idPregunta: string;
    pregunta: string;
    tipoPregunta: string;
    tipo_pregunta?: string;
    clasificacion: string;
    idCatalogo: string;
    descripcion: any;
    idSiguenteNonulaMayorCero?: string;
    idSiguenteNulaCero?: string;
    api?: any,
    requerida: string;
    respuestas: any;
    catResp: any;
    body?: any;
};

export interface EdoPobRequest {
    estado: string;
    municipio: string;
    colonia: string;
}

export interface CoordinatesWARequest {
    telefono: string;
    nombre: string;
}

export interface InsurancePolicyRequest {
    poliza: string;
    inciso: string;
    fecha: string;
    ramo: string;
    serie?: string;
};

export interface RenewedInsurancePolicyRequest {
    serie: string;
};

export interface State {
    msg: string;
    body: any;
    status?: number;
}

export interface Municipality {
    msg: string;
    body: any;
    status?: number;
}

export interface Colony {
    msg: string;
    body: any;
    status?: number;
}

export interface Report {
    msg: string;
    body: {

    };
    status?: number;
}

export interface ReportCreate {
    codigo: string;
    mensaje?: string;
    msg?: string;
    respuesta: any;
    status?: number;
    body: any;
}

export interface InsurancePolicy {
    msg: string;
    body: any;
    status?: number;
}

export interface Color {
    msg: string;
    body: any;
    status?: number;
}

export interface Question {
    msg: string;
    body: any;
    status?: number;
}

export interface Vin {
    msg: string;
    body: any;
    status?: number;
}

export interface Catalog {
    msg: string;
    body: any;
    status?: number;
}

export interface EdoPob {
    msg: string;
    body: any;
    status?: number;
}

export interface PhoneMITEL {
    msg: string;
    body: any;
    status?: number;
}

export interface CoordinatesWA {
    msg: string;
    body: any;
    status?: number;
}

export interface Tonnage {
    msg: string;
    body: any;
    status?: number;
}

export type StateResponse = State;
export type MunicipalityResponse = Municipality;
export type ColonyResponse = Colony;
export type ReportResponse = Report;
export type ReportCreateResponse = ReportCreate;
export type InsurancePolicyResponse = InsurancePolicy;
export type QuestionResponse = Question;
export type VinResponse = Vin;
export type CatalogResponse = Catalog;
export type ColorResponse = Color;
export type EdoPobResponse = EdoPob;
export type PhoneMITELResponse = PhoneMITEL;
export type CoordinatesWAResponse = CoordinatesWA;
export type TonnageResponse = Tonnage;
