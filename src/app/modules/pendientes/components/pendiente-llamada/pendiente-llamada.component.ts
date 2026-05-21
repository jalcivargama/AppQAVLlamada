import { ChangeDetectionStrategy, ChangeDetectorRef, Component, effect, ElementRef, inject, input, OnInit, output, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { llamadaPendiente } from '../../../../interfaces/llamada-pendiente.interface';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { dataSortedMonitor } from '../../../../modules/monitor/interfaces/reporteDataSortedMonitor.interface';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ReportService } from '../../../../services/report.service';
import { AnyCatcher } from 'rxjs/internal/AnyCatcher';
import { Router } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { ConfirmComponent } from '../../../report/dialogs/confirm/confirm.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-monitor-pendiente-llamada',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatMenuModule
  ],
  templateUrl: './pendiente-llamada.component.html',
  styleUrl: './pendiente-llamada.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PendienteLlamadaComponent{
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  public isLoading = true;
  private reportService = inject(ReportService);
  private router = inject(Router);
  private intervalId!: any;
  private cdr = inject(ChangeDetectorRef);
  private dialogRef = inject(MatDialog);
  @ViewChildren('rowRef', { read: ElementRef }) rowRefs!: QueryList<ElementRef<HTMLTableRowElement>>;
  @ViewChild('menuContext') matMenuTriggerLlamadas!: MatMenuTrigger;
  selectedRow: dataSortedMonitor | null = null;
  currentRowIndex: number = -1;
  public minutes: string = '';
  public infoLlamadas = input.required<any>();
  dataSource = new MatTableDataSource<any>();
  public infoLlamadasChange = output<any>();

  displayedColumns: string[] = [
    'telefono',
    'nombreConductor',
    'fechaRegistro',
    'usuarioGestion',
    'tipopBeneficio',
    'tipoPendiente',
    'tiempoRestante',
  ];
  dataAux: any;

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
    console.log(call)
    const user = this.authService.userData().sub.toUpperCase()
    if(call.usuarioGestion !== null && call.usuarioGestion !== user){
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Bloqueado',
          descripcion:
            'El reporte está siendo gestionado por <b>' +
            call.usuarioGestion +
            '</b>, ¿Desea gestionarlo?',
          tipo: 'confirm',
          botones: ['Sí', 'No'],
        },
        disableClose: true,
      });
      confirmRef.afterClosed().subscribe( result => {
        if(result){
          this.reportService.putBlockCall(call.id.toString(), user).subscribe({
            next: (response) => {
              if(response.msg === 'OK'){
                this.snackBar.open('Reporte bloqueado correctamente por ' + user, 'Cerrar', {
                  duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['success-snackbar', 'custom-snackbar']});
                this.reportService.emitirLlamada(call);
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
          })
        }
      })
    }
    else{
      this.reportService.emitirLlamada(call);
      this.router.navigateByUrl('/report');
    }
  }
  contextMenuPosition = { x: '0px', y: '0px' };
  contextMenuData: any;

  onRightClick(event: MouseEvent, data: any, element: any) {
    // Evita que se muestre el menú contextual del navegador
    event.preventDefault();
    this.dataAux = data
    // Guarda la información del elemento seleccionado
    this.contextMenuData = element;

    // Calcula la posición exacta del click
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';

    // Abre el menú contextual manualmente
    console.log('Trigger:',this.matMenuTriggerLlamadas);
    this.matMenuTriggerLlamadas.openMenu();
  }
  handleAction(){
    const dialog = this.dialogRef.open(ConfirmComponent, {
        data: {
          titulo: 'Información',
          descripcion: `¿Estás seguro(a) que deseas cancelar el reporte?`,
          tipo: 'confirm',
          botones: ['Aceptar', 'Cancelar']
        },
        disableClose:true
      });

      dialog.afterClosed().subscribe(result => {
        if(result){
          this.deleteReport();
        }else{
          dialog.close();
        }
      })
  }

  deleteReport(){
    this.reportService.deleteReport(this.dataAux.id.toString()).subscribe({
      next: (response) => {
        if(response.msg === 'OK'){
          this.snackBar.open('Registro cancelado correctamente', 'Cerrar', {
            duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar', 'custom-snackbar']});
            this.getPendientesLlamadas()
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
    })
  }

    getPendientesLlamadas(){
    this.reportService.getCallsAmelia().subscribe({
      next: (response) => {
        console.log('Pendientes Llamadas:', response);
        this.infoLlamadasChange.emit(response.body);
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
}
