export interface TipoUnidadPEMEX {
  msg:  string;
  body: BodyTUnidad[];
}

export interface BodyTUnidad {
  idTipoUnidadPemex: string;
  tipoUnidadPemex:   string;
}
