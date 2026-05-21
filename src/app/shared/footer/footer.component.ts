import { Component, inject, Input } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { FlexLayoutModule } from '@angular/flex-layout';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { ReportService } from '../../services/report.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BodyHistorial } from '../../interfaces/historialReporte.interface';
import { MatDialog } from '@angular/material/dialog';
import { ModalHistorialReporte } from '../../modules/report/dialogs/modal-historial-reporte/modal-historial-reporte';
import { CobranzaFormDialog } from '../../modules/report/dialogs/cobranza-form-dialog/cobranza-form-dialog.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatListModule,
    MatIcon,
    MatTooltipModule,
    FlexLayoutModule,
  ],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  @Input() data: any;
  hasCobranza: boolean = false;
  usuarioCabina: string = '';
  version: string = environment.version;
  historial: BodyHistorial[] = [];
  private dialog = inject(MatDialog);
  constructor(
    private auth: AuthService,
    private reportService: ReportService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.usuarioCabina = this.auth.userData().sub.toUpperCase();
  }
  ngOnChanges() {
    console.log('Datos al footer:', this.data);
    if (this.data.reporteID) {
      this.reportService.getHistorialReporte(this.data.reporteID).subscribe({
        next: (response) => {
          this.historial = response.body.sort(
            (a, b) =>
              new Date(b.fecharegistro).getTime() -
              new Date(a.fecharegistro).getTime()
          );
        },
        error: (error) => {
          console.warn(error);
        },
      });
    }
    if(this.data.cobranza){
      this.hasCobranza = true;
    }else{
      this.hasCobranza = false;
    }
    if(this.data.cleanHistorial){
      this.historial = [];
    }
  }
  updateReportSISE() {
    console.log('Updating report in SISE...', this.data.reporteSAC);
    this.reportService.postNubecita(this.data.reporteSAC).subscribe({
      next: (response) => {
        console.log('Report updated successfully:', response);
        this.data.nubeFlag = false;
        this.snackBar.open('Reporte SISE generado exitosamente', 'Cerrar', {
          duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['success-snackbar', 'custom-snackbar'],
        });
      },
      error: (error) => {
        console.error('Error updating report:', error);
      },
    });
  }

  openHistorial() {
    this.dialog.open(ModalHistorialReporte, {
      width: '90vw',
      maxWidth: '1200px',
      disableClose: true,
      hasBackdrop: true,
      data: this.historial,
    });
  }
  openCobranza() {
    console.log('Abriendo cobranza:', this.data.cobranza);
    this.dialog.open(CobranzaFormDialog, {
      width: '80vw',
      maxWidth: '1200px',
      disableClose: true,
      hasBackdrop: true,
      data: this.data.cobranza,
    })
  }
}
