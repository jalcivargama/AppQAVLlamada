import { Poliza, PolizaInfo } from './../../interfaces/infoReporte.interface';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  inject,
  OnInit,
  ChangeDetectorRef,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ReporteService } from '../../services/reporte.service';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { dataSortedMonitor } from '../../interfaces/reporteDataSortedMonitor.interface';
import { AuthService } from '../../../../services/auth.service';
import { ReporteInfo } from '../../interfaces/infoReporte.interface';
import { InsurancePolicyRequest } from '../../../../interfaces/report.interface';
import moment, { now } from 'moment';
import { ReportService } from '../../../../services/report.service';
import { EnterNavigationDirective } from '../../directives/EnterNavigationDirective.directive';
import { SignalEventsService } from '../../services/SignalEvents.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  MatAutocompleteModule,
  MatAutocompleteTrigger,
} from '@angular/material/autocomplete';
import { ColorArray } from '../../interfaces/color.interface';
import { ConfirmComponent } from '../../../report/dialogs/confirm/confirm.component';
import { RcComponent } from '../../../report/dialogs/rc/rc.component';
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

@Component({
  selector: 'app-cambio-poliza',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    EnterNavigationDirective,
    MatProgressBarModule,
    MatProgressSpinnerModule
],
  templateUrl: './cambioPoliza.component.html',
  styleUrl: './cambioPoliza.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CambioPolizaComponent implements OnInit {
  private reporteService = inject(ReporteService);
  private reportServicePoliza = inject(ReportService);
  private formBuilder = inject(FormBuilder);
  public datosPoliza!: FormGroup;
  private authService = inject(AuthService);
  private userSession: string = '';
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<CambioPolizaComponent>);
  private dialog = inject(MatDialog);
  private signalEventService = inject(SignalEventsService);
  private cdr = inject(ChangeDetectorRef);
  public isButtonDisable: boolean = true;
  public hasExtensionRC:boolean = false;
  public colores: ColorArray[] = [];
  public hasAvPlus: boolean = false;
  @ViewChild(MatAutocompleteTrigger)
  autocompleteTrigger!: MatAutocompleteTrigger;
  datosRC: any;
  isLoading: boolean = false;
isLoadingUpdate: any;
  constructor(@Inject(MAT_DIALOG_DATA) public reporteInfo: ReporteInfo) {}

