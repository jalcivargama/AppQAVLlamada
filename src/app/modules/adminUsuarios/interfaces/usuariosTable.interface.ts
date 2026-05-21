export interface UsuariosTable {
    msg:  string;
    body: BodyUsuario[];
}

export interface BodyUsuario {
    id:                  number;
    usuario:             string;
    idPerfil:            number;
    perfilnombre:        string;
    nombreUsuario:       string;
    apellidoPaterno:     string;
    apellidoMaterno:     string;
    extension:           string;
    oficina:             string;
    nombreoficina:       string;
    secret:              string;
    estatus:             string;
    lastConnection:      Date | null;
    lastSecretChange:    Date | null;
    secretChange:        number;
    secretPolicy:        number;
    perfilesPantallaTll: null;
}
