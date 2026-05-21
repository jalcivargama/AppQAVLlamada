export interface Responsables {
    msg:  string;
    body: Body[];
}

export interface Body {
    id:          number;
    clave:       string;
    responsable: string;
    activo:      number;
}
