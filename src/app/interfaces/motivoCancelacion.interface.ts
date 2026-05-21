export interface CatalogoCancelacionLlamada {
  msg:  string;
  body: BodyCancelacionLlamada[];
}

export interface BodyCancelacionLlamada {
  cveZid:   number;
  motivo:   string;
  idEvento: string;
}
