export interface PendientesLlamadas {
    msg:  string;
    body: BodyLlamadas[];
}

export interface BodyLlamadas {
    id:              number;
    nombreConductor: string;
    telefono:        string;
    usuarioGestion:  null;
    fechaRegistro:   Date;
    apePatConductor: string;
    apeMatConductor: string;
    telefono_dos:    null;
    tipopBeneficio:  null;
}
