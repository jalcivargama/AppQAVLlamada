export interface BitacoraResponse {
  msg:  string;
  body: BodyBitacora[];
}

export interface BodyBitacora {
  idReporte:     string;
  idServicio:    number;
  bitacora:      string;
  idUsuario:     string;
  fechaRegistro: Date;
  origen:        string;
}
