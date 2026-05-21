import { Injectable, signal } from '@angular/core';
import { Permisos } from '../interfaces/permisos.interface';

@Injectable({
  providedIn: 'root'
})
export class PermisosPerfilService {
  //Ver opciones de obtener la ruta actual.

  private permisos = signal<Permisos[]>([]);
  private rutaActual = signal<string>('');

  constructor() { }

  setPermisos(permisoPerfil : string) {
    const permisosProcesados = this.procesarPermisos(permisoPerfil);
    this.permisos.set(permisosProcesados);
  }

  setRutaActual(ruta:string){
    this.rutaActual.set(ruta)
  }

  getRutaActual(): string{
    return this.rutaActual();
  }

  getPermisos(): Permisos[] {
    return this.permisos();
  }

  getPermisoPorRuta(ruta: string): Permisos | undefined {
    return this.permisos().find(permiso => permiso.ruta === ruta);
  }

  puedeCrear(ruta: string): boolean {
    return this.getPermisoPorRuta(ruta)?.alta ?? false;
  }

  puedeModificar(ruta: string): boolean {
    return this.getPermisoPorRuta(ruta)?.modificacion ?? false;
  }

  procesarPermisos(permisos: string): Permisos[]{
    return permisos.split('|').map(permiso => {
      const match = permiso.match(/RP:([\w-]+),A:(\d),M:(\d)/);
      return match ? {
        ruta: match[1],
        alta: match[2] === '1',
        modificacion: match[3] === '1'
      } : null;
    }).filter(Boolean) as Permisos[];
  }
}
