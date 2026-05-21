export interface BitacoraRequest {
  msg:  string;
  body: Body;
}

export interface BodyBitacoraRequest {
  idBitacora:     number;
  idReporte:      string;
  idServicio:     number;
  bitacora:       string;
  idUsuario:      string;
  fechaRegistro:  Date;
  fechaVisto:     null;
  origen:         string;
  claveProveedor: null;
}
