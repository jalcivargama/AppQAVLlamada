export interface User {
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    rol: string;
    imagenPerfil: string;
}

export interface AuthRequest {
    username: string;
    password: string;
}

export interface SessionToken {
    msg: string;
    body: {
        token: string;
    };
    status?: number;
}