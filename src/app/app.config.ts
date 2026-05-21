import { ApplicationConfig, importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, RouterModule } from '@angular/router';

import { routes } from './app.routes';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withFetch, HTTP_INTERCEPTORS, withInterceptors } from '@angular/common/http';
import { JwtModule } from '@auth0/angular-jwt';
import { authInterceptor } from './services/auth.interceptor';
import { TranslateNoInterceptor } from './services/translate-no.interceptor';
import { environment } from '../environments/environment';
import * as CryptoJS from 'crypto-js';

const tokenGetter = () => {
  return CryptoJS.AES.decrypt(localStorage.getItem(environment.t) || '', environment.lls).toString(CryptoJS.enc.Utf8);
}

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true }), provideRouter(routes), provideAnimationsAsync(),
    importProvidersFrom(
      JwtModule.forRoot({
          config: {
              tokenGetter: tokenGetter,
              allowedDomains: ["localhost:4200"]
          },
      }),
      RouterModule.forRoot(routes, { useHash: true })
  ),
  provideHttpClient(withFetch()),
  provideHttpClient(withInterceptors([authInterceptor])),
  // { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  { provide: HTTP_INTERCEPTORS, useClass: TranslateNoInterceptor, multi: true }
]
};
