import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Input, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { SignalEventsService } from '../../services/SignalEvents.service';
import { dataSortedMonitor } from '../../interfaces/reporteDataSortedMonitor.interface';
import { BodyCar } from '../../interfaces/dataCar.interface';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmComponent } from '../../../report/dialogs/confirm/confirm.component';
import { AuthService } from '../../../../services/auth.service';
import { ReportService } from '../../../../services/report.service';
import { ReporteService } from '../../services/reporte.service';
import { dataUpdate } from '../../interfaces/datosActualizacionRevision.interface';
import { PermisosPerfilService } from '../../../../services/permisosPerfil.service';
@Component({
  selector: 'app-buttons',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatButtonModule],
  templateUrl: './buttons.component.html',
  styleUrl: './buttons.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonsComponent implements OnInit {
  @Input() reportData: dataSortedMonitor | undefined;
  @Input() carInfo: BodyCar[] | undefined;
  @Input() polizaInfo: any | undefined;
  private signalEventService = inject(SignalEventsService)
  public isFormValid = this.signalEventService.isFormValid;
  public isCorreoFormValid = this.signalEventService.isCorreoFormValid;
  public uploadedFilesSignal = this.signalEventService.uploadedFilesSignal;
  private dialog = inject(MatDialog);
  public isUploadDisabled = computed(() => this.uploadedFilesSignal().length > 0);
  private reportServiceTLL = inject(ReporteService);
  private authService = inject(AuthService);


  ngOnInit(): void {

  }

  openEdocta(){
    // Obtener la fecha actual
    const fechaActual = new Date();

    const dia = fechaActual.getDate().toString().padStart(2, '0');
    const mes = (fechaActual.getMonth() + 1).toString().padStart(2, '0');
    const anio = fechaActual.getFullYear();

    const link = `https://siica.qualitas.com.mx/EdoCuenta/#/EdoCuenta.get?ramo=04&poliza=${this.reportData?.poliza}&inciso=${this.reportData?.inciso}&fecha=${dia}%2F${mes}%2F${anio}`;
    window.open(link, '_blank');
  }
  limpiarFormulario(){
    this.signalEventService.triggerReset()
  }

  guardarFormulario(){
    this.signalEventService.enviarFormulario()
    console.log('Click en el botón de guardar formulario')
  }

  cancelarFormulario(){
    const confirmRef = this.dialog.open(ConfirmComponent, {
          data: {
            titulo: 'Cancelar',
            descripcion: '¿Está seguro que desea <b>liberar</b> la gestión del reporte?',
            tipo: 'confirm',
            botones: ['Sí', 'No']
          },
          disableClose: true
        });
        confirmRef.afterClosed().subscribe((result) => {
          if(result){
            this.dialog.closeAll();
            console.log('Confirmación recibida, cancelando formulario:', this.reportData);
            this.actualizacionDatosRevisionSP(this.reportData?.reporteId || 0);
            this.signalEventService.cancelarFormulario();
          }else{
            console.log('Cancelación del formulario fue cancelada por el usuario');
          }
        })
  }

  abrirModalDocumentos(){
    this.signalEventService.abrirModalDocumentos()
  }

  abrirModalBitacora(){
    this.signalEventService.abrirModalBitacora()
  }

  abrirModalCambioPoliza(){
    this.signalEventService.abrirModalCambioPoliza()
  }

  actualizacionDatosRevisionSP(ID: number): void {
    const data: dataUpdate = { ID: ID, ususarioGestion: '0', accion: 105};
    this.reportServiceTLL.postDatosRevision(data).subscribe({
      next: () => {
        console.log('Datos actualizados correctamente');
      },
      error: (error) => console.error('Error al actualizar datos:', error),
    });
  }

}
