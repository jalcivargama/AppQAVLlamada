export interface RequestForm {
    idConfig:      number;
    configuracion: string;
    valor:         string;
    operador:      null | string;
    descripcion:   string;
    enable:        string;
}

export interface ResponseUpdate {
    msg:  string;
    body: BodyResponseUpdate[];
}

export interface BodyResponseUpdate {
    idConfig:      number;
    configuracion: string;
    valor:         string;
    operador:      null | string;
    descripcion:   string;
    enable:        string;
}
