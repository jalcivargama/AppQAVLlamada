import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, inject, OnInit, ViewChild } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule } from '@angular/router';
import { FooterComponent } from '../../shared/footer/footer.component';
import { ToolbarComponent } from '../../shared/navbar/toolbar/toolbar.component';
import { ReportTableComponent } from '../monitor/components/reportTable/reportTable.component';
import { AuthService } from '../../services/auth.service';
import { SnavService } from '../../services/snav/snav.service';
import { environment } from '../../../environments/environment';
import { FormConfiguracionComponent } from "./components/form-configuracion/form-configuracion.component";
import { Permisos } from '../../interfaces/permisos.interface';
import { PermisosPerfilService } from '../../services/permisosPerfil.service';


@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [
    MatSidenavModule,
    MatListModule,
    ToolbarComponent,
    MatToolbarModule,
    MatIconModule,
    FlexLayoutModule,
    RouterModule,
    MatFormFieldModule,
    FooterComponent,
    FormConfiguracionComponent
],
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfiguracionComponent implements OnInit ,AfterViewInit{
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
    this.setPantallasMenu();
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
      nombre: match?.nombre || p.ruta, // nombre por defecto si no lo encuentra
      id: match?.id ?? 9999
    };
  })
  .sort((a,b) => a.id - b.id);
  }
}
