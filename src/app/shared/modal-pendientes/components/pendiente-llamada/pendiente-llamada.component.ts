import { ChangeDetectionStrategy, ChangeDetectorRef, Component, effect, ElementRef, inject, input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { llamadaPendiente } from '../../../../interfaces/llamada-pendiente.interface';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { dataSortedMonitor } from '../../../../modules/monitor/interfaces/reporteDataSortedMonitor.interface';
import { MatDialogRef } from '@angular/material/dialog';
import { ModalPendientesComponent } from '../../modal-pendientes.component';
import { ReportService } from '../../../../services/report.service';
import { AnyCatcher } from 'rxjs/internal/AnyCatcher';

@Component({
  selector: 'app-pendiente-llamada',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './pendiente-llamada.component.html',
  styleUrl: './pendiente-llamada.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PendienteLlamadaComponent{
  public isLoading = true;
  private reportService = inject(ReportService)
  private intervalId!: any;
  private cdr = inject(ChangeDetectorRef);
  private dialogRef = inject(MatDialogRef<ModalPendientesComponent>)
  @ViewChildren('rowRef', { read: ElementRef }) rowRefs!: QueryList<ElementRef<HTMLTableRowElement>>;
  selectedRow: dataSortedMonitor | null = null;
  currentRowIndex: number = -1;
  public minutes: string = '';
  public infoLlamadas = input.required<any>();
  dataSource = new MatTableDataSource<any>();

  displayedColumns: string[] = [
    'telefono',
    'nombreConductor',
    'fechaRegistro',
    'usuarioGestion',
    'tipopBeneficio',
    'tipoPendiente',
    'tiempoRestante',
  ];

 constructor() {
    effect(() => {
      const llamadas = this.infoLlamadas();

      if (llamadas && llamadas.length > 0) {
        console.log('Llamadas recibidas:', llamadas);
        this.dataSource.data = llamadas;
        this.isLoading = false;
        setTimeout(() => {
          this.focusRow(0);
          this.startTimer();
        }, 1500);
      } else {
        this.dataSource.data = [];
        this.isLoading = true;
      }
      // Limpiar cualquier intervalo previo
      clearInterval(this.intervalId);
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.cdr.detectChanges();
      this.focusRow(0);
      this.startTimer();
    }, 1500);
  }

startTimer(): void {
  clearInterval(this.intervalId);
  this.intervalId = setInterval(() => {
    if (!this.dataSource.data || this.dataSource.data.length === 0) {
      return;
    }

    this.dataSource.data.forEach((item:any, i) => {
      if (item.fechaRegistro) {
        item.fecha2 = this.calcularTiempoRespuesta(item.fechaRegistro);
      } else {
        console.warn('fechaRegistro no existe en', item);
      }
    });
    this.cdr.detectChanges();
  }, 1000);
}

   calcularTiempoRespuesta(tiempoRevision: Date): string {
    const diffMs = Date.now() - new Date(tiempoRevision).getTime();
    const horas = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diffMs / (1000 * 60)) % 60);
    const segundos = Math.floor((diffMs / 1000) % 60);

     return `${horas.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
   }

  handleKeyDown(
    event: KeyboardEvent,
    data: dataSortedMonitor,
    index: number
  ): void {
    switch (event.key) {
      case 'ArrowDown':
        this.navigateDown(index);
        break;
      case 'ArrowUp':
        this.navigateUp(index);
        break;
      case 'Enter':
        this.onSelectedCall(data);
        event.preventDefault();
        break;
    }
  }

  navigateDown(index: number): void {
    if (index + 1 < this.dataSource.data.length) {
      this.focusRow(index + 1);
    }
  }

  navigateUp(index: number): void {
    if (index - 1 >= 0) {
      this.focusRow(index - 1);
    }
  }

  focusRow(index: number): void {
    this.currentRowIndex = index;
    this.selectedRow = this.dataSource.data[index];

    console.log('Fila encontradas:', this.rowRefs);
    this.rowRefs?.forEach((row, i) => {
      row.nativeElement.classList.toggle('focused-row', i === index);
    });

    this.rowRefs?.toArray()[index]?.nativeElement?.focus();
  }

   onSelectedCall(call: any){
    this.reportService.setDialogRef(this.dialogRef);
    this.reportService.emitirLlamada(call);
  }
 }
