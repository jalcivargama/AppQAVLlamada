export interface Permisos {
    ruta: string;
    alta: boolean;
    modificacion: boolean;
    nombre?: string;
    icon?: string;
    id? : number | undefined;
}
