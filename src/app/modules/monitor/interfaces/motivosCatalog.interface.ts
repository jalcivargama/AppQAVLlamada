export interface Motivos {
    msg:  string;
    body: Body[];
}

export interface Body {
    id:     number;
    clave:  string;
    motivo: string;
    activo: number;
}
