export interface CatalogoPerfiles {
    msg:  string;
    body: BodyPerfiles[];
}

export interface BodyPerfiles {
    idPerfil:    number;
    nombre:      string;
    descripcion: string;
    estatus:     string;
}
