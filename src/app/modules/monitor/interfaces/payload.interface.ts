export interface Payload {
    asignacionId: number;
    coberturasAfectadas: string;
    comentarios: string;
    concepto: string;
    conceptoId: number;
    correoCabina: string;
    correoComercial: string;
    correoGerente: string;
    costoNa: string;
    fechaRegistro: Date;  // Puedes usar `null` si no hay valor
    motivo: string;
    motivoId: number;
    motivoSiniestro: string;
    procede: string;
    quienAutoriza: string;
    reporteId: number;
    responsable: string;
    responsableId: number;
    tieneCobertura: string;
    usuario: string;
  }
