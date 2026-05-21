import { Payload } from './../../../monitor/interfaces/payload.interface';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MAT_DIALOG_DATA, MatDialogClose, MatDialogRef } from "@angular/material/dialog";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatChip } from '@angular/material/chips';
import { MatRadioButton } from '@angular/material/radio';
import { ReportService } from '../../../../services/report.service';
import { forkJoin, map } from 'rxjs';
import { BodyMotivosLlamada } from '../../../../interfaces/motivoLlamadas.interface';
import { BodyCancelacionLlamada } from '../../../../interfaces/motivoCancelacion.interface';
import { DataReportLlamadas } from '../../../../interfaces/dataReporte.interface';
import { AltaLlamada } from '../../../../interfaces/alta-llamada-payload.interface';
import { AuthService } from '../../../../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EnterNavigationDirective } from "../../../monitor/directives/EnterNavigationDirective.directive";

@Component({
  selector: 'app-segundas-llamadas-modal',
  standalone: true,
  imports: [
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    CommonModule,
    ReactiveFormsModule,
    MatDialogClose,
    MatRadioButton,
    EnterNavigationDirective
],
  templateUrl: './segundas-llamadas-modal.component.html',
  styleUrl: './segundas-llamadas-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegundasLlamadasModalComponent implements OnInit{
  private cdr = inject(ChangeDetectorRef);
  private formBuilder = inject(FormBuilder);
  public datosGenerales!: FormGroup;
  public causaCancelacionForm!: FormGroup;
  public motivoCancelacionForm!: FormGroup;
  public origenForm!: FormGroup;
  public destinoForm!: FormGroup;
  public arrGruaForm!: FormGroup;
  public quejaForm!: FormGroup;
  private reporteService = inject(ReportService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  public displayedColumns: string[] = ['cti', 'fecha', 'usuario', 'causa', 'respuesta'];
  public causasCancelacion:BodyMotivosLlamada[] = []
  public motivosCancelacion: BodyCancelacionLlamada[] = []
  public dataSource =  new MatTableDataSource<any>();
  public causaSelected = 0;
  private ctiNum = '';



  constructor(
    public dialogRef: MatDialogRef<SegundasLlamadasModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data:DataReportLlamadas
  ){}

  ngOnInit(): void {
    const reporteID = this.data.repIdent
    this.getCatalogos()
    this.getDataTable(reporteID)
    this.datosGenerales = this.formBuilder.group({
      reporte: [this.data.reporteSise || this.data.reporteSac],
      asegurado: [this.data.nombreAsegurado],
      conductor: [this.data.nombreCond + ' ' + this.data.apCond + ' ' + this.data.amCond],
      vehiculo: [this.data.vehiculos?.length ? this.data.vehiculos[0].marca + ' ' + this.data.vehiculos[0].modelo : ''],
      serie: [this.data.vehiculos?.length ? this.data.vehiculos[0].serie : ''],
      placas: [this.data.vehiculos?.length ? this.data.vehiculos[0].placas : ''],
    });

    this.motivoCancelacionForm = this.formBuilder.group({
      motivoSelected: ['', Validators.required]
    })
    this.causaCancelacionForm = this.formBuilder.group({
      causaSelected: ['', Validators.required],
    });
    this.arrGruaForm = this.formBuilder.group({
      comentarios: ['', Validators.required]
    });

    this.origenForm = this.formBuilder.group({
      motivoCambioOrigen: ['', Validators.required],
      estado: [this.data.origen.estado, Validators.required],
      municipio: [this.data.origen.municipio, Validators.required],
      colonia: ['', Validators.required],
      calle: ['', Validators.required],
      referencias: ['', Validators.required]
    });
    this.destinoForm = this.formBuilder.group({
      motivoCambioDestino: ['', Validators.required],
      estado: [this.data.destino.estado, Validators.required],
      municipio: [this.data.destino.municipio, Validators.required],
      colonia: ['', Validators.required],
      calle: ['', Validators.required],
      referencias: ['', Validators.required]
    });
    this.quejaForm = this.formBuilder.group({
      quienSeQueja: ['', Validators.required],
      telefonoContacto: ['', Validators.required],
      comentariosNA: ['', Validators.required]
    });

  }

  getCatalogos(){
    const extension = this.authService.userData().extencion
    forkJoin({
      causaCancelacion: this.reporteService.getCatalogoMotivoLlamada(),
      motivoCancelacion: this.reporteService.getCatalogoMotivoCancelaLlamada(),
      datosLlamada: this.reporteService.getPhoneMITEL(extension)
    }).subscribe({
      next: ({causaCancelacion, motivoCancelacion, datosLlamada}) => {
        console.log('motivos: ', causaCancelacion, 'Cancelados:', motivoCancelacion, 'Datos llamada: ', datosLlamada)
        const causaCancelado = causaCancelacion.body.map(item => ({
          ...item,
          cveMotivo: Number(item.cveMotivo)
        }));
        const motivosCancelados = motivoCancelacion.body.map(item => ({
          ...item,
          cveZid: Number(item.cveZid)
        }))
        this.ctiNum = datosLlamada.body ? datosLlamada.body.callId : ''
        this.causasCancelacion = causaCancelado
        this.motivosCancelacion = motivosCancelados
      },
      error: (err) => {
        console.warn(err);
      }
    })
  }
  getDataTable(reporteID:number){
    this.reporteService.getLlamadas(reporteID).subscribe({
      next: (response) => {
        console.log('Llamadas: ', response)
        this.dataSource.data = response.body
      },
      error: (err) => {
        console.warn(err)
      }
    })
  }

  guardarSegndaLlamada(){
    let respuesta = ''
    const usuario = this.authService.userData();
    const cveMotivo = this.causaCancelacionForm.value.causaSelected.cveMotivo
    const descMotivo = this.causaCancelacionForm.value.causaSelected.desMotivo
    const cveMotivoStr = cveMotivo.toString().padStart(2, '0')


    switch(cveMotivo) {
      case 1:
        respuesta = `${this.motivoCancelacionForm.value.motivoSelected.idEvento} || ${this.motivoCancelacionForm.value.motivoSelected.motivo}`
      break;
      case 2:
        respuesta = this.origenForm.value.estado ? ` ${this.origenForm.value.motivoCambioOrigen} || ${this.origenForm.value.estado} || ${this.origenForm.value.municipio} || ${this.origenForm.value.colonia} ||${this.origenForm.value.calle} || ${this.origenForm.value.referencias}` : 'Sin datos'
        break;
      case 3:
        respuesta = this.destinoForm.value.estado ? `${this.destinoForm.value.motivoCambioDestino} || ${this.destinoForm.value.estado} || ${this.destinoForm.value.municipio} || ${this.destinoForm.value.colonia} ||${this.destinoForm.value.calle} || ${this.destinoForm.value.referencias}` : 'Sin datos'
      break;
      case 4:
        respuesta = this.arrGruaForm.value.comentarios || 'Sin comentarios'
      break;
      case 5:
        respuesta = `ASEGURADO || ${this.quejaForm.value.quienSeQueja || 'Sin datos'} || ${this.quejaForm.value.telefonoContacto || 'Sin datos'} || ${this.quejaForm.value.comentariosNA || 'Sin comentarios'}`
      break;
    }

    const Payload:AltaLlamada = {
      idReporte: this.data.repIdent,
      usuCab: usuario.sub,
      motivo: descMotivo,
      respuesta: respuesta.toUpperCase(),
      cveMotivo: cveMotivoStr,
      numCti: this.ctiNum || ''
    }

    console.log('Payload de segunda llamada: ', Payload)
    this.reporteService.postAltaLlamada(Payload).subscribe({
      next: (response) => {
        if(response.msg === 'OK'){
          this.causaSelected = 0;
          this.cdr.detectChanges()
          this.snackBar.open('Operación exitosa', 'Cerrar', {
            duration: 4000,
            panelClass: ['success-snackbar', 'custom-snackbar'],
            verticalPosition: 'top',
            horizontalPosition: 'end'
          });
          setTimeout(() =>{
            this.dialogRef.close();
          },2000)
        }
      },
      error: (err) => {
        this.snackBar.open('Ocurrio un error inesperado', 'Cerrar', {
              duration: 4000,
              panelClass: ['error-snackbar', 'custom-snackbar'],
              verticalPosition: 'top',
              horizontalPosition: 'end'
            });
        console.warn(err)
      }
    })
  }
}
