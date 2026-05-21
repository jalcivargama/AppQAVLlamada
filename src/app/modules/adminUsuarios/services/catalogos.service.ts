import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Observable, catchError, throwError } from 'rxjs';
import { CatalogoOficina } from '../interfaces/catalogoOfna.interface';
import { CatalogoPerfiles } from '../interfaces/catalogoPerfiles.interface';

@Injectable({
  providedIn: 'root'
})
export class CatalogosService {

  private http = inject(HttpClient)
  private baseUrl: string = environment.urlBase;


  public getOficinas(): Observable<CatalogoOficina> {
    return this.http.get<CatalogoOficina>(`${this.baseUrl}catav/catsuc`)
      .pipe(catchError(this.handleError));
  }

  public getPerfiles(): Observable<CatalogoPerfiles>{
    return this.http.get<CatalogoPerfiles>(`${this.baseUrl}api/usuarios/perfiles`)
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
