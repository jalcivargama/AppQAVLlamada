export interface EditSurvey {
    idPregunta:    string;
    tipo:          string;
    textoPregunta: string;
    tipoPregunta:  TipoPregunta;
    clasificacion: Clasificacion;
    catRespuestas: Respuesta[];
    idSiguenteNonulaMayorCero: string;
    idSiguenteNulaCero:        string;
    idCatalogo:    string;
    alias:       string;
    requerida: string;
    descripcion:   string;
    respuestas:    Respuesta[];
}

export interface Respuesta {
    descripcion: string;
    id:          string;
}

export enum Clasificacion {
    L = "L",
    M = "M",
}

export enum TipoPregunta {
    A = "A",
    C = "C",
    M = "M",
}
