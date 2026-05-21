export interface Configuracion {
    msg:  string;
    body: BodyConfiguracion[];
}

export interface BodyConfiguracion {
    idConfig:      number;
    configuracion: string;
    valor:         string;
    operador:      null | string;
    descripcion:   string;
    enable:        string;
}
