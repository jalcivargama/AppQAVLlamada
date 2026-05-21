import { inject, Injectable } from "@angular/core";
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpHandlerFn, HttpInterceptor, HttpInterceptorFn, HttpRequest } from "@angular/common/http";
import { Observable, catchError, map, throwError } from "rxjs";
import { AuthService } from "./auth.service";

export const SKIP_AUTHORIZATION_JWT = 'X-Skip-Authorization-Qualitas';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!authService.isAuthenticated()) {
      authService.logOut();
    }
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        authService.logOut();
      }
      return throwError(error);
    })
  );
};

// @Injectable()
// export class AuthInterceptor implements HttpInterceptor {

//     constructor(private auth: AuthService) {}
//     intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

//         const token = this.auth.getToken();
//         if (token) {
//             req = req.clone({
//                 setHeaders: {
//                     Authorization: `Bearer ${token}`
//                 }
//             });

//             // Verifica si el token ha expirado
//             if (this.auth.isAuthenticated() === false) {
//                 this.auth.logOut();
//             }
//         }
//         return next.handle(req).pipe(
//             catchError((error: HttpErrorResponse) => {
//                 console.log(error);
//                 if (error.status === 401) {
//                   // Token ha expirado o no es válido
//                   this.auth.logOut();
//                 }
//                 return throwError(error);
//             })
//             // map((event: HttpEvent<any>) => {
//             //     return event;
//             // })
//         );
//     }
// }