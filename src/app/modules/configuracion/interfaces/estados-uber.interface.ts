export interface EstadosUber {
  msg:  string;
  body: BodyEdoUber[];
}

export interface BodyEdoUber {
  claveEstado:  string;
  estado:       string;
  cuestionario: null;
}


export interface MunicipioUber {
  msg:  string;
  body: BodyMunUber[];
}

export interface BodyMunUber {
  idMunicipio:   string;
  municipio:     string;
  cuestionario:  string;
  coberturaUber: string;
}
