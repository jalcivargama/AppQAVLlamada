export interface MotivosLlamada {
  msg:  string;
  body: BodyMotivosLlamada[];
}

export interface BodyMotivosLlamada {
  cveMotivo: number;
  desMotivo: string;
}
