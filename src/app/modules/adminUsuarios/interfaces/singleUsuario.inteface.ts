export interface SingleUser {
    msg:  string;
    body: Body;
}

export interface Body {
    id:                  number;
    usuario:             string;
    idPerfil:            number;
    nombreUsuario:       string;
    apellidoPaterno:     string;
    apellidoMaterno:     string;
    extension:           string;
    oficina:             string;
    nombreoficina:       string;
    secret:              null;
    estatus:             string;
    lastConnection:      Date;
    lastSecretChange:    Date;
    secretChange:        number;
    secretPolicy:        number;
    perfilesPantallaTll: PerfilesPantallaTll[];
}

export interface PerfilesPantallaTll {
    id_configuracion:    number;
    idPerfil:            number;
    idPantalla:          number;
    alta:                number;
    modificacion:        number;
    perfilNombre:        string;
    perfilDescripcion:   string;
    pantallaNombre:      string;
    pantallaDescripcion: string;
}
