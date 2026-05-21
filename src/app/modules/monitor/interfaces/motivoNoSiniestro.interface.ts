export interface MotivosNoSiniestro {
    msg:  string;
    body: Body[];
}

export interface Body {
    id:       number;
    idMotivo: string;
    motivo:   string;
}
