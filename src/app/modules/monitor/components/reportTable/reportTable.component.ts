import { InsurancePolicy, InsurancePolicyRequest, InsurancePolicyResponse, Report } from './../../../../interfaces/report.interface';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DetailReportModalComponent } from '../DetailReportModal/DetailReportModal.component';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { ReporteService } from '../../services/reporte.service';
import { dataSortedMonitor } from '../../interfaces/reporteDataSortedMonitor.interface';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { dataUpdate } from '../../interfaces/datosActualizacionRevision.interface';
import { AuthService } from '../../../../services/auth.service';
import {
  BehaviorSubject,
  forkJoin,
  interval,
  map,
  Observable,
  Subscription,
} from 'rxjs';
import { BodyCar } from '../../interfaces/dataCar.interface';
import { Router } from '@angular/router';
import { ReportService } from '../../../../services/report.service';
import { ConfirmComponent } from '../../../report/dialogs/confirm/confirm.component';
import { FormConfiguracionComponent } from '../../../configuracion/components/form-configuracion/form-configuracion.component';
import { ConfigService } from '../../../configuracion/services/config.service';
import { BodyConfiguracion } from '../../../configuracion/interfaces/configuracion.interface';
import moment, { now } from 'moment';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { CambioPolizaComponent } from '../cambioPoliza/cambioPoliza.component';
import { ModalTatuajes } from '../modal-tatuajes/modal-tatuajes.component';

