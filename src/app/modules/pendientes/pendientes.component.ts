import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { ToolbarComponent } from '../../shared/navbar/toolbar/toolbar.component';
import { FooterComponent } from '../../shared/footer/footer.component';
import { RouterModule } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
import { SnavService } from '../../services/snav/snav.service';
import { MonitorPendientesComponent } from "./components/monitor-pendientes/monitor-pendientes.component";
import { Permisos } from '../../interfaces/permisos.interface';
import { PermisosPerfilService } from '../../services/permisosPerfil.service';

@Component({
  selector: 'app-pendientes',
  standalone: true,
  imports: [
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    CommonModule,
    ToolbarComponent,
    FooterComponent,
    RouterModule,
    MonitorPendientesComponent
],
  templateUrl: './pendientes.component.html',
  styleUrl: './pendientes.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PendientesComponent implements OnInit, AfterViewInit{
  private auth = inject(AuthService)
  private snavService = inject(SnavService)

  version: string = environment.version;
  usuarioCabina: string = '';

  private permisosService = inject(PermisosPerfilService)
    pantallasAutorizadas: Permisos[] = [];
    pantallasMenu: Permisos[] = [];
    iconosPantallas = [
      {
        ruta: 'report',
        icon: 'phone_callback',
        nombre: 'Toma de llamada',
        id: 1
      },
      {
        ruta: 'cobranza',
        icon: 'attach_money',
        nombre: 'Monitor cobranza',
        id: 2
      },
      {
        ruta: 'usuarios',
        icon: 'person',
        nombre: 'Administración usuarios',
        id: 4
      },
      {
        ruta: 'configuracion',
        icon: 'settings',
        nombre: 'Configuración de herramientas',
        id: 6
      },
      {
        ruta: 'consulta',
        icon: 'manage_search',
        nombre: 'Reverso Cobranza',
        id: 3
      },
      {
        ruta: 'pendientes',
        icon: 'move_to_inbox',
        nombre:'Monitor pendientes',
        id: 5
      },
    ]


  @ViewChild('snav') snav!: MatSidenav;

  ngOnInit(): void {
    this.usuarioCabina = this.auth.userData().sub.toUpperCase();
    this.setPantallasMenu()
  }

  ngAfterViewInit(): void {
    this.snavService.setSnav(this.snav);
  }
  setPantallasMenu(){
    this.pantallasAutorizadas = this.permisosService.getPermisos()
    console.log('Pantallas permitidas:',this.permisosService.getPermisos())
      // Tu lista final con pantallas autorizadas + datos de iconos
    this.pantallasMenu = this.pantallasAutorizadas.map(p => {
    // Buscamos el objeto de iconosPantallas que coincida con la ruta
    const match = this.iconosPantallas.find(i => i.ruta === p.ruta);
    return {
      ...p,                       // conserva las propiedades alta/modificacion
      icon: match?.icon || 'help', // ícono por defecto si no lo encuentra
      nombre: match?.nombre || p.ruta,
      id: match?.id ?? 9999
    };
  })
  .sort((a,b) => a.id - b.id)
  }

}
