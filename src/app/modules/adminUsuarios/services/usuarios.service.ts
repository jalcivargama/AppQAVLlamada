import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { catchError, Observable, throwError } from 'rxjs';
import { CrearUsuario } from '../interfaces/altaUsuario.interface';
import { UsuariosTable } from '../interfaces/usuariosTable.interface';
import { SingleUser } from '../interfaces/singleUsuario.inteface';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private http = inject(HttpClient);
  private baseUrl:string = environment.urlBase;




  public getUsuarios():Observable<UsuariosTable>{
    return this.http.get<UsuariosTable>(`${this.baseUrl}api/usuarios`)
      .pipe(catchError(this.handleError));
  }

  public createUser(body: CrearUsuario): Observable<CrearUsuario> {
    return this.http.post<CrearUsuario>(`${this.baseUrl}api/usuarios/crear`, body)
      .pipe(catchError(this.handleError));
  }


  public getUserById(id: string): Observable<SingleUser> {

    if(!id) return throwError(() => new Error('No se ha proporcionado un id'));

      return this.http.get<SingleUser>(`${this.baseUrl}api/usuarios/${id}`)
      .pipe(catchError(this.handleError));

  }

  public updateUserById(id:number, data: CrearUsuario): Observable<CrearUsuario>{
    return this.http.put<CrearUsuario>(`${this.baseUrl}api/usuarios/${id}`, data)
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
