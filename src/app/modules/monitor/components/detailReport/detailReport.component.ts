import { Poliza } from './../../interfaces/infoReporte.interface';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, Input, OnChanges, SimpleChanges } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { dataSortedMonitor } from '../../interfaces/reporteDataSortedMonitor.interface';
import { AuthService } from '../../../../services/auth.service';
import { BodyCar } from '../../interfaces/dataCar.interface';
import { MatChip } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SignalEventsService } from '../../services/SignalEvents.service';
import { MatDialog } from '@angular/material/dialog';
import { ModalTatuajes } from '../modal-tatuajes/modal-tatuajes.component';


@Component({
  selector: 'app-detail-report',
  standalone: true,
  imports: [MatCardModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule, CommonModule,
    MatChip, MatTooltipModule
  ],
  templateUrl: './detailReport.component.html',
  styleUrl: './detailReport.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailReportComponent implements OnChanges{
  @Input() reportData: dataSortedMonitor | undefined;
  @Input() carInfo: BodyCar[] | undefined;
  @Input() polizaInfo: any | undefined;
  private dialog = inject(MatDialog);


  private authService = inject(AuthService);
  public user = this.authService.userData()



  reportForm: FormGroup

  constructor(private fb:FormBuilder, private cdr: ChangeDetectorRef, private signalEventService: SignalEventsService){



    this.reportForm = this.fb.group({
      motivo: [''],
      reportesise: [''],
      reporte: [''],
      poliza: [''],
      fechaReporte: [''],
      inicioGestionCobranza: [''],
      asegurado: [''],
      servicio: [''],
      quienReporto: [''],
      usuarioGestionCobranza: [''],
      inciso:[''],
      marca: [''],
      modelo: [''],
      placas: [''],
      color: [''],
      cobertura: [''],
      serie: [''],
      polizaestatus: [''],
      paquete: [''],
      condicionesGenerales: [''],
      agente: [''],
      vigencia: [''],
      oficina: [''],
      fechaEmision: [''],
      telefonouno: [''],
      telefonodos: ['']
    })





  }


  ngOnChanges(changes: SimpleChanges) {
    if (changes['reportData'] && this.reportData) {
      console.log('Datos de reportData:', this.reportData);
      setTimeout(() => {
        this.reportForm.patchValue(this.reportData!);
        this.cdr.detectChanges(); // Forzar la actualización de la vista
      });
      this.signalEventService.saveTemporaryData(this.reportData)
    }
    if (changes['polizaInfo'] && this.polizaInfo) {
      console.log('Datos de poliza en detalle:', this.polizaInfo);
      setTimeout(() => {
        this.reportForm.patchValue({
          condicionesGenerales: this.polizaInfo.poliza ? this.polizaInfo.poliza.condicionesGenerales || 'Desconocido' : 'Desconocido',
          agente: this.polizaInfo.poliza ? this.polizaInfo.poliza.codigoAgente || 'Desconocido' : 'Desconocido',
          vigencia: this.polizaInfo.poliza?.fechaInicioVigencia && this.polizaInfo.poliza?.fechaTerminoVigencia
  ? this.polizaInfo.poliza.fechaInicioVigencia.substring(0, 10) +' - '+ this.polizaInfo.poliza.fechaTerminoVigencia.substring(0, 10)
  : 'Desconocido',
          fechaEmision: this.polizaInfo.poliza ? this.polizaInfo.poliza.fechaEmision : 'Desconocido'
        });
        this.cdr.detectChanges(); // Forzar la actualización de la vista
      });
      this.signalEventService.saveTemporaryPolizaInfo(this.polizaInfo)
    }

    if (changes['carInfo'] && this.carInfo && this.carInfo.length > 0) {
      console.log('Datos de carInfo:', this.carInfo);
      setTimeout(() => {
        // Supón que los campos de carInfo se mapean a campos del formulario
        if (this.carInfo![0]) {
          this.reportForm.patchValue({
            marca: this.carInfo![0].marca || 'Desconocido',
            modelo: this.carInfo![0].modelo || 'Desconocido',
            placas: this.carInfo![0].placas || 'Desconocido',
            serie: this.carInfo![0].serie || 'Desconocido',
            color: this.carInfo![0].color || 'Desconocido',

          });
        }
        this.cdr.detectChanges(); // Forzar la actualización de la vista
      });
      this.signalEventService.saveTemporaryCarData(this.carInfo![0]);
    }
  }

  openTatuajes(tatuajes: any) {
      console.log(tatuajes)
      this.dialog.open(ModalTatuajes,{
        data: tatuajes,
        disableClose: true,

      })
    }
}
