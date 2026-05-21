import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Observable, Subject, catchError, map, throwError } from 'rxjs';
import { SKIP_AUTHORIZATION_JWT } from './auth.interceptor';
import { AuthRequest, SessionToken } from '../interfaces/auth.interface';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import * as CryptoJS from 'crypto-js';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  user: any;
  stateAuthSubject = new Subject<any>();

   // 🔑 Clave y IV deben coincidir EXACTAMENTE con backend
  private key = CryptoJS.enc.Utf8.parse('1234567890ABCDEF');
  private iv = CryptoJS.enc.Utf8.parse('ABCDEF1234567890');

  constructor(
    private jwtHelper: JwtHelperService,
    private http: HttpClient,
    private router: Router,
    private dialog: MatDialog
  ) { }

  isAuthenticated(): boolean {
    const token = this.getToken();
    return !this.jwtHelper.isTokenExpired(token);
  }

  userData() {
    const token = this.getToken();
    if (token) {
      this.user = this.jwtHelper.decodeToken();
      return this.user;
    }
  }

  encrypt(value: string): string {
    const encrypted = CryptoJS.AES.encrypt(
      value,
      this.key,
      {
        iv: this.iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      }
    );
    return encrypted.toString();
  }

  login(auth: AuthRequest): Observable<SessionToken> {
    let headers = new HttpHeaders();
    headers = headers.set(SKIP_AUTHORIZATION_JWT, '1');
    return this.http.post<SessionToken>(`${environment.urlBase}login`, auth, { headers }).pipe(
      map((result: SessionToken) => {
        localStorage.setItem(environment.t, CryptoJS.AES.encrypt(result.body.token, environment.lls).toString());
        return result;
      }),
      catchError(this.handleError)
    );
  }

  logOut(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.dialog.closeAll();
      this.router.navigateByUrl('/login').then(() => {
        localStorage.removeItem('preguntas');
        localStorage.removeItem(environment.t);
        sessionStorage.clear();
        localStorage.getItem(environment.t) ? resolve(true) : reject(false);
      });
    });
  }

  sendStateAuth(status: any) {
    this.stateAuthSubject.next(status);
  }



  getToken() {
    return CryptoJS.AES.decrypt(localStorage.getItem(environment.t) || '', environment.lls).toString(CryptoJS.enc.Utf8);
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
}
