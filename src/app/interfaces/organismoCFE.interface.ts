export interface OrganismoCFE {
  msg:  string;
  body: BodyOrganismo[];
}

export interface BodyOrganismo {
  idOrganismoCfe: string;
  organismo:      string;
  organismo2:     null | string;
}
