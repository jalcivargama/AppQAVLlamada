export interface HistorialReporte {
    msg:  string;
    body: BodyHistorial[];
}

export interface BodyHistorial {
    usuario:       string;
    fecharegistro: Date;
    evento:        string;
    descripcion:   string;
    modulo:        string;
}