ngOnInit(): void {
  this.getUsuario();
  console.log(
      'Datos recibidos',
      this.reporteInfo,
      'Hay datos de poliza?',
      this.reporteInfo.polizaInfo.poliza
    );
  try {
    // Validaciones de estructura de datos
    const polizaInfo = this.reporteInfo?.polizaInfo;
    const reportData = this.reporteInfo?.reportData;
    const carInfo = this.reporteInfo?.carInfo?.[0];

    // Validaciones booleanas más seguras
    const isConPoliza = !!(polizaInfo?.poliza);
    const isConPagos = !!(polizaInfo?.pagos?.ultimoEndoso);

    console.log(this.reporteInfo);
    if(polizaInfo.poliza?.avPlus === 'S' || polizaInfo.poliza?.avPlus === '1') {
      this.hasAvPlus = true;
    }
    this.datosPoliza = this.formBuilder.group({
      poliza: [
        isConPoliza ? (polizaInfo.poliza.poliza || 'SIN POLIZA') : 'SIN POLIZA',
        [Validators.required],
      ],
      inciso: [
        isConPoliza ? (polizaInfo.poliza.inciso || '') : '0001',
        [Validators.required],
      ],
      endoso: [
        isConPagos && polizaInfo.pagos.ultimoEndoso ? (polizaInfo.pagos.ultimoEndoso?.trim() || '') : '',
        [Validators.required, Validators.maxLength(6)],
      ],
      fechaOcurrido: [
        reportData?.fechaOcurrido || '',
        [Validators.required],
      ],
      asegurado: [
        isConPoliza ? (polizaInfo.poliza.nombreAsegurado || '') : '',
      ],
      vehiculo: [
        carInfo?.marca || '',
      ],
      modelo: [
        carInfo?.modelo || '',
      ],
      serie: [
        carInfo?.serie || '',
      ],
      placas: [
        carInfo?.placas || '',
      ],
      color: [
        carInfo?.color || '',
      ],
      origen: [
        polizaInfo?.origenConsulta || '',
      ],
      estatus: [
        isConPoliza ? (polizaInfo.poliza.estatus || 'SIN POLIZA') : 'SIN POLIZA',
      ],
      estatusCorto: [
        isConPoliza ? (polizaInfo.poliza.estatusCorto || 'SIN POLIZA') : 'SIN POLIZA',
      ],
    });
  } catch (error) {
    console.error('Error al inicializar el formulario de datos de póliza:', error);

    // Inicializar con valores por defecto en caso de error
    this.datosPoliza = this.formBuilder.group({
      poliza: ['SIN POLIZA', [Validators.required]],
      inciso: ['', [Validators.required]],
      endoso: ['', [Validators.required, Validators.maxLength(6)]],
      fechaOcurrido: ['', [Validators.required]],
      asegurado: [''],
      vehiculo: [''],
      modelo: [''],
      serie: [''],
      placas: [''],
      color: [''],
      origen: [''],
      estatus: ['SIN POLIZA'],
      estatusCorto: ['SIN POLIZA'],
    });

    // Opcional: mostrar mensaje al usuario o registrar en servicio de logging
    // this.notificationService.showError('Error al cargar los datos de la póliza');
  }
}

  getUsuario() {
    this.userSession = this.authService.userData().sub;
    console.log(this.userSession);
  }

  getPoliza(time: number) {
    if(this.isLoading === true) {
      this.snackBar.open('Consulta en proceso, por favor espere', 'Cerrar', {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['info-snackbar', 'custom-snackbar'],
      });
      return;
    }
    let request: any = {}
    if (time === 1) {
      console.log('Consulta sin endoso');
      this.isLoading = true;
      this.cdr.detectChanges();
      request = {
        poliza: this.datosPoliza.value.poliza,
        inciso: this.datosPoliza.value.inciso,
        endoso: '',
        fecha: moment(now()).format('DD/MM/YYYY'),
        ramo: '04',
      };
    } else if (time === 2) {
      console.log('Consulta con endoso');
      this.isLoading = true;
      this.cdr.detectChanges();
      request = {
        poliza: this.datosPoliza.value.poliza,
        inciso: this.datosPoliza.value.inciso,
        endoso: this.datosPoliza.value.endoso,
        fecha: moment(now()).format('DD/MM/YYYY'),
        ramo: '04',
      };
    }
    this.datosPoliza.get('poliza')!.disable();
    this.datosPoliza.get('inciso')!.disable();
    this.reportServicePoliza.getInsurancePolicy(request).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.datosPoliza.get('poliza')!.enable();
        this.datosPoliza.get('inciso')!.enable();
        this.datosPoliza.get('endoso')!.enable();
        this.cdr.detectChanges();
        if (response.msg === 'ERROR LA POLIZA NO FUE ENCONTRADA') {
          this.isButtonDisable = true;
          this.snackBar.open('No se encontraron datos', 'Cerrar', {
            duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar'],
          });
        }
        console.log(response);
        this.hasExtensionRC = response.body.coberturasList.some((item: { codigo: string }) => item.codigo === '13');
        console.log('Cuenta con RC:', this.hasExtensionRC)
        if (this.hasExtensionRC) {
          const confirmRef = this.dialog.open(ConfirmComponent, {
            data: {
              titulo: 'Precaución',
              descripcion:
                'ATENCIÓN, PÓLIZA CON COBERTURA EXT. DE RC, CONFIRMAR CORRECTAMENTE LOS DATOS',
              tipo: 'information',
              botones: ['Aceptar', ''],
            },
            panelClass: 'caution',
            disableClose: true,
          });

          confirmRef.afterClosed().subscribe((result) => {
            console.log(result);
          });
        }
        const isConPoliza = !!this.reporteInfo.polizaInfo.poliza;
        const isConPagos = !!this.reporteInfo.polizaInfo.pagos;
        if (response.body.poliza) {
          if (response.body.poliza.avPlus === 'S') {
            this.hasAvPlus = true;
          }
          if (response.body.poliza.estatus === 'INCISO SIN COBERTURA: NO EXISTE INCISO') {
            this.isButtonDisable = true;
            this.snackBar.open('No existe inciso', 'Cerrar', {
              duration: 4000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['info-snackbar', 'custom-snackbar'],
            });
            const datosNuevos: PolizaInfo = response.body;
            this.datosPoliza.patchValue({
              origen: datosNuevos.origenConsulta,
              estatus: datosNuevos.poliza.estatus,
              estatusCorto: datosNuevos.poliza.estatusCorto,
            })
            this.cdr.detectChanges();
          } else {
            this.isButtonDisable = false;
            this.snackBar.open('Consulta exitosa', 'Cerrar', {
              duration: 4000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['success-snackbar', 'custom-snackbar'],
            });
            const datosNuevos: PolizaInfo = response.body;
            this.datosPoliza.patchValue({
              poliza: datosNuevos.poliza.poliza,
              inciso: datosNuevos.poliza.inciso,
              endoso: datosNuevos.pagos.ultimoEndoso.trim(),
              fechaOcurrido: this.reporteInfo.reportData.fechaOcurrido,
              asegurado: datosNuevos.poliza.nombreAsegurado,
              vehiculo: datosNuevos.vehiculo.tipoDescripcion,
              modelo: datosNuevos.vehiculo.modelo,
              serie: datosNuevos.vehiculo.serie,
              placas: datosNuevos.vehiculo.placas,
              color: datosNuevos.vehiculo.color,
              origen: datosNuevos.origenConsulta,
              estatus: datosNuevos.poliza.estatus,
              estatusCorto: datosNuevos.poliza.estatusCorto,
            });
            this.cdr.detectChanges();
          }
        } else {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.datosPoliza.get('poliza')!.enable();
          this.datosPoliza.get('inciso')!.enable();
          this.datosPoliza.get('endoso')!.enable();
          this.isButtonDisable = true;
          this.snackBar.open('No se encontraron datos', 'Cerrar', {
            duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar'],
          });
          this.datosPoliza.patchValue({
            poliza: isConPoliza
              ? this.reporteInfo.polizaInfo.poliza.poliza
              : 'SIN POLIZA',
            inciso: isConPoliza
              ? this.reporteInfo.polizaInfo.poliza.inciso
              : '',
            endoso: isConPagos
              ? this.reporteInfo.polizaInfo.pagos.ultimoEndoso.trim()
              : '',
            fechaOcurrido: this.reporteInfo.reportData.fechaOcurrido
              ? this.reporteInfo.reportData.fechaOcurrido
              : '',
            asegurado: '',
            vehiculo: '',
            modelo: '',
            serie: '',
            placas: '',
            color: '',
            origen: '',
            estatus: '',
            estatusCorto: '',
          });
        }
      },
      error: (error) => {
        this.datosPoliza.get('poliza')!.enable();
        this.datosPoliza.get('inciso')!.enable();
        this.datosPoliza.get('endoso')!.enable();
        this.isLoading = false;
        this.cdr.detectChanges();
        this.snackBar.open('Error al consultar la póliza', 'Cerrar', {
          duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar'],
        });
        console.error(error);
      },
    });
  }

  actualizarPoliza() {
    this.isButtonDisable = true;
    this.isLoadingUpdate = true;
    this.cdr.detectChanges();
    const request = {
      idReporte: this.reporteInfo.reportData.reporteId.toString(),
      reporteSac: this.reporteInfo.reportData.reportesac,
      reporteSise: this.reporteInfo.reportData.reportesise,
      poliza: this.datosPoliza.value.poliza,
      inciso: this.datosPoliza.value.inciso,
      endoso: this.datosPoliza.value.endoso,
      serie: this.datosPoliza.value.serie.toUpperCase(),
      placas: this.datosPoliza.value.placas.toUpperCase(),
      color: this.datosPoliza.value.color.toUpperCase(),
      usuCab: this.userSession,
      extensionRC: {
        marca:this.datosRC ? this.datosRC.marca : '',
        modelo:this.datosRC ? this.datosRC.modelo : '',
        serie: this.datosRC ? this.datosRC.serie : '',
        color: this.datosRC ? this.datosRC.color : '',
        placas: this.datosRC ? this.datosRC.placas : '',
      }
    };
    console.log('Datos del cambio de poliza:', request);
    this.reporteService.cambioPoliza(request).subscribe({
      next: (response) => {
        this.isLoadingUpdate = false;
        this.cdr.detectChanges();
        console.log(response);
        this.snackBar.open('Actualización exitosa', 'Cerrar', {
          duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['success-snackbar', 'custom-snackbar'],
        });
        this.dialog.closeAll();
        this.dialogRef.close(true);
        this.signalEventService.cancelarFormulario();
      },
      error: (error) => {
        this.isLoadingUpdate = false;
        this.isButtonDisable = false;
        this.cdr.detectChanges();
        this.snackBar.open(`Hubo un eror: ${error.msg}`, 'Cerrar', {
          duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar'],
        });
      },
    });
  }
  autoCompleteInciso() {
    let poliza = this.datosPoliza.get('poliza')!.value
    let inciso = this.datosPoliza.get('inciso')!.value
    let endoso = this.datosPoliza.get('endoso')!.value
    poliza = String(poliza).trim();
    inciso = String(inciso).trim();
    endoso = String(endoso).trim();
    if(poliza.length < 10) {
      this.datosPoliza.get('poliza')!.setValue(poliza.padStart(10, '0'));
    }
    if(poliza === 'SIN POLIZA'){
      this.datosPoliza.patchValue({
        inciso: '0001',
        endoso: '000000',
      })
    }else{
      if(inciso.length < 4) {
        this.datosPoliza.get('inciso')!.setValue(inciso.padStart(4, '0'));
      }
    }
    if(endoso.length < 6) {
      this.datosPoliza.get('endoso')!.setValue(endoso.padStart(6, '0'));
    }
    this.cdr.detectChanges();
  }

  setColor(color: string) {
    this.reportServicePoliza.getColor(color).subscribe({
      next: (response) => {
        this.colores = response.body;

        setTimeout(() => {
          if (this.colores.length > 0) {
            this.autocompleteTrigger.openPanel(); // 👈 Abre el panel
          }
        });
      },
      error: (err) => {},
    });
  }

  openRC(){
    const rcRef = this.dialog.open(RcComponent, {
        disableClose: true
      });
      rcRef.afterClosed().subscribe(result => {
        this.datosRC = result
      })
  }
}
