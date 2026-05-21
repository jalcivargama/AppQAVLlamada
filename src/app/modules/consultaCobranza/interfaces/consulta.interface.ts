export interface ConsultaReporte {
  msg:  string;
  body: BodyConsulta[];
}

export interface BodyConsulta {
  gestionId:              number;
  gcFechaRegistro:        Date;
  gcProcede:              string;
  gcTieneCobertura:       string;
  gcQuienAutoriza:        string;
  gcResponsable:          string;
  gcCoberturasAfectadas:  string;
  gcMotivo:               string;
  gcMotivoId:             number;
  gcMotivoSiniestro:      string;
  gcConceptoId:           number;
  gcConcepto:             string;
  gcCorreoGerente:        string;
  gcCorreoComercial:      string;
  gcCorreoCabina:         string;
  gcComentarios:          string;
  gcCostoNa:              string;
  gcUsuario:              string;
  gcResponsableId:        number;
  gcAsignacionId:         number;
  gcReporteId:            number;
  reporteId:              number;
  reporteSac:             string;
  reporteSise:            string;
  nombreAsegurado:        string;
  poliza:                 string;
  fechaOcurrido:          Date;
  origenCobranza:         string;
  inciso:                 string;
  quienReporto:           string;
  telefonoUno:            string;
  avDiaId:                number;
  estatusCorto:           string;
  usuarioGestionCobranza: string;
  oficina:                string;
  servicio:               string;
  agente:                 string;
  cobertura:              string;
  endoso:                 string;
}

