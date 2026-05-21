import { Routes } from '@angular/router';
import { ReportComponent } from './modules/report/report.component';
import { LoginComponent } from './auth/login/login.component';
import { MonitorComponent } from './modules/monitor/monitor.component';
import { AdminUsuariosComponent } from './modules/adminUsuarios/adminUsuarios.component';
import { AuthGuard } from './services/auth.guard';
import { ConfiguracionComponent } from './modules/configuracion/configuracion.component';
import { PendientesComponent } from './modules/pendientes/pendientes.component';
import { ConsultaCobranzaComponent } from './modules/consultaCobranza/consultaCobranza.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    { path: 'report', component: ReportComponent, canActivate: [AuthGuard] },
    { path: 'cobranza', component: MonitorComponent, canActivate: [AuthGuard] },
    { path: 'usuarios', component: AdminUsuariosComponent, canActivate: [AuthGuard] },
    { path: 'configuracion', component: ConfiguracionComponent, canActivate: [AuthGuard]},
    { path: 'pendientes', component: PendientesComponent, canActivate: [AuthGuard]},
    { path: 'consulta', component: ConsultaCobranzaComponent, canActivate: [AuthGuard]},
    { path: '', redirectTo: '/login', pathMatch: 'full' }, // Ruta por defecto
    { path: '**', redirectTo: '/login', pathMatch: 'full' } // Ruta de comodín
];
