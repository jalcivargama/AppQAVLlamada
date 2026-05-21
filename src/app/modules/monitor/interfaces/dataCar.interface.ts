export interface DataCar {
    msg:  string;
    body: BodyCar[];
}

export interface BodyCar {
    id:          number;
    marca:       string;
    modelo:      number;
    color:       string;
    placas:      string;
    serie:       string;
    extencionrc: null;
    avReporteId: number;
    adaptacion:  null;
}
