import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import * as CryptoJS from 'crypto-js';
import { SKIP_AUTHORIZATION_JWT } from './auth.interceptor';
import { ReportCreateRequest, ReportResponse, ReportCreateResponse, StateResponse, MunicipalityResponse, ColonyResponse, InsurancePolicyRequest, InsurancePolicyResponse, QuestionRequest, QuestionResponse, VinRequest, VinResponse, CatalogResponse, ColorResponse, RenewedInsurancePolicyRequest, EdoPobRequest, EdoPobResponse, PhoneMITELResponse, CoordinatesWARequest, CoordinatesWAResponse, TonnageResponse } from '../interfaces/report.interface';
import { Cuestionario } from '../interfaces/cuestionario.interface';
import { MatDialogRef } from '@angular/material/dialog';
import { PendientesLlamadas } from '../modules/pendientes/interfaces/monitor-llamadas.interface';
import { PendientesCuestionario } from '../modules/pendientes/interfaces/monitor-cuestionario.interface';
import { OrganismoCFE } from '../interfaces/organismoCFE.interface';
import { OrganismoPEMEX } from '../interfaces/organismoPEMEX.interface';
import { TipoUnidadPEMEX } from '../interfaces/tipoUnidadPemex.interface';
import { ClasePemex } from '../interfaces/clasePEMEX.interface';
import { MotivosLlamada } from '../interfaces/motivoLlamadas.interface';
import { CatalogoCancelacionLlamada } from '../interfaces/motivoCancelacion.interface';
import { AltaLlamada } from '../interfaces/alta-llamada-payload.interface';
import { ResponseAltaLlamada } from '../interfaces/response-alta-llamada.interface';
import { HistorialReporte } from '../interfaces/historialReporte.interface';
import { StatusReportResponse } from '../interfaces/response-status-report.interface';

