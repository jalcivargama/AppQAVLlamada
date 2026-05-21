export interface Conceptos {
    msg:  string;
    body: Body[];
}

export interface Body {
    id:            number;
    clave:         string;
    concepto:      string;
    ccMotivoAutId: number;
    activo:        number;
}
