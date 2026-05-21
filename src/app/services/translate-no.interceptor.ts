import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class TranslateNoInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      tap(event => {
        if (event instanceof HttpResponse) {
          const parser = new DOMParser();
          const doc = parser.parseFromString(event.body, 'text/html');
          const elements = doc.querySelectorAll('*');
          elements.forEach(element => {
            element.setAttribute('translate', 'no');
          });
          event = event.clone({ body: doc.documentElement.outerHTML });
        }
      })
    );
  }
}
