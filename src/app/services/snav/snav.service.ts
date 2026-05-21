import { Injectable } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SnavService {

  constructor() { }

  private snavSubject = new Subject<MatSidenav>();

  setSnav(snav: MatSidenav) {
    this.snavSubject.next(snav);
  }

  getSnav() {
    return this.snavSubject.asObservable();
  }
}
