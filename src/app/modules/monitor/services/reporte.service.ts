import { HttpClient, HttpErrorResponse,  } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { catchError, Observable, throwError } from 'rxjs';
import { DataMonitor } from '../interfaces/reporteMonitor.interface';
import { dataUpdate } from '../interfaces/datosActualizacionRevision.interface';
import { DataCar } from '../interfaces/dataCar.interface';
import { Payload } from '../interfaces/payload.interface';
import { environment } from '../../../../environments/environment';
import { CorreoRequest } from '../interfaces/correoData.interface';
import { BitacoraResponse } from '../interfaces/bitacoraGet.interface';
import { BitacoraRequest } from '../interfaces/bitacoraRequest.interface';
import { CambioPolizaRequest } from '../interfaces/cambioPolizaRequest.interface';



@Injectable({
  providedIn: 'root',
})
export class ReporteService {
  private http = inject(HttpClient);
  private baseUrl: string = environment.urlBase;

  public getBitacora(idReporte: string, idBeneficio:string): Observable<BitacoraResponse>{
    return this.http.get<BitacoraResponse>(`${this.baseUrl}bitacora/mostrar?idReporte=${idReporte}&idServicio=${idBeneficio}`)
      .pipe(catchError(this.handleError));
  }

  public postBitacora(paylod: any):Observable<BitacoraRequest>{
    return this.http.post<BitacoraRequest>(`${this.baseUrl}bitacora/guardar`, paylod)
      .pipe(catchError(this.handleError));

  }
  public getReporte(): Observable<DataMonitor> {
    return this.http
      .get<DataMonitor>(`${this.baseUrl}avdia/monitorcobranza`)
      .pipe(catchError(this.handleError));
  }

  public getDataCar(reporteId: number): Observable<DataCar> {
    return this.http
      .get<DataCar>(`${this.baseUrl}avdia/vehiculos/${reporteId}`)
      .pipe(catchError(this.handleError));
  }

  public postDatosRevision(data: dataUpdate): Observable<dataUpdate> {
    return this.http
      .post<dataUpdate>(
        `${this.baseUrl}avdia/monitorcobranza/${data.ID}/${data.ususarioGestion}/${data.accion}`,
        ''
      )
      .pipe(catchError(this.handleError));
  }

  public postFormularioCobranza(body: Payload): Observable<any> {
    return this.http
      .post<Payload>(`${this.baseUrl}api/avgestioncobranza`, body)
      .pipe(catchError(this.handleError));
  }

  public sendEmail(emailPayload: CorreoRequest): Observable<any> {
    return this.http
      .post<CorreoRequest>(`${this.baseUrl}monitor/sendmailautoriza `, emailPayload)
      .pipe(catchError(this.handleError));

  }

  public cambioPoliza(data: CambioPolizaRequest): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}api/reportes/actualizapoliza`, data)
    .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    if (error.status === 0) {
      console.log('An error occurred:', error.error);
    } else {
      console.log(`Backend returned code ${error.status}, body:`, error.error);
    }

    const errorMessage = error.error ?? 'An error occurred';

    return throwError(() => new Error(errorMessage));
  }
}
