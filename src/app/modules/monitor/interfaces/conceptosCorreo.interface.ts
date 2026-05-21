export interface ConceptosCorreo {
  msg:  string;
  body: BodyConceptosCorreo[];
}

export interface BodyConceptosCorreo {
  id:            number;
  clave:         string;
  concepto:      string;
  ccMotivoAutId: number;
  activo:        number;
  tiposAut:      string;
}
