export interface CorreoRequest {
  destinatarios:    string[];
  asunto:           string;
  reporteId:        number;
  asignacionId:     number;
  reporteSise:      string;
  usucab:           string;
  tipoAutorizacion: string;
  datosVariables:   string;
  adjuntos:         Adjunto[];
}

export interface Adjunto {
  adjuntoB64:    string;
  nombreArchivo: string;
}

