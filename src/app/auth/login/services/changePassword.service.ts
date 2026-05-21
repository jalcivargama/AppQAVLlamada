import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { newPassword } from '../interfaces/newPassword.interface';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ChangePasswordService {

  private http = inject(HttpClient);
    private baseUrl:string = environment.urlBase;


  public changeFirstPassword(data: newPassword):Observable<newPassword> {
    return this.http.post<newPassword>(`${this.baseUrl}api/usuarios/actualizarPassword`, data)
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
