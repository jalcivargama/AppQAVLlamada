export interface PendientesCuestionario {
    msg:  string;
    body: BodyCuestionario[];
}

export interface BodyCuestionario {
    id:             number;
    reporteId:      number;
    fechaReporte:   Date;
    quienReporto:   string;
    reporte:        string;
    asegurado:      string;
    usuarioGestion: null;
}
