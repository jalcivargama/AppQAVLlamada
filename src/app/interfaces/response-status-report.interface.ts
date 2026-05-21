export interface StatusReportResponse {
  msg:  string;
  body: Body[];
}

export interface Body {
  estatusCorto:    string;
  reporteId:       number;
  estatusServicio: string;
}
