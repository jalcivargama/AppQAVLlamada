import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, effect, ElementRef, inject, input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { dataSortedMonitor } from '../../../../modules/monitor/interfaces/reporteDataSortedMonitor.interface';
import { ReportService } from '../../../../services/report.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmComponent } from '../../../report/dialogs/confirm/confirm.component';
import { MatSnackBar } from '@angular/material/snack-bar';


@Component({
  selector: 'app-monitor-pendiente-cuestionario',
  standalone: true,
  imports: [
    MatCardModule,
    MatChipsModule,
    CommonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './pendiente-cuestionario.component.html',
  styleUrl: './pendiente-cuestionario.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PendienteCuestionarioComponent{
  private router = inject(Router)
  private authService = inject(AuthService)
  private dialog = inject(MatDialog)
  private snackBar = inject(MatSnackBar);

  private intervalId!: any;
  private reportService = inject(ReportService)
  private cdr = inject(ChangeDetectorRef);
  @ViewChildren('rowRef', { read: ElementRef }) rowRefs!: QueryList<ElementRef<HTMLTableRowElement>>;
  selectedRow: dataSortedMonitor | null = null;
  currentRowIndex: number = -1;
  public minutes: string = '';
  public isLoading = true;

  // Entrada
  public infoReport = input.required<any>();

  dataSource = new MatTableDataSource<dataSortedMonitor>();

  displayedColumns: string[] = [
    'reporte',
    'fechaReporte',
    'asegurado',
    'quienReporto',
    'usuarioGestion',
    'tipoPendiente',
    'tiempoRestante',
  ];

constructor() {
    // Efecto reactivo que se dispara cuando cambia infoReport
    effect(() => {
      const data = this.infoReport();

      if (data && data.length > 0) {
        this.dataSource.data = data;
        this.isLoading = false;
        console.log('Datos actualizados en hijo:', data);
        setTimeout(() => {
          this.focusRow(0);
          this.startTimer();
        }, 1500);
      } else {
        this.dataSource.data = [];
        this.isLoading = true;
      }

      // Evita errores si se actualiza con nuevos datos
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
    this.intervalId = setInterval(() => {
      this.dataSource.data.forEach((item: dataSortedMonitor) => {
        item.fechaReporte2 = this.calcularTiempoRespuesta(item.fechaReporte);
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

  onSelectedReport(report: dataSortedMonitor): void {
    const user = this.authService.userData().sub.toUpperCase()
    //validaciones
    if(report.usuarioGestion !== null && report.usuarioGestion !== user){
      const confirmRef = this.dialog.open(ConfirmComponent, {
            data: {
              titulo: 'Bloqueado',
              descripcion: 'El reporte está siendo gestionado por <b>' + report.usuarioGestion + '</b>, ¿Desea gestionarlo?',
              tipo: 'confirm',
              botones: ['Sí', 'No']
            },
            disableClose: true
          });
          confirmRef.afterClosed().subscribe( result => {
            if(result){
            this.reportService.putBlockReport(report.id.toString(), user).subscribe({
              next: (response) => {
                console.log(response)
                if(response.msg === 'OK'){
                  this.snackBar.open('Reporte bloqueado correctamente por ' + user, 'Cerrar', {
                    duration: 4000,
                    horizontalPosition: 'end',
                    verticalPosition: 'top',
                    panelClass: ['success-snackbar', 'custom-snackbar']
                  });
                  this.reportService.emitirReporte(report);
                  this.router.navigateByUrl('/report');
                }
              },
              error: (error) => {
                this.snackBar.open(error,'Cerrar', {
                  duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                })
              }
            });
            }
          });
    }else{
      this.reportService.emitirReporte(report);
      this.router.navigateByUrl('/report');
    }
  }

  handleKeyDown(event: KeyboardEvent, data: dataSortedMonitor, index: number): void {
    switch (event.key) {
      case 'ArrowDown':
        this.navigateDown(index);
        break;
      case 'ArrowUp':
        this.navigateUp(index);
        break;
      case 'Enter':
        this.onSelectedReport(data);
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

    this.rowRefs?.forEach((row, i) => {
      row.nativeElement.classList.toggle('focused-row', i === index);
    });

    this.rowRefs?.toArray()[index]?.nativeElement?.focus();
  }
}

