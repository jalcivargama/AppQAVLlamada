import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';
import { PermisosPerfilService } from './permisosPerfil.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private auth: AuthService, private router: Router, private permisoService: PermisosPerfilService) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Verificar si el usuario está autenticado
    if (!this.auth.isAuthenticated()) {
      console.log('Usuario no autenticado, redirigiendo al login...');
      this.auth.logOut();
      this.router.navigate(['/login']);
      return false;
    }

    // Obtener permisos del usuario desde el JWT
    const permisosPerfil = this.auth.userData().permisos;
    console.log('Permisos del usuario:', permisosPerfil);

    // Guardar permisos en PermisoService
    this.permisoService.setPermisos(permisosPerfil);

    // Extraer la ruta actual
    const rutaActual = state.url.split('/')[1];

    console.log('Ruta desde el AuthGuard: ',rutaActual)
    this.permisoService.setRutaActual(rutaActual);

    // Verificar acceso a la ruta actual
    if (this.permisoService.getPermisoPorRuta(rutaActual)) {
      return true; // Acceso permitido
    } else {
      console.log(`Acceso denegado a ${rutaActual}`);
      const primeraRutaPermitida = this.permisoService.getPermisos()[0]?.ruta || '/login';
      this.router.navigate([primeraRutaPermitida]);
      return false;
    }
  }
}