export interface ResponseAltaLlamada {
  msg:  string;
  body: BodyResponseAltaLlamada;
}

export interface BodyResponseAltaLlamada {
  clave:     string;
  respuesta: string;
}
