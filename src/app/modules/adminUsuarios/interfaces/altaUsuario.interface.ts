

export interface CrearUsuario {
    usuario:          string;
    idPerfil:         number;
    nombreUsuario:    string;
    apellidoPaterno:  string;
    apellidoMaterno:  string;
    extension:        string;
    oficina:          string;
    secret:           string | null;
    estatus:          string;
    lastConnection:   string | null;
    lastSecretChange: string | null;
    secretChange:     number;
    secretPolicy:     number;
}
