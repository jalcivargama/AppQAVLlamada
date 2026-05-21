import { AfterViewInit, ChangeDetectionStrategy, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { ToolbarComponent } from '../../shared/navbar/toolbar/toolbar.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { SnavService } from '../../services/snav/snav.service';
import { FlexLayoutModule } from '@angular/flex-layout';
import { ReportTableComponent } from "./components/reportTable/reportTable.component";
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DetailReportComponent } from "./components/detailReport/detailReport.component";
import { FormCobranzaComponent } from "./components/formCobranza/formCobranza.component";
import { ButtonsComponent } from "./components/buttons/buttons.component";
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { FooterComponent } from "../../shared/footer/footer.component";
import { Permisos } from '../../interfaces/permisos.interface';
import { PermisosPerfilService } from '../../services/permisosPerfil.service';


@Component({
  selector: 'app-monitor',
  standalone: true,
  imports: [
    MatSidenavModule,
    MatListModule,
    ToolbarComponent,
    MatToolbarModule,
    MatIconModule,
    FlexLayoutModule,
    ReportTableComponent,
    RouterModule,
    MatFormFieldModule,
    FooterComponent
],
  templateUrl: './monitor.component.html',
  styleUrl: './monitor.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitorComponent implements  OnInit ,AfterViewInit{
  private auth = inject(AuthService)
  private snavService = inject(SnavService)
  private permisosService = inject(PermisosPerfilService)
  pantallasAutorizadas: Permisos[] = [];
  version: string = environment.version;
  usuarioCabina: string = '';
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
    this.setPantallasMenu();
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
      nombre: match?.nombre || p.ruta, // nombre por defecto si no lo encuentra
      id: match?.id ?? 9999
    };
  })
  .sort((a,b) => a.id - b.id)
  }

  ngAfterViewInit(): void {
    this.snavService.setSnav(this.snav);
  }
}
