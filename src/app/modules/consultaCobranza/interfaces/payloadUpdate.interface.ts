export interface InfoUpdate {
  gestionId:             number;
  gcFechaRegistro:       Date;
  gcProcede:             string;
  gcTieneCobertura:      string;
  gcQuienAutoriza:       string;
  gcResponsable:         string;
  gcCoberturasAfectadas: string;
  gcMotivo:              string;
  gcMotivoId:            number;
  gcMotivoSiniestro:     string;
  gcConceptoId:          number;
  gcConcepto:            string;
  gcCorreoGerente:       string | null | undefined;
  gcCorreoComercial:     string | null | undefined;
  gcCorreoCabina:        string | null | undefined;
  gcComentarios:         string;
  gcCostoNa:             string;
  gcUsuario:             string;
  gcResponsableId:       number;
  gcAsignacionId:        number;
  gcReporteId:           number;
  reporteId:             number;
}
