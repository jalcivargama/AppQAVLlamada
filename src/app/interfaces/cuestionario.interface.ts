export interface Cuestionario {
    msg:  string;
    body: BodyCuestionario[];
}

export interface BodyCuestionario {
    idPregunta:                string;
    pregunta:                  string;
    tipoPregunta:              TipoPregunta;
    tipo:                      string;
    clasificacion:             Clasificacion;
    idCatalogo:                string;
    descripcion:               string;
    idSiguenteNonulaMayorCero: string;
    idSiguenteNulaCero:        string;
    api:                       null;
    regla:                     string | null;
    requerida:                 Requerida;
    alias:                     string;
    respuestas:                any[];
    catResp:                   CatResp[];
}

export interface CatResp {
    descripcion: string;
    id:          string;
}

export enum Clasificacion {
    P = "P",
    L = "L"
}

export enum Requerida {
    N = "N",
    S = "S",
}

export enum TipoPregunta {
    A = "A",
    C = "C",
    M = "M",
}