@Component({
  selector: 'app-report-table',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatCardModule,
    MatDialogModule,
    MatIconModule,
    MatChipsModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatMenuModule,
  ],
  templateUrl: './reportTable.component.html',
  styleUrl: './reportTable.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReportTableComponent implements OnInit, AfterViewInit, OnDestroy {
  displayedColumns: string[] = [
    'motivo',
    'reporte',
    'poliza',
    'fecha',
    'asegurado',
    'evento',
    'servicio',
    'canal',
    'usuario',
    'tatuaje',
    'edocta',
    'tiempoRevision',
    'tiempoRespuesta',
  ];
  dataSource = new MatTableDataSource<dataSortedMonitor>();
  secondsUntilRefresh: number = 60;
  isModalOpen: boolean = false;

  private reportesSubject = new BehaviorSubject<dataSortedMonitor[]>([]);
  private intervalId!: any;
  private subscriptions = new Subscription();
  public tiempoRevisionVerde: string = '';
  public totalReportes: number = 0;
  public tiempoRevisionAmarillo: string = '';
  public tiempoRevisionRojo: string = '';
  public tiempoRespuestaVerde: string = '';
  public tiempoRespuestaAmarillo: string = '';
  public tiempoRespuestaRojo: string = '';
  private configuracionSemaforo: BodyConfiguracion[] = [];
  private configService = inject(ConfigService);
  public infoPoliza: any;
  public carInformation: BodyCar[] = [];
  public loading: boolean = false;
  private reportServiceTLL = inject(ReportService);
  private authService = inject(AuthService);
  private reportService = inject(ReporteService);
  private reportServicePoliza = inject(ReportService);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private subscription!: Subscription;
  private dataAux: dataSortedMonitor | null = null;
  private tiempoSemaforoRevision: string[] = [];
  private tiempoSemaforoRespuesta: string[] = [];
  selectedRow: dataSortedMonitor | null = null;
  currentRowIndex: number = -1;

  @ViewChildren('rowRef', { read: ElementRef }) rowRefs!: QueryList<
    ElementRef<HTMLTableRowElement>
  >;
  @ViewChild(MatMenuTrigger, { static: true }) matMenuTrigger!: MatMenuTrigger;

  ngOnInit(): void {
    this.getSemaforoConfig();
    this.getDataMonitor();
    this.startAutoUpdate();
    this.updatePerMinute();
  }

  updatePerMinute() {
    // Crear un observable que emita cada segundo
    const timer$ = interval(1000);

    // Actualizar el contador cada segundo
    const secondsCounter = timer$.subscribe(() => {
      // Solo decrementar si el contador es mayor que 0
      if (this.secondsUntilRefresh > 0) {
        this.secondsUntilRefresh--;
        this.cdr.detectChanges();
      }
    });

    // Actualizar los datos cada minuto
    this.subscription = interval(60000).subscribe(() => {
      console.log('Ejecutando getDataFromDatabase() automáticamente...');
      this.getDataMonitor();
      this.getSemaforoConfig();
      this.secondsUntilRefresh = 60; // Reiniciar el contador
    });

    // Agregar el contador de segundos a las subscripciones
    this.subscriptions.add(secondsCounter);
  }

  ngAfterViewInit(): void {
    // Forzar la detección de cambios y luego enfocar la primera fila
    this.cdr.detectChanges(); // Esto asegura que las filas estén renderizadas
    this.focusRow(0); // Ahora puedes hacer focus a la primera fila
    // this.getDataMonitor(); //cambio 12/03/25
  }

  ngOnDestroy(): void {
    clearInterval(this.intervalId);
    this.subscriptions.unsubscribe();
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  consultaEdocta(data: dataSortedMonitor) {
    // Obtener la fecha actual
    const fechaActual = new Date();

    const dia = fechaActual.getDate().toString().padStart(2, '0');
    const mes = (fechaActual.getMonth() + 1).toString().padStart(2, '0');
    const anio = fechaActual.getFullYear();

    const link = `https://siica.qualitas.com.mx/EdoCuenta/#/EdoCuenta.get?ramo=04&poliza=${data.poliza}&inciso=${data.inciso}&fecha=${dia}%2F${mes}%2F${anio}`;
    window.open(link, '_blank');
  }

  getDataMonitor(): void {
    this.loading = true;
    //this.secondsUntilRefresh = 60; // Reiniciar el contador cuando se actualizan los datos manualmente
    this.subscriptions.add(
      this.reportService.getReporte().subscribe(({ body }) => {
        const sortedData = body.sort(
          (a, b) =>
            new Date(a.fechaReporte).getTime() -
            new Date(b.fechaReporte).getTime()
        );
        this.reportesSubject.next(sortedData);
        this.dataSource.data = sortedData;
        console.log('Datos del monitor actualizados:', sortedData);
        this.totalReportes = sortedData.length;
        // Ahora, el focus se puede aplicar después de la detección de cambios
        setTimeout(() => {
          this.focusRow(0);
          this.loading = false;
          this.cdr.detectChanges();
        }, 0); // Usamos un `setTimeout` con 0ms de delay para que ocurra después del ciclo de cambios
      })
    );
  }

  getSemaforoConfig() {
    this.configService.getConfiguracion().subscribe({
      next: (response) => {
        this.configuracionSemaforo = response.body;
        this.setConfiguracion();
      },
    });
  }

  setConfiguracion() {
    this.tiempoSemaforoRevision = this.obtnerValores('SEMAFORO REVISION');
    this.tiempoSemaforoRespuesta = this.obtnerValores('SEMAFORO RESPUESTA');

    this.tiempoRevisionVerde = this.tiempoSemaforoRevision[0];
    this.tiempoRevisionAmarillo = this.tiempoSemaforoRevision[1];
    this.tiempoRevisionRojo = this.tiempoSemaforoRevision[2];
    this.tiempoRespuestaVerde = this.tiempoSemaforoRespuesta[0];
    this.tiempoRespuestaAmarillo = this.tiempoSemaforoRespuesta[1];
    this.tiempoRespuestaRojo = this.tiempoSemaforoRespuesta[2];

    console.log(
      'Verde revision:',
      this.tiempoRevisionVerde,
      'Amarillo revision:',
      this.tiempoRevisionAmarillo,
      'Rojo revision:',
      this.tiempoRevisionRojo
    );
    console.log(
      'Verde Respuesta:',
      this.tiempoRespuestaVerde,
      'Amarillo Respuesta:',
      this.tiempoRespuestaAmarillo,
      'Rojo Respuesta:',
      this.tiempoRespuestaRojo
    );
  }

  obtnerValores(descripcion: string): string[] {
    const config = this.configuracionSemaforo.find(
      (item) => item.descripcion === descripcion
    );
    return config ? config.valor.split(',') : [];
  }
  startAutoUpdate(): void {
    this.intervalId = setInterval(() => {
      this.dataSource.data.forEach((reporte) => {
        reporte.fechaReporte2 = this.calcularTiempoRespuesta(
          reporte.fechaReporte
        );
        if (reporte.inicioGestionCobranza) {
          reporte.fechaReporte3 = this.calcularTiempoRespuesta(
            reporte.inicioGestionCobranza
          );
        }
      });

      //this.reportesSubject.next(updatedData); // Emitimos los nuevos datos
      this.cdr.detectChanges(); // Forzar detección de cambios
    }, 1000);
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  calcularTiempoRespuesta(tiempoRevision: Date): string {
    const diffMs = Date.now() - new Date(tiempoRevision).getTime();
    const dias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diffMs / (1000 * 60)) % 60);
    const segundos = Math.floor((diffMs / 1000) % 60);

    return `${dias.toString().padStart(2, '0')}:${horas
      .toString()
      .padStart(2, '0')}:${minutos.toString().padStart(2, '0')}:${segundos
      .toString()
      .padStart(2, '0')}`;
  }

  getChipClassRevision(row: any): string {
    const tiempoTotalMinutos = this.calcularMinutosTotales(
      row.inicioGestionCobranza
    );

    if (tiempoTotalMinutos <= Number(this.tiempoRevisionVerde)) {
      return 'custom-chip-revision custom-chip-verde';
    } else if (
      tiempoTotalMinutos <= Number(this.tiempoRevisionAmarillo) &&
      tiempoTotalMinutos > Number(this.tiempoRevisionVerde)
    ) {
      return 'custom-chip-revision custom-chip-amarillo';
    } else {
      return 'custom-chip-revision custom-chip-rojo';
    }
  }

  getChipClassRespuesta(row: any): string {
    const tiempoTotalMinutos = this.calcularMinutosTotales(row.fechaReporte);

    if (tiempoTotalMinutos <= Number(this.tiempoRespuestaVerde)) {
      return 'custom-chip-revision custom-chip-verde';
    } else if (
      tiempoTotalMinutos <= Number(this.tiempoRespuestaAmarillo) &&
      tiempoTotalMinutos > Number(this.tiempoRespuestaVerde)
    ) {
      return 'custom-chip-revision custom-chip-amarillo';
    } else {
      return 'custom-chip-revision custom-chip-rojo';
    }
  }
  calcularMinutosTotales(tiempoRevision: Date): number {
    const diffMs = Date.now() - new Date(tiempoRevision).getTime();
    return Math.floor(diffMs / (1000 * 60)); // Convertir a minutos
  }
  openDetailModal(report: dataSortedMonitor, index?: number): void {
    const currentUser = this.authService.userData();

    const isLockedByAnotherUser =
      report.usuarioGestionCobranza !== currentUser.sub &&
      report.inicioGestionCobranza !== null;
    const isLockedByAnotherUserSP =
      report.usuarioGestionCobranza !== currentUser.sub &&
      report.inicioGestionCobranza !== null;
    const isSinPoliza = report.estatusCorto === 'SIN POLIZA';
    const isGestionNotStarted = !report.inicioGestionCobranza;
    const isGestionSPNotStarted = !report.inicioGestionCobranza;

    // Si el reporte está bloqueado por otro usuario
    if (!isSinPoliza && isLockedByAnotherUser) {
      this.askToTakeOverLockedReport(report);
      return;
    }

    if (isSinPoliza && isLockedByAnotherUserSP) {
      this.askToTakeOverLockedReport(report);
      return;
    }

    // Si el reporte no tiene póliza
    if (isSinPoliza) {
      this.handleSinPolizaReport(report, isGestionSPNotStarted);
      return;
    }

    // Si no está bloqueado y tiene póliza, abrir el modal de detalle
    this.openReportDetailModal(report, isGestionNotStarted);
  }

  private askToTakeOverLockedReport(report: dataSortedMonitor): void {
    const confirmRef = this.dialog.open(ConfirmComponent, {
      data: {
        titulo: 'Reporte bloqueado',
        descripcion: `El reporte está siendo gestionado por <b>${
          report.estatusCorto === 'SIN POLIZA'
            ? report.usuarioGestionCobranza
            : report.usuarioGestionCobranza
        }</b>, ¿Desea gestionarlo?`,
        tipo: 'confirm',
        botones: ['Si', 'No'],
      },
      disableClose: true,
    });

    confirmRef.afterClosed().subscribe((result) => {
      if (result) {
        if (report.estatusCorto === 'SIN POLIZA') {
          //AQUI ESTARIA EL REPORTE BLOQUEADO
          this.actualizacionDatosRevisionSP(report.reporteId, 103);
          this.openReportDetailModal(report, true);
        } else {
          //AQUI ESTARIA EL REPORTE BLOQUEADO
          const accion = 103
          this.actualizacionDatosRevision(report.reporteId, accion);
          this.openReportDetailModal(report, true);
        }
      } else {
        console.warn('No tienes permiso para abrir este reporte.');
      }
    });
  }

  private handleSinPolizaReport(
    report: dataSortedMonitor,
    needsGestionUpdate: boolean
  ): void {
    if (needsGestionUpdate) {
      //AQUI ESTARIA EL REPORTE LIBRE
      this.actualizacionDatosRevisionSP(report.reporteId, 101);
    }
    this.openReportDetailModal(report, false);
  }

  private openReportDetailModal(
    report: dataSortedMonitor,
    needsGestionUpdate: boolean
  ): void {
    if (needsGestionUpdate) {
      //AQUI ESTARIA EL REPORTE LIBRE CON DOBLE CLICK
      const accion = 101
      this.actualizacionDatosRevision(report.reporteId, accion);
    }
    const request: any = {
      poliza: report.poliza,
      inciso: report.inciso,
      fecha: moment(report.fechaOcurrido).format('DD/MM/YYYY'),
      ramo: '04',
      reporte: report.reportesise || report.reportesac,
    };

    this.getCarinfo(report.reporteId).subscribe({
      next: (carInfo) => {
        this.carInformation = [];
        console.log('Datos del carro obtenidos', carInfo);
        const user = this.authService.userData();
        this.carInformation = carInfo;
        report.usuarioGestionCobranza = user.sub;

        this.getPolizaInfoLocal(request).subscribe({
          next: (polizaInfo) => {
            console.log('Informacion de la poliza:', polizaInfo);
            this.infoPoliza = polizaInfo;

            const modalData = {
              report,
              carInfo: this.carInformation,
              polizaInfo: this.infoPoliza,
            };
            console.log('Datos del reporte:', modalData);
            this.openDialogForm(modalData);
          },
        });
      },
    });
  }

  openDialogForm(modalData: any) {
    // Detener todas las actualizaciones antes de abrir el modal
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    this.subscriptions.unsubscribe(); // Detener todas las demás suscripciones
    this.subscriptions = new Subscription(); // Reiniciar el contenedor de suscripciones

    const dialogRef = this.dialog.open(DetailReportModalComponent, {
      width: '50%',
      maxWidth: '900px',
      height: 'auto',
      data: modalData,
      disableClose: true,
      autoFocus: true,
      restoreFocus: true,
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('Modal cerrado, reiniciando actualizaciones...');
      this.secondsUntilRefresh = 60;
      this.isModalOpen = false; // Resetear la bandera cuando se cierra el modal
      this.subscriptions = new Subscription(); // Crear nuevo contenedor de suscripciones
      this.getDataMonitor(); // Actualizar datos primero
      this.startAutoUpdate(); // Reiniciar actualización automática
      this.updatePerMinute(); // Reiniciar el contador
    });
  }

  getCarinfo(reporteId: number): Observable<BodyCar[]> {
    return this.reportService
      .getDataCar(reporteId)
      .pipe(map((response) => response.body));
  }

  getPolizaInfo(
    payload: InsurancePolicyRequest
  ): Observable<InsurancePolicyResponse> {
    return this.reportServicePoliza
      .getInsurancePolicy(payload)
      .pipe(map((response) => response.body));
  }
  getPolizaInfoLocal(
    payload: InsurancePolicyRequest
  ): Observable<InsurancePolicyResponse> {
    return this.reportServicePoliza
      .getInsurancePolicyLocal(payload)
      .pipe(map((response) => response.body));
  }
  actualizacionDatosRevision(ID: number, accion:number): void {
    const user = this.authService.userData();
    const data: dataUpdate = { ID: ID, ususarioGestion: user.sub, accion  };
    this.reportService.postDatosRevision(data).subscribe({
      next: () => {
        console.log('Datos actualizados correctamente');
        this.getDataMonitor();
      },
      error: (error) => console.error('Error al actualizar datos:', error),
    });
  }
  actualizacionDatosRevisionSP(ID: number, accion:number): void {
    const user = this.authService.userData();
    const data: dataUpdate = { ID: ID, ususarioGestion: user.sub, accion };
    this.reportService.postDatosRevision(data).subscribe({
      next: () => {
        console.log('Datos actualizados correctamente');
        this.getDataMonitor();
      },
      error: (error) => console.error('Error al actualizar datos:', error),
    });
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
        if (!this.isModalOpen) {
          this.isModalOpen = true;
          this.openDetailModal(data);
          event.preventDefault();
        }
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

  contextMenuPosition = { x: '0px', y: '0px' };
  contextMenuData: any;
  onRightClick(event: MouseEvent, data: dataSortedMonitor, element: any) {
    event.preventDefault(); // evitar el menú por defecto del navegador

    console.log(data);
    this.dataAux = data;
    // Guardamos los datos de la fila clickeada
    this.contextMenuData = element;

    // Posicionamos el menú en el punto del click
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';

    // Abrimos el menú en esa posición
    this.matMenuTrigger.openMenu();
  }
  obtenerDatos() {
    const user = this.authService.userData();
    const reportData = this.dataAux;
    const ID = this.dataAux!.reporteId;
    if (!reportData) {
      console.warn('No hay datos en dataAux');
      return;
    }
    const isLockedByAnotherUser =
      reportData.usuarioGestionCobranza !== user.sub &&
      reportData.inicioGestionCobranza !== null;

    if (isLockedByAnotherUser) {
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Reporte bloqueado',
          descripcion: `El reporte está siendo gestionado por <b>${
            reportData.estatusCorto === 'SIN POLIZA'
              ? reportData.usuarioGestionCobranza
              : reportData.usuarioGestionCobranza
          }</b>, ¿Desea gestionarlo?`,
          tipo: 'confirm',
          botones: ['Si', 'No'],
        },
        disableClose: true,
      });

      confirmRef.afterClosed().subscribe((result) => {
        if (result) {
          //CAMBIO POLIZA CUANDO ALGUIEN TIENE ESE REPORTE BLOQUEADO
          const data: dataUpdate = { ID: ID, ususarioGestion: user.sub, accion: 104 };
          this.reportService.postDatosRevision(data).subscribe({
            next: (response) => {
              const requestLocal: any = {
                poliza: reportData.poliza,
                inciso: reportData.inciso,
                fecha: moment(reportData.fechaOcurrido).format('DD/MM/YYYY'),
                ramo: '04',
                reporte: reportData.reportesise || reportData.reportesac,
              };
              // Combinar ambas llamadas asíncronas en paralelo
              forkJoin({
                carInfo: this.getCarinfo(reportData.reporteId),
                polizaInfo: this.getPolizaInfoLocal(requestLocal),
              }).subscribe({
                next: ({ carInfo, polizaInfo }) => {
                  console.log(
                    'Datos del carro del reporte desde la tabla de cobranza',
                    carInfo
                  );
                  console.log(
                    'Datos de la póliza del reporte desde la tabla de cobranza',
                    polizaInfo
                  );

                  console.log('Datos completos');
                  this.abrirModalCambioPoliza(reportData, carInfo, polizaInfo);
                },
                error: (err) => {
                  console.error('Error al obtener datos:', err);
                },
              });
            },
          });
        } else {
          return;
        }
      });
    } else {
      //CAMBIO POLIZA DIRECTO
      const data: dataUpdate = { ID: ID, ususarioGestion: user.sub, accion: 102 };
      this.reportService.postDatosRevision(data).subscribe({
        next: (response) => {
          console.log('Datos actualizados correctamente');
          const requestLocal: any = {
            poliza: reportData.poliza,
            inciso: reportData.inciso,
            fecha: moment(reportData.fechaOcurrido).format('DD/MM/YYYY'),
            ramo: '04',
            reporte: reportData.reportesise || reportData.reportesac,
          };
          // Combinar ambas llamadas asíncronas en paralelo
          forkJoin({
            carInfo: this.getCarinfo(reportData.reporteId),
            polizaInfo: this.getPolizaInfoLocal(requestLocal),
          }).subscribe({
            next: ({ carInfo, polizaInfo }) => {
              console.log(
                'Datos del carro del reporte desde la tabla de cobranza',
                carInfo
              );
              console.log(
                'Datos de la póliza del reporte desde la tabla de cobranza',
                polizaInfo
              );

              console.log('Datos completos');
              this.abrirModalCambioPoliza(reportData, carInfo, polizaInfo);
            },
            error: (err) => {
              console.error('Error al obtener datos:', err);
            },
          });
        },
      });
    }
  }

  abrirModalCambioPoliza(
    reportData: dataSortedMonitor,
    carInfo: BodyCar[],
    polizaInfo: InsurancePolicy
  ) {
    this.isModalOpen = true;
    // Detener todas las actualizaciones antes de abrir el modal
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    this.subscriptions.unsubscribe(); // Detener todas las demás suscripciones
    this.subscriptions = new Subscription(); // Reiniciar el contenedor de suscripciones
    const dialogRef = this.dialog.open(CambioPolizaComponent, {
      data: {
        reportData: reportData,
        carInfo: carInfo,
        polizaInfo: polizaInfo,
      },
      width: '80%',
      maxWidth: '850px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      console.log('El modal de cambio de poliza se ha cerrado', result);
      this.secondsUntilRefresh = 60;
      this.isModalOpen = false; // Resetear la bandera cuando se cierra el modal
      this.subscriptions = new Subscription(); // Crear nuevo contenedor de suscripciones
      this.getDataMonitor(); // Actualizar datos primero
      this.startAutoUpdate(); // Reiniciar actualización automática
      this.updatePerMinute();
    });
  }

  openTatuajes(tatuajes: any) {
    console.log(tatuajes);
    this.dialog.open(ModalTatuajes, {
      data: tatuajes,
      disableClose: true,
    });
  }
}
