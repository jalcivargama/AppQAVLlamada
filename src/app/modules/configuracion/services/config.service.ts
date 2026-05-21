import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { catchError, Observable, throwError } from 'rxjs';
import { BodyEstados, EstadosConfig } from '../interfaces/estados.interface';
import { Configuracion } from '../interfaces/configuracion.interface';
import { RequestForm, ResponseUpdate } from '../interfaces/request.interface';
import { EstadosUber, MunicipioUber } from '../interfaces/estados-uber.interface';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  private http = inject(HttpClient);
  private baseURL = environment.urlBase;

  getEstados():Observable<EstadosConfig>{
    return this.http.get<EstadosConfig>(`${this.baseURL}catav/config/estados`)
    .pipe(catchError(this.handleError));
  }

  actualizarDataTable(data: BodyEstados[]): Observable<BodyEstados[]> {
    return this.http.post<BodyEstados[]>(`${this.baseURL}catav/config/guardaconfigedo`, data)
    .pipe(catchError(this.handleError));
  }

  getConfiguracion():Observable<Configuracion>{
    return this.http.get<Configuracion>(`${this.baseURL}catav/config/monitor`)
    .pipe(catchError(this.handleError));
  }

  actuaizarConfiguracionForm(data: RequestForm[]): Observable<ResponseUpdate>{
    return this.http.post<ResponseUpdate>(`${this.baseURL}catav/config/guardaconfigmon`, data)
    .pipe(catchError(this.handleError));
  }

  getEstadosUber():Observable<EstadosUber>{
    return this.http.get<EstadosUber>(`${this.baseURL}testado/listaEstados`)
    .pipe(catchError(this.handleError));
  }

  getMunicipio(idEstado:string):Observable<MunicipioUber>{
    return this.http.get<MunicipioUber>(`${this.baseURL}testado/Municipio/${idEstado}`)
    .pipe(catchError(this.handleError));
  }

  putMunicipio(body:any):Observable<MunicipioUber>{
    return this.http.put<MunicipioUber>(`${this.baseURL}testado/actualizar-cobuber`, body)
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