@Injectable({
  providedIn: 'root'
})
export class
ReportService {

  public reportPendiente = signal<any | null>(null);
  public reportSP = signal<any | null>(null);
  public callPendiente = signal<any | null>(null);
  private dialogRef!: MatDialogRef<any>;

  constructor(private http: HttpClient) { }

  emitirReporteSP(report:any){
    this.reportSP.set(report);
    this.reportPendiente.set(null);
    this.callPendiente.set(null);
  }

  emitirReporte(report: any){
    this.reportPendiente.set(report);
    this.callPendiente.set(null);
    this.reportSP.set(null);
  }

  emitirLlamada(call: any){
    this.callPendiente.set(call);
    this.reportPendiente.set(null);
    this.reportSP.set(null);
  }

  setDialogRef(ref: MatDialogRef<any>) {
    this.dialogRef = ref;
  }

  getDialogRef(): MatDialogRef<any> {
    return this.dialogRef;
  }

  getCuestionario(tipoPregunta:string, idMunicipio?:string):Observable<Cuestionario>{
    return this.http.get<Cuestionario>(`${environment.urlBase}cuestionario/preguntas/${tipoPregunta}/${idMunicipio}`)
    .pipe(catchError(this.handleError));
  }

  getReport(params: any): Observable<ReportResponse>{
    return this.http.get<ReportResponse>(
      `${environment.urlBase}sise/reporte/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  postReport(body?: ReportCreateRequest): Observable<ReportCreateResponse>{
    return this.http.post<ReportCreateResponse>(
      `${environment.urlBase}sise/altareporte`,
      body,
      {
        headers: this.getHeaders()
      }
    );
  }

  updateReport(params: string, body: ReportCreateRequest): Observable<ReportCreateResponse>{
    return this.http.put<ReportCreateResponse>(
      `${environment.urlBase}api/reportes/${params}`,
      body,
      {
        headers: this.getHeaders()
      }
    );
  }

  getRenewedInsurancePolicy(body: RenewedInsurancePolicyRequest): Observable<InsurancePolicyResponse>{
    return this.http.post<InsurancePolicyResponse>(
      `${environment.urlBase}sise/ultimapolizavigente`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getInsurancePolicy(body: InsurancePolicyRequest): Observable<InsurancePolicyResponse>{
    return this.http.post<InsurancePolicyResponse>(
      `${environment.urlBase}sise/edocta`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }
  getInsurancePolicyLocal(body: InsurancePolicyRequest): Observable<InsurancePolicyResponse>{
    return this.http.post<InsurancePolicyResponse>(
      `${environment.urlBase}sise/edoctalocal`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getStates(params: any): Observable<StateResponse> {
    return this.http.get<StateResponse>(
      `${environment.urlBase}catav/estado/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getMunicipalities(params: string, params2: string): Observable<MunicipalityResponse> {
    return this.http.get<MunicipalityResponse>(
      `${environment.urlBase}catav/municipio/${params}/${params2}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getColonies(params: string, params2: string): Observable<ColonyResponse> {
    return this.http.get<ColonyResponse>(
      `${environment.urlBase}catav/catcolonia/${params}/${params2}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getInsurancePolicyByVin(body: VinRequest): Observable<VinResponse>{
    return this.http.post<VinResponse>(
      `${environment.urlBase}sise/consultaserie`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getColor(params: string): Observable<ColorResponse>{
    return this.http.get<ColorResponse>(
      `${environment.urlBase}catav/catcolor/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getQuestions(body: QuestionRequest): Observable<QuestionResponse>{
    return this.http.post<QuestionResponse>(
      `${environment.urlBase}cuestionario/pregunta`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getCatalog(params: string): Observable<CatalogResponse>{
    return this.http.get<CatalogResponse>(
      `${environment.urlBase}${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getQuestion(params: string, params2: string, params3: string): Observable<QuestionResponse>{
    return this.http.get<QuestionResponse>(
      `${environment.urlBase}catav/cuestionario/${params}?idPregunta=${params2}&clasificacion=${params3}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  putQuestion(body: QuestionRequest): Observable<QuestionResponse>{
    return this.http.put<QuestionResponse>(
      `${environment.urlBase}cuestionario/actualizar-cuestionario-reporte`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getAllQuestions(params: string): Observable<QuestionResponse>{
    return this.http.get<QuestionResponse>(
      `${environment.urlBase}catav/cuestionario/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getEdoPob(body: EdoPobRequest): Observable<EdoPobResponse>{
    return this.http.post<EdoPobResponse>(
      `${environment.urlBase}catav/homologa`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getPhoneMITEL(params: string): Observable<PhoneMITELResponse>{
    return this.http.get<PhoneMITELResponse>(
      `${environment.urlBase}sise/consultanumero/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getStatusReport(report:string):Observable<StatusReportResponse> {
    return this.http.get<StatusReportResponse>(
      `${environment.urlBase}sise/reportEstatus/${report}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  postNumberWA(body: CoordinatesWARequest): Observable<CoordinatesWAResponse>{
    return this.http.post<CoordinatesWAResponse>(
      `${environment.urlBase}wapp/sendwapp`,
      body,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getCoordinatesFromWA(params: string): Observable<CoordinatesWAResponse>{
    return this.http.get<CoordinatesWAResponse>(
      `${environment.urlBase}wapp/coordenadas/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getTonnage(params: string): Observable<TonnageResponse>{
    return this.http.get<TonnageResponse>(
      `${environment.urlBase}catav/catton/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getTonnages(): Observable<TonnageResponse>{
    return this.http.get<TonnageResponse>(
      `${environment.urlBase}catav/catton`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getPendingSurveys(): Observable<PendientesCuestionario>{
    return this.http.get<PendientesCuestionario>(
      `${environment.urlBase}monitor/monitorcuestionario`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getCallsAmelia(): Observable<PendientesLlamadas>{
    return this.http.get<PendientesLlamadas>(
      `${environment.urlBase}monitor/monitorLlamadas`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getCallAmelia(params: string): Observable<ReportResponse>{
    return this.http.get<ReportResponse>(
      `${environment.urlBase}monitor/llamada/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getReportsWithoutPolicy(): Observable<ReportResponse>{
    return this.http.get<ReportResponse>(
      `${environment.urlBase}monitor/monitorsinpoliza`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  putBlockCall(params: string, params2: string): Observable<ReportResponse>{
    return this.http.put<ReportResponse>(
      `${environment.urlBase}monitor/bloqueamonitorLlamadas/${params}/${params2}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  putBlockReport(params: string, params2: string): Observable<ReportResponse>{
    return this.http.put<ReportResponse>(
      `${environment.urlBase}monitor/bloqueamonitorAvdia/${params}/${params2}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getCallAmeliaFromMITEL(params: string): Observable<ReportResponse>{
    return this.http.get<ReportResponse>(
      `${environment.urlBase}monitor/getdatosllamada/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getReportFromMITEL(params: string): Observable<ReportResponse>{
    return this.http.get<ReportResponse>(
      `${environment.urlBase}monitor/getReporte/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getQuestionsByReport(params: string): Observable<QuestionResponse>{
    return this.http.get<QuestionResponse>(
      `${environment.urlBase}catav/cuestionario/${params}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getOrganismosCFE(): Observable<OrganismoCFE>{
    return this.http.get<OrganismoCFE>(`${environment.urlBase}catav/catorgcfe`, {headers: this.getHeaders()})
      .pipe(
        catchError(this.handleError)
      )
  }
  getOrganismosPEMEX(): Observable<OrganismoPEMEX>{
    return this.http.get<OrganismoPEMEX>(`${environment.urlBase}catav/catorgpemex`, {headers: this.getHeaders()})
      .pipe(
        catchError(this.handleError)
      )
  }
  getTipoUnidadPEMEX(): Observable<TipoUnidadPEMEX>{
    return this.http.get<TipoUnidadPEMEX>(`${environment.urlBase}catav/cattipounipemex`, {headers: this.getHeaders()})
      .pipe(
        catchError(this.handleError)
      )
  }
  getClasePEMEX(): Observable<ClasePemex>{
    return this.http.get<ClasePemex>(`${environment.urlBase}catav/catclasepemex`, {headers: this.getHeaders()})
      .pipe(
        catchError(this.handleError)
      )
  }

  postNubecita(report: string): Observable<any>{
    return this.http.post<any>(`${environment.urlBase}sise/generasise/25${report}`,{}, {headers: this.getHeaders()})
    .pipe(
      catchError(this.handleError)
    )
  }

  getHistorialReporte(id:number):Observable <HistorialReporte>{
    return this.http.get<HistorialReporte>(`${environment.urlBase}api/avgestioncobranza/HisMovimientos/${id}`, {headers: this.getHeaders()})
      .pipe(
        catchError(this.handleError)
      )
  }
  handleError(error: any) {
    const errorMessage = error.message
      ? error.message : error.status
      ? `${error.message} - ${error.status}` : 'Server error';
    return throwError({
      status: error.status,
      message: errorMessage
    });
  }

  private getHeaders() {
    const token = CryptoJS.AES.decrypt(localStorage.getItem(environment.t) || '', environment.lls).toString(CryptoJS.enc.Utf8);
    return new HttpHeaders().set(SKIP_AUTHORIZATION_JWT, '1').set('Authorization', `Bearer ${token}`).set('Content-Type', 'application/json');
  }

  getLlamadas(idReporte: number): Observable<any>{
    return this.http.get<any>(`${environment.urlBase}llamada/llamadas/${idReporte}`)
    .pipe(catchError(this.handleError))
  }
  getCatalogoMotivoLlamada(): Observable<MotivosLlamada>{
    return this.http.get<MotivosLlamada>(`${environment.urlBase}llamada/catmotivollamada`)
    .pipe(catchError(this.handleError))
  }
  getCatalogoMotivoCancelaLlamada(): Observable<CatalogoCancelacionLlamada>{
    return this.http.get<CatalogoCancelacionLlamada>(`${environment.urlBase}llamada/catmotivocancela/04`)
    .pipe(catchError(this.handleError))
  }

  postAltaLlamada(payload: AltaLlamada):Observable<ResponseAltaLlamada>{
    return this.http.post<ResponseAltaLlamada>(`${environment.urlBase}llamada/altallamada`, payload)
    .pipe(catchError(this.handleError))
  }

  getReportesByExt(ext: string): Observable<any>{
    return this.http.get<any>(`${environment.urlBase}monitor/orquestador?criterio=${ext}`)
    .pipe(catchError(this.handleError))
  }

  deleteReport(idReporte:string): Observable<any>{
    return this.http.delete<any>(`${environment.urlBase}monitor/cancelar/${idReporte}`)
    .pipe(catchError(this.handleError))
  }
}
