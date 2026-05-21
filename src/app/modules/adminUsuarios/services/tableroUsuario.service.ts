import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TabService {
  private tabIndex = new BehaviorSubject<number>(0);
  private idUsuario = new BehaviorSubject<string>('');
  tabIndex$ = this.tabIndex.asObservable();
  idUsuario$ = this.idUsuario.asObservable();

  cambiarTab(index: number, id?:string) {
    console.log('Cambiando tab:', index);
    this.tabIndex.next(index);
    this.idUsuario.next(id || '');
  }

}
