import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { PendienteCuestionarioComponent } from "../pendiente-cuestionario/pendiente-cuestionario.component";
import { PendienteLlamadaComponent } from "../pendiente-llamada/pendiente-llamada.component";
import { ReportService } from '../../../../services/report.service';
import { BodyLlamadas, PendientesLlamadas } from '../../interfaces/monitor-llamadas.interface';
import { MatButtonModule } from '@angular/material/button';
import { BodyCuestionario } from '../../interfaces/monitor-cuestionario.interface';
import { MatSnackBar } from '@angular/material/snack-bar';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-monitor-pendientes',
  standalone: true,
  imports: [
    MatTabsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    PendienteCuestionarioComponent,
    PendienteLlamadaComponent
],
  templateUrl: './monitor-pendientes.component.html',
  styleUrl: './monitor-pendientes.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitorPendientesComponent implements OnInit, OnDestroy {
  private reportService = inject(ReportService);
  private snackBar = inject(MatSnackBar);
  private refreshSubscription?: Subscription;

  public infoCuestionario = signal<BodyCuestionario[]>([]);
  public infoLlamadas = signal<BodyLlamadas[]>([]);
  public countdown = signal<number>(60);

  ngOnInit(): void {
    this.getPendientesCuestionario();
    this.getPendientesLlamadas();
    this.startAutoRefresh();
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  private startAutoRefresh(): void {
    // Crear un intervalo que se ejecuta cada segundo
    this.refreshSubscription = interval(1000).subscribe(() => {
      // Decrementar el contador
      this.countdown.set(this.countdown() - 1);

      // Si el contador llega a 0, refrescar datos y reiniciar contador
      if (this.countdown() === 0) {
        this.refreshData();
        this.countdown.set(60);
      }
    });
  }

  getPendientesCuestionario(){
    this.reportService.getPendingSurveys().subscribe({
      next: (response) => {
        console.log('Pendientes Cuestionario:', response);
        this.infoCuestionario.set(response.body);
      },
      error: (error) => {
        console.error('Error al obtener pendientes de cuestionario:', error);
        this.snackBar.open('Error al obtener pendientes de cuestionario', 'Cerrar', {
          duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar']
        });
      }
    })
  }

  getPendientesLlamadas(){
    this.reportService.getCallsAmelia().subscribe({
      next: (response) => {
        console.log('Pendientes Llamadas:', response);
        this.infoLlamadas.set(response.body);
      },
      error: (error) => {
        console.error('Error al obtener pendientes de llamadas:', error);
        this.snackBar.open('Error al obtener pendientes de llamadas', 'Cerrar', {
          duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar']
        });
      }
    })
  }

  refreshData(){
    this.snackBar.open('Actualizando datos...', 'Cerrar', {
      duration: 4000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['info-snackbar', 'custom-snackbar']
    });
    this.getPendientesCuestionario();
    this.getPendientesLlamadas();
    // Reiniciar el contador cuando se actualiza manualmente
    this.countdown.set(60);
  }
}
