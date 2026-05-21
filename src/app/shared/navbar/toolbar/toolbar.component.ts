import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { SnavService } from '../../../services/snav/snav.service';
import { MatSidenav } from '@angular/material/sidenav';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { environment } from '../../../../environments/environment';
import { PermisosPerfilService } from '../../../services/permisosPerfil.service';
import {MatBadgeModule} from '@angular/material/badge';
import { MatDialog } from '@angular/material/dialog';
import { ModalPendientesComponent } from '../../modal-pendientes/modal-pendientes.component';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatChipsModule, CommonModule, MatCardModule, RouterModule, MatBadgeModule],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
  providers: []
})
export class ToolbarComponent implements OnInit{

  dialog = inject(MatDialog);
  private snav!: MatSidenav;
  fechaActual: Date = new Date();
  interval: any;
  nombre: string = '';
  rol: string = '';
  rutaActual: string = '';

  constructor(private snavService: SnavService, private auth: AuthService, private router: Router, private permisosPerfil: PermisosPerfilService) {}

  ngOnInit() {
    this.snavService.getSnav().subscribe(snav => {
      this.snav = snav;
    });

    const userData = this.auth.userData(); // Guarda el resultado en una variable
    if (userData) {
      this.nombre = userData.nombre.toUpperCase();
    } else {
      this.nombre = 'INVITADO'; // Un valor por defecto para evitar errores
    }

    this.rol = userData?.perfil || 'SIN PERFIL'; // Usa `?` para evitar errores

    this.startClock();

    this.rutaActual = this.permisosPerfil.getRutaActual();
    console.log(this.rutaActual);
  }

  ngOnDestroy(): void {
   this.clearClock();
   this.rutaActual = ''
  }

  openDialogPendientes(): void {
    const dialogRef = this.dialog.open(ModalPendientesComponent, {
      width: '80%',
      maxWidth: '100%',
      height: 'auto',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Pendientes cerrados', result)
    })
  }

  startClock(): void {
    this.interval = setInterval(() => {
      this.fechaActual = new Date();
    }, 1000);
  }

  private clearClock(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  snavToggle() {
    if (this.snav) {
      this.snav.toggle();
      console.log(this.snav);
    }
    else {
      console.error('Sidenav no inicializado.');
    }
  }

  getInitials(name: string): string {
    if (!name) return ''; // Evita errores con valores undefined o vacíos
    const names = name.trim().split(' ');
    if (names.length === 1) {
      return names[0][0].toUpperCase(); // Solo la primera letra si no hay apellido
    }
    return (names[0][0] + names[1][0]).toUpperCase();
  }

  signOut() {
    this.auth.logOut();
  }

}
