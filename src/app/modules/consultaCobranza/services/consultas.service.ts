import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { catchError, Observable, throwError } from 'rxjs';
import { ConsultaReporte } from '../interfaces/consulta.interface';

@Injectable({
  providedIn: 'root',
})
export class ConsultasService {
  private http = inject(HttpClient);
  private baseURL = environment.urlBase;

  public getDatosByReporte(reporte: string): Observable<ConsultaReporte> {
    return this.http
      .get<ConsultaReporte>(`${this.baseURL}api/avgestioncobranza/filtro/${reporte}`)
      .pipe(catchError(this.handleError));
  }

  public updateGestionCobranza(data: any): Observable<any> {
    return this.http.put<any>(`${this.baseURL}api/avgestioncobranza`, data)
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
