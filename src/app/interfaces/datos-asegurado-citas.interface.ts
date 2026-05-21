export interface DatosAseguradoCitas {
  asegurado:         string;
  coordenadasOrigen: string;
  estadoOrigen:      string;
  municipioOrigen:   string;
  calleOrigen:       string;
  refOrigen:         string;

  coordenadasDestino: string;
  estadoDestino:      string;
  municipioDestino:   string;
  calleDestino:       string;
  refDestino:         string;

  citaDatos: any
}
