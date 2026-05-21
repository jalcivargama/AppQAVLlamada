import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { PendienteCuestionarioComponent } from "./components/pendiente-cuestionario/pendiente-cuestionario.component";
import { ReportPendiente } from '../../interfaces/report-pendiente.interface';
import { ReportService } from '../../services/report.service';
import { PendienteLlamadaComponent } from "./components/pendiente-llamada/pendiente-llamada.component";
import { llamadaPendiente } from '../../interfaces/llamada-pendiente.interface';
// import { PendienteSinPolizaComponent } from './components/pendiente-sin-poliza/pendiente-sin-poliza.component';
import { ReportResponse } from '../../interfaces/report.interface';
import { MatSnackBar } from '@angular/material/snack-bar';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-modal-pendientes',
  standalone: true,
  imports: [
    MatDialogModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    PendienteCuestionarioComponent,
    PendienteLlamadaComponent,
    // PendienteSinPolizaComponent,
    MatTableModule
],
  templateUrl: './modal-pendientes.component.html',
  styleUrl: './modal-pendientes.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalPendientesComponent implements OnInit {
  private reportService = inject(ReportService)
  private dialogRef = inject(MatDialogRef<ModalPendientesComponent>)
  private snackBar = inject(MatSnackBar);
  //aqui tenemos que consumir la información de los reportes pendientes, para llamadas y cuestionarios.
  public infoCuestionario: any = [];
  public infoLlamadas: any = [];
  // public reportesSinPoliza: any = [];
  private intervalId!: any;
  private subscription!: Subscription;
  columnasMostradas: string[] = ['reporte', 'quienReporta', 'gestiona', 'tiempo'];

  ngOnInit() {
    this.getPendingSurveys();
    this.getCallsAmelia();
    // this.getReportsWithoutPolicy();

    this.subscription = interval(60000).subscribe(() => {
      this.getPendingSurveys();
      this.getCallsAmelia();
      // this.getReportsWithoutPolicy();
    });

    // this.intervalId = setInterval(() => {
    //   this.getPendingSurveys();
    //   this.getCallsAmelia();
    //   this.getReportsWithoutPolicy();
    // }, 60000);
  }

  ngOnDestroy(): void {
    // clearInterval(this.intervalId);
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  getPendingSurveys() {
    this.reportService.getPendingSurveys().subscribe((response: ReportResponse) => {
      if(response.msg == 'OK'){
        this.infoCuestionario = response.body;
      }
      else{
        this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
      }
    },
    (error) => {
      console.error(error);
      this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
      });
    });
  }

  getCallsAmelia() {
    this.reportService.getCallsAmelia().subscribe((response: ReportResponse) => {
      console.log(response);
      if(response.msg == 'OK'){
        this.infoLlamadas = response.body;
        console.log('Llamadas pendientes:', this.infoLlamadas);
      }
      else{
        this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
      }
    },
    (error) => {
      console.error(error);
      this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
      });
    });
  }

  // getReportsWithoutPolicy() {
  //   this.reportService.getReportsWithoutPolicy().subscribe((response: ReportResponse) => {
  //     console.log(response);
  //     if(response.msg == 'OK'){
  //       this.reportesSinPoliza = response.body;
  //     }
  //     else{
  //       this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000});
  //     }
  //   },
  //   (error) => {
  //     console.error(error);
  //     this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000});
  //   });
  // }

  onSelectedReport(report: any){
    this.reportService.setDialogRef(this.dialogRef);
    this.reportService.emitirReporte(report);
  }

  onSelectedCall(call: any){
    this.reportService.setDialogRef(this.dialogRef);
    this.reportService.emitirLlamada(call);
  }

  refreshInfo() {
    this.getPendingSurveys();
    this.getCallsAmelia();
    this.snackBar.open('Datos refrescados correctamente', '', {duration: 4000,
      horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar', 'custom-snackbar']
    });
  }
 }
