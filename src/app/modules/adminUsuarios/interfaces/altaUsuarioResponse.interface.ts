export interface AltaUsuarioResponse {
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
    secret:              string;
    estatus:             string;
    lastConnection:      Date;
    lastSecretChange:    Date;
    secretChange:        number;
    secretPolicy:        number;
    perfilesPantallaTll: null;
}
