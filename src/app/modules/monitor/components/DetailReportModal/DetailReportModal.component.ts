import { ChangeDetectionStrategy, Component, effect, Inject, inject } from '@angular/core';
import { DetailReportComponent } from '../detailReport/detailReport.component';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import { FormCobranzaComponent } from "../formCobranza/formCobranza.component";
import { ButtonsComponent } from '../buttons/buttons.component';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { DataReport } from '../reportTable/interfaces/report.interface';
import { SignalEventsService } from '../../services/SignalEvents.service';
import { dataSortedMonitor } from '../../interfaces/reporteDataSortedMonitor.interface';
import { BodyCar } from '../../interfaces/dataCar.interface';

@Component({
  selector: 'app-detail-report-modal',
  standalone: true,
  imports: [DetailReportComponent, MatCardModule, MatFormFieldModule, MatInputModule, ButtonsComponent,FormCobranzaComponent, MatDialogModule],
  templateUrl: './DetailReportModal.component.html',
  styleUrl: './DetailReportModal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailReportModalComponent {
  reportData: dataSortedMonitor | undefined;
  carInfo: BodyCar[] | undefined;
  polizaInfo: any | undefined;

  private eventService = inject(SignalEventsService)

  constructor(
    public dialogRef: MatDialogRef<DetailReportModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { report: dataSortedMonitor, carInfo: BodyCar[], polizaInfo: any}
  ){
    this.reportData = data.report;
    this.carInfo = data.carInfo;
    this.polizaInfo = data.polizaInfo;
    effect(() => {
      if (this.eventService.cancelarFormularioSignal()) {
        this.dialogRef.close();
      }
    }, { allowSignalWrites: true });

  }

}
