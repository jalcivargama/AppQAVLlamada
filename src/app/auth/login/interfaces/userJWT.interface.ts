export interface UserJWT {
    cambiaPassword:      number;
    estatus:             string;
    exp:                 number;
    extencion:           string;
    iat:                 number;
    idUsusario:          number;
    nombre:              string;
    oficina:             string;
    perfil:              string;
    permisos:            string;
    politicadecambio:    number;
    sub:                 string;
    ultima_conexion:   Date;
    ultimaActualizacion: Date;
}
