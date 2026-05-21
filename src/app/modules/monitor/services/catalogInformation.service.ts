import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { Observable, catchError, throwError } from 'rxjs';
import {  Responsables } from '../interfaces/responsableCatalog.interface';
import { Motivos } from '../interfaces/motivosCatalog.interface';
import { Conceptos } from '../interfaces/conceptoCatalog.interface';
import { MotivosNoSiniestro } from '../interfaces/motivoNoSiniestro.interface';
import { environment } from '../../../../environments/environment';
import { ConceptosCorreo } from '../interfaces/conceptosCorreo.interface';







@Injectable({
  providedIn: 'root'
})
export class CatalogInformationService {


  private http = inject(HttpClient)
  private baseUrl:string = environment.urlBase;


  public getResponsableAutorizacion():Observable<Responsables>{
    return this.http.get<Responsables>(`${this.baseUrl}catav/responsableaut`)
    .pipe(catchError(this.handleError));
  }

  public getMotivoAutorizacion():Observable<Motivos>{
    return this.http.get<Motivos>(`${this.baseUrl}catav/motivosautrech`)
    .pipe(catchError(this.handleError));
  }

  public getConcepto(clave:string):Observable<Conceptos>{
    return this.http.get<Conceptos>(`${this.baseUrl}catav/conceptosmotaut/${clave}`)
    .pipe(catchError(this.handleError));
  }

  public getMotivoNoSiniestro():Observable<MotivosNoSiniestro>{
    return this.http.get<MotivosNoSiniestro>(`${this.baseUrl}api/avmotivonosiniestro/motivo`)
    .pipe(catchError(this.handleError));
  }

  public getConceptoCorreo():Observable<ConceptosCorreo>{
    return this.http.get<ConceptosCorreo>(`${this.baseUrl}catav/conceptoscorreo`)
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
