export interface DataMonitor {
    msg:  string;
    body: Body[];
}

export interface Body {
    reporteId:              number;
      beneficioId:            number;
      asignacionId:           number;
      citaId:                 number;
      cobranzaId:             number;
      estadoId:               number;
      tipoServicio:           string;
      avPlus:                 string;
      rem:                    string;
      servicio:               string;
      agente:                 string;
      gerente:                string;
      oficina:                null;
      cobertura:              string;
      asegurado:              string;
      reporte:                string;
      usuarioGestion:         null;
      estatusServicio:        string;
      estatusCorto:           string;
      fechaPorConfirmar:      null;
      fechaPendiente:         null;
      fechaAlta:              Date;
      fechaReporte:           Date;
      id:                     number;
      usuarioGestionCobranza: string;
      inicioGestionCobranza:  Date;
      reportesac:             string;
      reportesise:            string;
      poliza:                 string;
      inciso:                 string;
      quienReporto:           string;
      fechaOcurrido:          Date;
      paquete:                string;
      comoOcurrioUnoEvento:   string;
      polizaestatus:          string;
      proveedoravqemi:        string;
      fechaReporte2:          string;
      fechaReporte3:          string;
      tpoliTatus:             TpoliTatus[];
}

export interface TpoliTatus {
  idPoliza:        string;
  color:           string;
  mensaje:         string;
  generaDi:        null;
  idDatadicCuenta: null;
}
