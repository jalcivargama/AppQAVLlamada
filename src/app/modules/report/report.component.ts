import { Body } from './../monitor/interfaces/responsableCatalog.interface';
import { Component, AfterViewInit, ViewChild, signal, ElementRef, HostListener, inject, computed, effect, OnDestroy, OnInit, ChangeDetectorRef, ViewChildren, QueryList } from '@angular/core';
import { provideNativeDateAdapter, MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { RouterModule } from '@angular/router';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatDialog} from '@angular/material/dialog';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { ToolbarComponent } from '../../shared/navbar/toolbar/toolbar.component';
import { MatListModule } from '@angular/material/list';
import { SnavService } from '../../services/snav/snav.service';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatCheckbox, MatCheckboxModule } from '@angular/material/checkbox';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { provideMomentDateAdapter } from '@angular/material-moment-adapter';
import { MatChipsModule } from '@angular/material/chips';
import { FlexLayoutModule } from '@angular/flex-layout';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatAutocompleteModule, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReportService } from '../../services/report.service';
import { ReportCreateRequest, ReportResponse, ReportCreateResponse, StateResponse, MunicipalityResponse, ColonyResponse, InsurancePolicyResponse, InsurancePolicyRequest, QuestionRequest, QuestionResponse, ColorResponse, RenewedInsurancePolicyRequest, EdoPobRequest, EdoPobResponse, CoordinatesWAResponse, CoordinatesWARequest, PhoneMITELResponse, TonnageResponse } from '../../interfaces/report.interface';
import { CommonModule } from '@angular/common';
import { RcComponent } from './dialogs/rc/rc.component';
import { SurveyComponent } from './dialogs/survey/survey.component';
import { DomSanitizer } from "@angular/platform-browser";
import moment from 'moment';
import { VinComponent } from './dialogs/vin/vin.component';
import { ConfirmComponent } from './dialogs/confirm/confirm.component';
import { MapComponent } from './dialogs/map/map.component';
import { GoogleMapsModule } from '@angular/google-maps';
import { SurveyEditComponent } from './dialogs/survey-edit/survey-edit.component';
import { disableTabKey, enableTabKey, validateLetters, validateLettersPaste, validateNumber, validateNumberPaste, validateSpecialsCharacters, validateSpecialsCharactersPaste } from '../../shared/utils';
import { AuthService } from '../../services/auth.service';
import { FooterComponent } from '../../shared/footer/footer.component';
import { PermisosPerfilService } from '../../services/permisosPerfil.service';
import { NgxMatTimepickerModule, NgxMatTimepickerComponent } from 'ngx-mat-timepicker';
import { SurveyModalComponent } from './dialogs/survey-modal/survey-modal.component';
import { EditSurveyModalComponent } from './dialogs/edit-survey-modal/edit-survey-modal.component';
import { FormTatuajeComponent } from './dialogs/formTatuaje/formTatuaje.component';
import { Permisos } from '../../interfaces/permisos.interface';
import { SegundasLlamadasModalComponent } from './dialogs/segundas-llamadas-modal/segundas-llamadas-modal.component';
import { CitasModalComponent } from './dialogs/citas-modal/citas-modal.component';
import { DatosAseguradoCitas } from '../../interfaces/datos-asegurado-citas.interface';
import { ConsultasService } from '../consultaCobranza/services/consultas.service';
import { BodyConsulta } from '../consultaCobranza/interfaces/consulta.interface';
import { StatusReportResponse } from '../../interfaces/response-status-report.interface';
import { catchError, map, Observable, of } from 'rxjs';

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'app-report',
  standalone: true,
  providers: [provideNativeDateAdapter(), provideMomentDateAdapter(MY_DATE_FORMATS), { provide: MAT_DATE_LOCALE, useValue: 'es-MX' }],
  imports: [
    RouterModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatSidenavModule,
    ToolbarComponent,
    MatListModule,
    MatExpansionModule,
    MatSelectModule,
    MatCheckboxModule,
    MatCardModule,
    FlexLayoutModule,
    MatIconModule,
    MatSlideToggleModule,
    MatDatepickerModule,
    MatChipsModule,
    MatTabsModule,
    CommonModule,
    MatNativeDateModule,
    MatTooltipModule,
    MatProgressBarModule,
    MatAutocompleteModule,
    GoogleMapsModule,
    FooterComponent,
    NgxMatTimepickerModule],
  templateUrl: './report.component.html',
  styleUrl: './report.component.scss'
})
export class ReportComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('snav') snav!: MatSidenav;
  @ViewChild('ejercicioEle') ejercicioElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('reporteSACEle') reporteSACElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('reporteSISEEle') reporteSISEElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('siniestroEle') siniestroElemento!: ElementRef<HTMLInputElement>;

  @ViewChild('comoOcurrio2Ele') comoOcurrio2Elemento!: MatSelect;
  @ViewChild('polizaEle') polizaElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('nombreAseguradoEle') nombreAseguradoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('telefonoEle') telefonoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('telefono2Ele') telefono2Elemento!: ElementRef<HTMLInputElement>;
  @ViewChild('incisoEle') incisoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('endosoEle') endosoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('extensionRCEle') extensionRCElemento!: MatCheckbox;
  @ViewChild('marcaEle') marcaElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('telefonoExtraEle') telefonoExtraElemento!: MatCheckbox;
  @ViewChild('telefono3Ele') telefono3Elemento!: ElementRef<HTMLInputElement>;
  @ViewChild('nombreReportaEle') nombreReportaElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('modeloEle') modeloElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('serieEle') serieElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('fechaReporteEle') fechaReporteElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('horaReporteEle') horaReporteElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('fechaOcurridoEle') fechaOcurridoElemento!: MatDatepicker<Date>;
  @ViewChild('fechaOcurridoIEle') fechaOcurridoIElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('horaOcurridoEle') horaOcurridoElemento!: NgxMatTimepickerComponent;
  @ViewChild('horaOcurridoIEle') horaOcurridoIElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('nombreConductorEle') nombreConductorElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('apellidoPaternoConductorEle') apellidoPaternoConductorElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('apellidoMaternoConductorEle') apellidoMaternoConductorElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('placasEle') placasElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('colorEle') colorElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('tipoVehiculoEle') tipoVehiculoElemento!: MatSelect;
  @ViewChild('tipoBeneficioEle') tipoBeneficioElemento!: MatSelect;

  @ViewChild('ubicacionEle') ubicacionElemento!: MatSelect;
  @ViewChild('estadoOrigenEle') estadoOrigenElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('calleOrigenEle') calleOrigenElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('entreCallesOrigenEle') entreCallesOrigenElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('municipioOrigenEle') municipioOrigenElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('coloniaOrigenEle') coloniaOrigenElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('codigoPostalOrigenEle') codigoPostalOrigenElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('referenciasOrigenEle') referenciasOrigenElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('coordenadasOrigenEle') coordenadasOrigenElemento!: ElementRef<HTMLInputElement>;

  @ViewChild('estadoDestinoEle') estadoDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('municipioDestinoEle') municipioDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('calleDestinoEle') calleDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('entreCallesDestinoEle') entreCallesDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('coloniaDestinoEle') coloniaDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('codigoPostalDestinoEle') codigoPostalDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('referenciasDestinoEle') referenciasDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('coordenadasDestinoEle') coordenadasDestinoElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('guardarReporteEle') guardarReporteElemento!: MatButton;
  @ViewChild('limpiarButton') limpiarButton!: MatButton;
  @ViewChild('actualizarReporteEle') actualizarReporteElemento!: MatButton;
  @ViewChild('contestarCuestionarioEle') contestarCuestionarioElemento!: MatButton;
  @ViewChild('waEle') waElemento!: MatIcon;
  @ViewChild('waCEle') waCElemento!: MatIcon;
  @ViewChild('bPolEle') bPolElemento!: MatIcon;
  @ViewChild('waCTooltip') waCTooltip!: MatTooltip;
  @ViewChildren(NgModel) controls!: QueryList<NgModel>;


  readonly panelOpenState = signal(false);
  caracteresMax: boolean = false;
  longitudMax: number = 0;
  nubeFlag: boolean = false;
  ramo: string = '04 AUTOMOVILES';
  consultadoEn: string = '';
  PAVial: string = '';
  paquete: string = '';
  estatusUno: string = '';
  avPlus: string = '';
  remolque: string = '';
  condicionesGenerales: string = '';
  estatusDos: string = '';
  ejercicio: string = moment().format('YY');
  reporteSAC: string = '';
  reporteSISE: string = '';
  siniestro: string = '';

  pantallasAutorizadas: Permisos[] = [];
  comoOcurrio2: string = 'ASISTENCIA VIAL - GRUA';
  poliza: string = '';
  nombreAsegurado: string = '';
  telefono: string = '';
  telefono2: string = '';
  inciso: string = '';
  endoso: string = '';
  extensionRC: boolean = false;
  marca: string = '';
  telefonoExtra: boolean = false;
  telefono3: string = '';
  nombreReporta: string = '';
  modelo: string = '';
  serie: string = '';
  fechaReporte: any = moment().format('YYYY-MM-DD');
  horaReporte: string = moment().format("HH:mm");
  fechaOcurrido: any = moment().toDate();
  horaOcurrido: string = moment().format("HH:mm");
  fechaMaxima: Date = this.fechaOcurrido;
  nombreConductor: string = '';
  apellidoPaternoConductor: string = '';
  apellidoMaternoConductor: string = '';
  placas: string = '';
  color: string = '';
  tipoBeneficio: string = '001';
  reporteID: number = 0;
  ubicacion: string = '01';
  estadoOrigen: any;
  calleOrigen: string = '';
  entreCallesOrigen: string = '';
  municipioOrigen: any;
  coloniaOrigen: any;
  codigoPostalOrigen: string = '';
  referenciasOrigen: string = '';
  coordenadasOrigen: string = '';

  estadoDestino: string = '';
  municipioDestino: string = '';
  calleDestino: string = '';
  entreCallesDestino: string = '';
  coloniaDestino: string = '';
  codigoPostalDestino: string = '';
  referenciasDestino: string = '';
  coordenadasDestino: string = '';

  oficina: string = '';
  usuarioCabina: string = '';
  gerenciaEmision: string = '';
  agente: string = '';

  estadosO: any;
  estadosD: any;
  municipiosO: any;
  municipiosD: any;
  coloniasO: any;
  coloniasD: any;
  coloniasOTemp: any;
  coloniasDTemp: any;

  tiempo = 0;
  interval: any;
  private bloquearFocusTelefono = false;
  private consultaService = inject(ConsultasService);
  private cdr = inject(ChangeDetectorRef);
  public dataConsulta: BodyConsulta[] = [];
  public isCobranza: boolean = false
  private consultaData: BodyConsulta = {} as BodyConsulta;
  private snackBar = inject(MatSnackBar);
  infoPoliza: any;
  barraProgresoDatosGenerales: boolean = false;
  barraProgresoCapturaReporte: boolean = false;
  barraProgresoUbicacionOrigen: boolean = false;
  barraProgresoUbicacionDestino: boolean = false;
  colores: any[] = [];
  @ViewChild(MatAutocompleteTrigger) autocomplete!: MatAutocompleteTrigger;
  colorEsSeleccionado: boolean = false;
  estadoOrigenEsSeleccionado: boolean = false;
  municipioOrigenEsSeleccionado: boolean = false;
  coloniaOrigenEsSeleccionado: boolean = false;
  estadoDestinoEsSeleccionado: boolean = false;
  municipioDestinoEsSeleccionado: boolean = false;
  coloniaDestinoEsSeleccionado: boolean = false;
  infoReporte: any;
  esDeshabilitadoSeleccionador: boolean = false;
  geocoder: google.maps.Geocoder | undefined;
  nuevaPolizaEncontrada: boolean = false;
  resultadoCuestionario: any = [];
  puedeGuardarReporte: boolean = true;
  puedeContestarCuestionario: boolean = true;
  cuestionarioAgrupado: any[] = [];
  verMas = false;
  extensionRCDatos: any = {};
  consultoReporte: boolean = false;
  puedeBuscarMapa: boolean = false;
  barraProgresoCondicionesGenerales: boolean = false;
  idLlamada: string = '';
  contestoCuestionario: boolean = false;
  indication: any;
  envioWA: boolean = false;
  encontroWA: boolean = false;
  encontroMapa: boolean = false;
  consultoPoliza: boolean = false;
  tonelajeD: string = '';
  tonelajeDTemp: string = '';
  tonelaje: string = '';
  tonelajeAux: string = '';
  usoEnterInciso: boolean = false;
  puedeCrear: boolean = false;
  puedeModificar: boolean = false;
  fechaCaptura: string = '';
  consultoCoordenadasOrigen: boolean = false;
  consultoCoordenadasDestino: boolean = false;
  tipoVehiculo: string = '';
  tonelajes: any;
  preguntasAgrupar: number = 8;
  URLGrabacion: string = '';
  citaSeleccionada: boolean = false;
  citaData: any = {};
  tatuajeInfo: any ;
  tatuajeResultForm: any;
  reporte = computed(() => this.reportService.reportPendiente()); //aqui esta suscrito el cambio del reporte que viene desde el pendiente.
  llamada = computed(() => this.reportService.callPendiente());
  reporteSP = computed(() => this.reportService.reportSP());
  reporteIn: string = '';
  puedeEditarCuestionario: boolean = true;
  puedeCancelarEdicion: boolean = false;
  tipoVehiculoPrev: string = '';
  pantallasMenu: Permisos[] = [];
  datosCitaModal: DatosAseguradoCitas = {
    asegurado: '',
    coordenadasOrigen: '',
    estadoOrigen: '',
    municipioOrigen: '',
    calleOrigen: '',
    refOrigen: '',
    coordenadasDestino: '',
    estadoDestino: '',
    municipioDestino: '',
    calleDestino: '',
    refDestino: '',
    citaDatos: undefined
  };
  iconosPantallas = [
      {
        ruta: 'report',
        icon: 'phone_callback',
        nombre: 'Toma de llamada',
        id: 1
      },
      {
        ruta: 'cobranza',
        icon: 'attach_money',
        nombre: 'Monitor cobranza',
        id: 2
      },
      {
        ruta: 'usuarios',
        icon: 'person',
        nombre: 'Administración usuarios',
        id: 4
      },
      {
        ruta: 'configuracion',
        icon: 'settings',
        nombre: 'Configuración de herramientas',
        id: 6
      },
      {
        ruta: 'consulta',
        icon: 'manage_search',
        nombre: 'Reverso Cobranza',
        id: 3
      },
      {
        ruta: 'pendientes',
        icon: 'move_to_inbox',
        nombre:'Monitor pendientes',
        id: 5
      },
    ]
  cobranza: any = null;
  hasSiniestro: boolean = false;
  reporteSISEAux: string = '';
  estatusCorto: any = '';
  reporteSACAux: string = '';
  cleanHistorial: boolean = true;
  isLoading: boolean = false;
  coordenadasRequeridas: boolean = false;
  estatusInvalido: boolean = false;
  phoneRequired: boolean = true;

  constructor(public dialog: MatDialog, private snavService: SnavService, private reportService: ReportService, private sanitizer: DomSanitizer, private auth: AuthService, private permisosService: PermisosPerfilService
  ) {
    effect(() => {

      const reporteValue = this.reporte();
      const llamadaValue = this.llamada();
      const reporteSinPoliza = this.reporteSP();
      console.log('Esto es lo que se emite desde Monitor', this.llamada()); //este es lo que se manda cuando no tiene poliza
      if(llamadaValue) {
        this.barraProgresoCapturaReporte = true;
        this.reportService.getCallAmelia(llamadaValue.id).subscribe((response: any) => {
          console.log('Lo que recibo despues de getCallAmelia:',response);
          if(response.msg == 'OK'){
              this.cleanData();
              this.puedeCancelarEdicion = true;
              if(response.body.usrGestion != this.auth.userData().sub.toUpperCase()) {
                this.blockCall(llamadaValue.id, this.auth.userData().sub.toUpperCase());
              }
              // this.reportService.getDialogRef().close();
              this.dataCallAmelia(response);
          }
          else{
            this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {
              duration: 4000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['error-snackbar', 'custom-snackbar']
            });
          }
          this.barraProgresoCapturaReporte = false;
        },
        (error) => {
          console.error(error);
          this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {
            duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
          this.barraProgresoCapturaReporte = false;
        });
      }

      if(reporteValue) {
        const regex = new RegExp(`^${this.ramo.split(' ')[0]}${this.ejercicio}\\d{7}$`);

        const isValid = regex.test(reporteValue.reporte);
        this.cleanData();
        this.puedeCancelarEdicion = true;
        if(reporteValue.usuarioGestion != this.auth.userData().sub.toUpperCase()) {
          this.blockReport(reporteValue.id, this.auth.userData().sub.toUpperCase());
        }
        // this.reportService.getDialogRef().close();
        if(isValid){
          this.reporteSISE = reporteValue.reporte.toString().slice(4);
          this.reporteSISEElemento.nativeElement.focus();
        }
        else{
          this.reporteSAC = reporteValue.reporte.toString().slice(2);
          this.reporteSACElemento.nativeElement.focus();
        }
      }

      if(reporteSinPoliza) {
        const regex = new RegExp(`^${this.ramo.split(' ')[0]}${this.ejercicio}\\d{7}$`);

        const isValid = regex.test(reporteSinPoliza.reporte);
          this.cleanData();
          this.puedeCancelarEdicion = true;
          if(isValid){
            this.reporteSISE = reporteSinPoliza.reporte.slice(4);
            this.reporteSISEElemento.nativeElement.focus();
          }
          else{
            this.reporteSAC = reporteSinPoliza.reporte.slice(2);
            this.reporteSACElemento.nativeElement.focus();
          }
      }
    });
  }

  ngOnInit() {
    disableTabKey();
    this.bloquearFocusTelefono = false;
    if(window.navigator.userAgent.indexOf('Edg') > -1){
      this.indication = localStorage.getItem('indication');
    }
    this.getTonnages();
    this.setPantallasMenu()
  }

  ngAfterViewInit(): void {
    this.controls.forEach(control => {
      control.control.markAllAsTouched();
      control.control.updateValueAndValidity();
    })
    this.bloquearFocusTelefono = false;
    this.snavService.setSnav(this.snav);
    this.reporteSACElemento.nativeElement.focus();
    this.disableExtensionRC();
    this.disableLocation();
    this.incisoElemento.nativeElement.setAttribute('readonly', '');
    this.incisoElemento.nativeElement.setAttribute('disabled', '');

    this.puedeCrear = this.permisosService.puedeCrear(this.permisosService.getRutaActual());
    this.puedeModificar = this.permisosService.puedeModificar(this.permisosService.getRutaActual());
    // Si no tiene permisos de Crear, deshabilita
    if(!this.puedeCrear){
      this.disableVehicle();
      this.disableOtherFields();
    }
  }

  ngOnDestroy(): void {
    this.clearTimer();
    enableTabKey();
    this.reportService.reportPendiente.set(null);
    this.reportService.callPendiente.set(null);
    this.reportService.reportSP.set(null);
  }
  setPantallasMenu(){
    this.pantallasAutorizadas = this.permisosService.getPermisos()
    console.log('Pantallas permitidas:',this.permisosService.getPermisos())
    this.pantallasMenu = this.pantallasAutorizadas.map(p => {
  const match = this.iconosPantallas.find(i => i.ruta === p.ruta);
  return {
    ...p,
    icon: match?.icon || 'help',
    nombre: match?.nombre || p.ruta,
    id: match?.id ?? 9999 // si no hay match, le das un id muy alto para que quede al final
  };
})
.sort((a,b) => a.id - b.id)
  }
  startTimer(): void {
    this.interval = setInterval(() => {
      this.tiempo++;
    }, 1000);
  }



  resetTimer(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      this.tiempo = 0;
    }
  }



  cleanPanelAutocomplete() {
    this.colores = [];
    this.estadosO = [];
    this.estadosD = [];
    this.municipiosO = [];
    this.municipiosD = [];
    this.coloniasO = [];
    this.coloniasD = [];
  }

  selectColor() {
    console.log('Color seleccionado');
    this.colorEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectLocation(event: any) {
    let co = this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
    let eco = this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
    let ro = this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');

    if(event.value == '02') {
      if(co) {
        co.textContent = '29. Carretera';
      }
      if(eco) {
        eco.textContent = '30. Kilómetro';
      }
      if(ro) {
        ro.textContent = '31. Dirección';
      }

      this.estadoOrigen = '';
      this.municipioOrigen = '';
      this.coloniaOrigen = '';
      this.codigoPostalOrigen = '';
      this.calleOrigen = '';
      this.entreCallesOrigen = '';
      this.referenciasOrigen = '';
      this.coordenadasOrigen = '';

      this.estadoDestino = '';
      this.municipioDestino = '';
      this.coloniaDestino = '';
      this.codigoPostalDestino = '';
      this.calleDestino = '';
      this.entreCallesDestino = '';
      this.referenciasDestino = '';
      this.coordenadasDestino = '';
      this.puedeBuscarMapa = true;
      this.puedeContestarCuestionario = true;
      this.puedeEditarCuestionario = true;

      this.enableLocation();
    }
    else{
      if(co) {
        co.textContent = '29. Calle';
      }
      if(eco) {
        eco.textContent = '30. Entre';
      }
      if(ro) {
        ro.textContent = '31. Referencias';
      }
      this.puedeBuscarMapa = true;
    }
    event.source.close();
    this.estadoOrigenElemento.nativeElement.focus();
  }

  selectVehicleType(event: any) {
    this.tonelajeAux = this.tonelajeAux === ''  ? event.value.split('|')[0] : this.tonelajeAux;
    if(this.resultadoCuestionario && this.resultadoCuestionario.length > 0 || this.tonelajeAux != event.value.split('|')[0]) {
      if((this.tonelajeD || this.tipoVehiculo.split('|')[0]) != event.value.split('|')[0] || this.tonelajeAux != event.value.split('|')[0]) {
        this.puedeGuardarReporte = true;
        const confirmRef = this.dialog.open(ConfirmComponent, {
          data: {
            titulo: 'Cambio de Tipo de vehículo o tonelaje',
            descripcion: 'El tipo de vehículo está cambiando a un tonelaje diferente y tendrá que capturar nuevamente el cuestionario correspondiente ¿Está seguro?',
            tipo: 'confirm',
            botones: ['Sí', 'No']
          },
          disableClose: true
        });

        confirmRef.afterClosed().subscribe(result => {
          console.log(result);
          if(result) {
            this.resultadoCuestionario = [];
            this.cuestionarioAgrupado = [];
            this.contestoCuestionario = false;
            if(this.PAVial === '50 CLUB DE ASISTENCIA'){
              this.puedeContestarCuestionario = true;
            }else{
              this.puedeContestarCuestionario = false;
            }
            this.tonelaje = '';
            this.tonelajeD = '';
            this.tonelajeDTemp = '';
            this.tonelajeAux = event.value.split('|')[0];
          }
          else{
            this.tipoVehiculo = this.tipoVehiculoPrev;
          }
          setTimeout(() => {
            this.ubicacionElemento._elementRef.nativeElement.focus();
            this.ubicacionElemento.open();
          }, 100);
        });
      }
      else{
        this.tipoVehiculoPrev = event.value;
      }
    }
    else{
      setTimeout(() => {
        this.ubicacionElemento._elementRef.nativeElement.focus();
        this.ubicacionElemento.open();
      }, 100);
    }
  }

  enableLocation() {
    this.ubicacionElemento._elementRef.nativeElement.removeAttribute('readonly');
    this.estadoOrigenElemento.nativeElement.removeAttribute('readonly');
    this.municipioOrigenElemento.nativeElement.removeAttribute('readonly');
    this.coloniaOrigenElemento.nativeElement.removeAttribute('readonly');
    this.codigoPostalOrigenElemento.nativeElement.removeAttribute('readonly');
    this.calleOrigenElemento.nativeElement.removeAttribute('readonly');
    this.entreCallesOrigenElemento.nativeElement.removeAttribute('readonly');
    this.referenciasOrigenElemento.nativeElement.removeAttribute('readonly');
    this.coordenadasOrigenElemento.nativeElement.removeAttribute('readonly');

    this.ubicacionElemento._elementRef.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.estadoOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.municipioOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.codigoPostalOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.coordenadasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');

    this.ubicacionElemento._elementRef.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.estadoOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.municipioOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.codigoPostalOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.coordenadasOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');

    this.estadoDestinoElemento.nativeElement.removeAttribute('readonly');
    this.municipioDestinoElemento.nativeElement.removeAttribute('readonly');
    this.coloniaDestinoElemento.nativeElement.removeAttribute('readonly');
    this.codigoPostalDestinoElemento.nativeElement.removeAttribute('readonly');
    this.calleDestinoElemento.nativeElement.removeAttribute('readonly');
    this.entreCallesDestinoElemento.nativeElement.removeAttribute('readonly');
    this.referenciasDestinoElemento.nativeElement.removeAttribute('readonly');
    this.coordenadasDestinoElemento.nativeElement.removeAttribute('readonly');

    this.estadoDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.municipioDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.codigoPostalDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.calleDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.referenciasDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.coordenadasDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');

    this.estadoDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.municipioDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.codigoPostalDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.calleDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.referenciasDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.coordenadasDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
  }

  disableLocation() {
    this.ubicacionElemento._elementRef.nativeElement.setAttribute('readonly', 'true');
    this.estadoOrigenElemento.nativeElement.setAttribute('readonly', 'true');
    this.municipioOrigenElemento.nativeElement.setAttribute('readonly', 'true');
    this.coloniaOrigenElemento.nativeElement.setAttribute('readonly', 'true');
    this.codigoPostalOrigenElemento.nativeElement.setAttribute('readonly', 'true');
    this.calleOrigenElemento.nativeElement.setAttribute('readonly', 'true');
    this.entreCallesOrigenElemento.nativeElement.setAttribute('readonly', 'true');
    this.referenciasOrigenElemento.nativeElement.setAttribute('readonly', 'true');
    this.coordenadasOrigenElemento.nativeElement.setAttribute('readonly', 'true');

    this.ubicacionElemento._elementRef.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.estadoOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.municipioOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.codigoPostalOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.coordenadasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');

    this.ubicacionElemento._elementRef.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.estadoOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.municipioOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.codigoPostalOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.coordenadasOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');

    this.estadoDestinoElemento.nativeElement.setAttribute('readonly', 'true');
    this.municipioDestinoElemento.nativeElement.setAttribute('readonly', 'true');
    this.coloniaDestinoElemento.nativeElement.setAttribute('readonly', 'true');
    this.codigoPostalDestinoElemento.nativeElement.setAttribute('readonly', 'true');
    this.calleDestinoElemento.nativeElement.setAttribute('readonly', 'true');
    this.entreCallesDestinoElemento.nativeElement.setAttribute('readonly', 'true');
    this.referenciasDestinoElemento.nativeElement.setAttribute('readonly', 'true');
    this.coordenadasDestinoElemento.nativeElement.setAttribute('readonly', 'true');

    this.estadoDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.municipioDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.codigoPostalDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.calleDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.referenciasDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.coordenadasDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');

    this.estadoDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.municipioDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.codigoPostalDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.calleDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.referenciasDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.coordenadasDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
  }

  setActions(event: any, nextElement: any, min: number) {
    event.preventDefault();
    event.stopPropagation();

    let thisTarget = event.target;
    let thisElement = thisTarget.getAttribute('name');
    let thisElementIsRequired = thisTarget.hasAttribute('required');
    let thisElementType = thisTarget as HTMLElement;
    let thisElementLabel = thisTarget;
    // console.log(thisTarget);

    if(thisElementType.closest('input') || thisElementType.closest('mat-select') || thisElementType.closest('mat-datepicker')) {
      thisElementLabel = thisElementLabel.previousElementSibling.textContent;
    }
    else if(thisElementType.closest('mat-checkbox')) {
      thisElementLabel = thisElementLabel.textContent;
    }
    thisElementLabel = (thisElementLabel.indexOf(". ") == -1) ? thisElementLabel : thisElementLabel.replace(/^\d+\.\s/, '');

    // Coloca ceros a la izquierda cunado se ingresa caracteres menor de 10
    if(thisElement == 'poliza') {
      if(thisTarget.value != '' && thisTarget.value != null){
        thisTarget.value = thisTarget.value.padStart(min, '0');
        this.poliza = thisTarget.value;
      }
    }

    if((thisElement == 'reporteSAC' && thisTarget.value != '') || (thisElement == 'reporteSISE' && thisTarget.value != '')) {
      thisTarget.value = thisTarget.value.padStart(min, '0');
      if(thisElement == 'reporteSAC') {
        this.reporteSAC = thisTarget.value;
      }
      else{
        this.reporteSISE = thisTarget.value;
      }
    }
    // if(thisElement == 'reporteSISE' && thisTarget.value == '') {
    //   this.getNumberFromMITEL();
    // }

    if(thisElement == 'fechaOcurrido') {
      this.fechaCaptura = moment().format('DD/MM/YY HH:mm:ss.SSSSSSSSS');
      this.resetTimer();
      this.startTimer();
    }

    if(thisElement == 'horaOcurrido') {
      this.fechaCaptura = moment().format('DD/MM/YY HH:mm:ss.SSSSSSSSS');
    }

    if(thisElement == 'color' && thisTarget.value != '') {
      this.barraProgresoCapturaReporte = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.colorEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.color) == false){
          this.reportService.getColor(this.color).subscribe((response: ColorResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                this.color = '';
                this.snackBar.open('No se encontró coincidencias de su búsqueda', 'Cerrar', {
                  duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
              }
              else {
                this.colores = response.body;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.colores.length == 1) {
                  if(!this.encontroWA && !this.encontroMapa){
                    this.enableLocation();
                  }
                  this.puedeBuscarMapa = true;
                  thisTarget.value = this.colores[0].idColor + ' ' + this.colores[0].color;
                  this.color = this.colores[0].idColor + ' ' + this.colores[0].color;
                  this.cleanPanelAutocomplete();
                  this.colorEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  if(this.poliza != ''){
                    this.ubicacionElemento._elementRef.nativeElement.focus();
                    this.ubicacionElemento.open();
                  }
                  else{
                    this.tipoVehiculoElemento._elementRef.nativeElement.focus();
                    this.tipoVehiculoElemento.open();
                  }
                  // Si no se ha obtenido las coordenadas y aún está en envío
                  if(!this.encontroWA && this.envioWA){
                    this.getCoordinatesFromWA('origen');
                  }
                }
              }
            }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoCapturaReporte = false;
          },
          (error) => {
            console.error(error);
            if(error.status == 404){
              this.color = '';
              this.snackBar.open('Búsqueda inválida', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            else{
              this.snackBar.open('Hubo un error en la búsqueda', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            this.barraProgresoCapturaReporte = false;
          });
        }
        else{
          if(!this.encontroWA && !this.encontroMapa){
            this.enableLocation();
          }
          this.puedeBuscarMapa = true;
          if(this.poliza != ''){
            this.ubicacionElemento._elementRef.nativeElement.focus();
            this.ubicacionElemento.open();
          }
          else{
            this.tipoVehiculoElemento._elementRef.nativeElement.focus();
            this.tipoVehiculoElemento.open();
          }
          this.colorEsSeleccionado = false;
          this.barraProgresoCapturaReporte = false;
          // Si no se ha obtenido las coordenadas y aún está en envío
          if(!this.encontroWA && this.envioWA){
            this.getCoordinatesFromWA('origen');
          }
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        this.enableLocation();
        this.puedeBuscarMapa = true;
        if(this.poliza != ''){
          this.ubicacionElemento._elementRef.nativeElement.focus();
          this.ubicacionElemento.open();
        }
        else{
          this.tipoVehiculoElemento._elementRef.nativeElement.focus();
          this.tipoVehiculoElemento.open();
        }
        this.colorEsSeleccionado = false;
        this.barraProgresoCapturaReporte = false;
      }
    }

    else if(thisElement == 'ubicacion' && thisTarget.value != '') {
      // Si no se ha obtenido las coordenadas y aún está en envío
      this.estadoOrigenElemento.nativeElement.focus();
      if(!this.encontroWA && this.envioWA){
        this.getCoordinatesFromWA('origen');
      }
    }

    else if(thisElement == 'estadoOrigen' && thisTarget.value != '') {
      this.barraProgresoUbicacionOrigen = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.estadoOrigenEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.estadoOrigen) == false){
          this.reportService.getStates(this.estadoOrigen).subscribe((response: StateResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                this.estadoOrigen = '';
                this.snackBar.open('No se encontró coincidencias de su búsqueda', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
              }
              else {
                this.estadosO = response;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.estadosO?.body.length == 1) {
                  thisTarget.value = this.estadosO?.body[0].claveEstado + ' ' + this.estadosO?.body[0].estado;
                  this.estadoOrigen = this.estadosO?.body[0].claveEstado + ' ' + this.estadosO?.body[0].estado;
                  this.cleanPanelAutocomplete();
                  this.estadoOrigenEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  this.municipioOrigenElemento.nativeElement.focus();
                }
              }
            }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoUbicacionOrigen = false;
          },
          (error) => {
            console.error(error);
            if(error.status == 404){
              this.estadoOrigen = '';
              this.snackBar.open('Búsqueda inválida', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            else{
              this.snackBar.open('Hubo un error en la búsqueda', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            this.barraProgresoUbicacionOrigen = false;
          });
        }
        else{
          this.municipioOrigenElemento.nativeElement.focus();
          this.estadoOrigenEsSeleccionado = false;
          this.barraProgresoUbicacionOrigen = false;
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        this.municipioOrigenElemento.nativeElement.focus();
        this.estadoOrigenEsSeleccionado = false;
        this.barraProgresoUbicacionOrigen = false;
      }
    }

    else if(thisElement == 'municipioOrigen' && thisTarget.value != '') {
      this.barraProgresoUbicacionOrigen = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.municipioOrigenEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.municipioOrigen) == false){
          this.reportService.getMunicipalities(this.estadoOrigen.split(' ')[0], this.municipioOrigen).subscribe((response: MunicipalityResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                this.municipioOrigen = '';
                this.snackBar.open('No se encontró coincidencias de su búsqueda', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
              }
              else {
                this.municipiosO = response;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.municipiosO?.body.length == 1) {
                  thisTarget.value = this.municipiosO?.body[0].idMunicipio + ' ' + this.municipiosO?.body[0].municipio;
                  this.municipioOrigen = this.municipiosO?.body[0].idMunicipio + ' ' + this.municipiosO?.body[0].municipio;
                  this.cleanPanelAutocomplete();
                  this.municipioOrigenEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  this.coloniaOrigenElemento.nativeElement.focus();
                }
              }
            }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoUbicacionOrigen = false;
          },
          (error) => {
            console.error(error);
            if(error.status == 404){
              this.municipioOrigen = '';
              this.snackBar.open('Búsqueda inválida', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            else{
              this.snackBar.open('Hubo un error en la búsqueda', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            this.barraProgresoUbicacionOrigen = false;
          });
        }
        else{
          this.coloniaOrigenElemento.nativeElement.focus();
          this.municipioOrigenEsSeleccionado = false;
          this.barraProgresoUbicacionOrigen = false;
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        this.coloniaOrigenElemento.nativeElement.focus();
        this.municipioOrigenEsSeleccionado = false;
        this.barraProgresoUbicacionOrigen = false;
      }
    }

    else if(thisElement == 'coloniaOrigen' && thisTarget.value != '') {
      this.barraProgresoUbicacionOrigen = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.coloniaOrigenEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.coloniaOrigen) == false){
          this.reportService.getColonies(this.municipioOrigen.split(' ')[0], this.coloniaOrigen).subscribe((response: ColonyResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                // this.coloniaOrigen = '';
                this.snackBar.open('No se encontró coincidencias, la Colonia se guardará tal cual lo ingresó', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
                this.codigoPostalOrigenElemento.nativeElement.focus();
              }
              else {
                this.coloniasO = response;
                this.coloniasOTemp = this.coloniasO?.body;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.coloniasO?.body.length == 1) {
                  thisTarget.value = this.coloniasO?.body[0].idColonia + ' ' + this.coloniasO?.body[0].colonia;
                  this.coloniaOrigen = this.coloniasO?.body[0].idColonia + ' ' + this.coloniasO?.body[0].colonia;
                  this.codigoPostalOrigen = this.coloniasO?.body[0].cp;
                  this.cleanPanelAutocomplete();
                  this.coloniaOrigenEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  this.codigoPostalOrigenElemento.nativeElement.focus();
                }
              }
            }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoUbicacionOrigen = false;
          },
          (error) => {
            console.error(error);
            if(error.status == 404){
              this.coloniaOrigen = '';
              this.snackBar.open('Búsqueda inválida', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['info-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            else{
              this.snackBar.open('Hubo un error en la búsqueda', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            this.barraProgresoUbicacionOrigen = false;
          });
        }
        else{
          this.codigoPostalOrigenElemento.nativeElement.focus();
          this.coloniaOrigenEsSeleccionado = false;
          this.barraProgresoUbicacionOrigen = false;
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        let colony = this.coloniasOTemp.find((c: any) => c.idColonia === this.coloniaOrigen.split(' ')[0]);
        this.codigoPostalOrigen = colony.cp;
        this.coloniasOTemp = [];
        this.codigoPostalOrigenElemento.nativeElement.focus();
        this.coloniaOrigenEsSeleccionado = false;
        this.barraProgresoUbicacionOrigen = false;
      }
    }

    else if(thisElement == 'estadoDestino' && thisTarget.value != '') {
      this.barraProgresoUbicacionDestino = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.estadoDestinoEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.estadoDestino) == false){
          this.reportService.getStates(this.estadoDestino).subscribe((response: StateResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                this.estadoDestino = '';
                this.snackBar.open('No se encontró coincidencias de su búsqueda', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
              }
              else {
                this.estadosD = response;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.estadosD?.body.length == 1) {
                  thisTarget.value = this.estadosD?.body[0].claveEstado + ' ' + this.estadosD?.body[0].estado;
                  this.estadoDestino = this.estadosD?.body[0].claveEstado + ' ' + this.estadosD?.body[0].estado;
                  this.cleanPanelAutocomplete();
                  this.estadoDestinoEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  this.municipioDestinoElemento.nativeElement.focus();
                }
              }
            }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoUbicacionDestino = false;
          },
          (error) => {
            console.error(error);
            if(error.status == 404){
              this.estadoDestino = '';
              this.snackBar.open('Búsqueda inválida', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            else{
              this.snackBar.open('Hubo un error en la búsqueda', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            this.barraProgresoUbicacionDestino = false;
          });
        }
        else{
          this.municipioDestinoElemento.nativeElement.focus();
          this.estadoDestinoEsSeleccionado = false;
          this.barraProgresoUbicacionDestino = false;
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        this.municipioDestinoElemento.nativeElement.focus();
        this.estadoDestinoEsSeleccionado = false;
        this.barraProgresoUbicacionDestino = false;
      }
    }

    else if(thisElement == 'municipioDestino' && thisTarget.value != '') {
      this.barraProgresoUbicacionDestino = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.municipioDestinoEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.municipioDestino) == false){
          this.reportService.getMunicipalities(this.estadoDestino.split(' ')[0], this.municipioDestino).subscribe((response: MunicipalityResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                this.municipioDestino = '';
                this.snackBar.open('No se encontró coincidencias de su búsqueda', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
              }
              else {
                this.municipiosD = response;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.municipiosD?.body.length == 1) {
                  thisTarget.value = this.municipiosD?.body[0].idMunicipio + ' ' + this.municipiosD?.body[0].municipio;
                  this.municipioDestino = this.municipiosD?.body[0].idMunicipio + ' ' + this.municipiosD?.body[0].municipio;
                  this.cleanPanelAutocomplete();
                  this.municipioDestinoEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  this.coloniaDestinoElemento.nativeElement.focus();
                }
              }
            }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoUbicacionDestino = false;
          },
          (error) => {
            console.error(error);
            if(error.status == 404){
              this.municipioDestino = '';
              this.snackBar.open('Búsqueda inválida', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            else{
              this.snackBar.open('Hubo un error en la búsqueda', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            this.barraProgresoUbicacionDestino = false;
          });
        }
        else{
          this.coloniaDestinoElemento.nativeElement.focus();
          this.municipioDestinoEsSeleccionado = false;
          this.barraProgresoUbicacionDestino = false;
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        this.coloniaDestinoElemento.nativeElement.focus();
        this.municipioDestinoEsSeleccionado = false;
        this.barraProgresoUbicacionDestino = false;
      }
    }

    else if(thisElement == 'coloniaDestino' && thisTarget.value != '') {
      this.barraProgresoUbicacionDestino = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.coloniaDestinoEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.coloniaDestino) == false){
          this.reportService.getColonies(this.municipioDestino.split(' ')[0], this.coloniaDestino).subscribe((response: ColonyResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                // this.coloniaDestino = '';
                this.snackBar.open('No se encontró coincidencias, la Colonia se guardará tal cual lo ingresó', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
                this.codigoPostalDestinoElemento.nativeElement.focus();
              }
              else {
                this.coloniasD = response;
                this.coloniasDTemp = this.coloniasD?.body;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.coloniasD?.body.length == 1) {
                  thisTarget.value = this.coloniasD?.body[0].idColonia + ' ' + this.coloniasD?.body[0].colonia;
                  this.coloniaDestino = this.coloniasD?.body[0].idColonia + ' ' + this.coloniasD?.body[0].colonia;
                  this.codigoPostalDestino = this.coloniasD?.body[0].cp;
                  this.cleanPanelAutocomplete();
                  this.coloniaDestinoEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  this.codigoPostalDestinoElemento.nativeElement.focus();
                }
              }
            }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoUbicacionDestino = false;
          },
          (error) => {
            console.error(error);
            if(error.status == 404){
              this.coloniaDestino = '';
              this.snackBar.open('Búsqueda inválida', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['info-snackbar', 'custom-snackbar']
              });
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            else{
              this.snackBar.open('Hubo un error en la búsqueda', 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']});
              setTimeout(() => {
                this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }, 4000);
            }
            this.barraProgresoUbicacionDestino = false;
          });
        }
        else{
          this.codigoPostalDestinoElemento.nativeElement.focus();
          this.coloniaDestinoEsSeleccionado = false;
          this.barraProgresoUbicacionDestino = false;
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        let colony = this.coloniasDTemp.find((c: any) => c.idColonia === this.coloniaDestino.split(' ')[0]);
        this.codigoPostalDestino = colony.cp;
        this.coloniasDTemp = [];
        this.codigoPostalDestinoElemento.nativeElement.focus();
        this.coloniaDestinoEsSeleccionado = false;
        this.barraProgresoUbicacionDestino = false;
      }
    }

    else if(thisElement == 'coordenadasOrigen' && thisTarget.value != '') {
      if(!this.consultoCoordenadasOrigen) {
        if(this.validateCoordinates(this.coordenadasOrigen) == false) {
          this.snackBar.open('El formato de las coordenadas es inválido. El formato correcto es: latitud, longitud (ejemplo: 19.4326, -99.1332)', 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
          });
          this.coordenadasOrigenElemento.nativeElement.focus();
          return;
        }
        let latOrigen: number = Number(this.coordenadasOrigen.split(',')[0].replace(/\s+/g, ''));
        let lng: number = Number(this.coordenadasOrigen.split(',')[1].replace(/\s+/g, ''));

        this.getAddressFromCoordinates(latOrigen, lng, 'origen', 'coordenadas');
        this.consultoCoordenadasOrigen = true;
      }
      else{
        this.estadoDestinoElemento.nativeElement.focus();
      }
    }

    else if(thisElement == 'coordenadasDestino' && thisTarget.value != '') {
      if(!this.consultoCoordenadasDestino) {
        if(this.validateCoordinates(this.coordenadasDestino) == false) {
          this.snackBar.open('El formato de las coordenadas es inválido. El formato correcto es: latitud, longitud (ejemplo: 19.4326, -99.1332)', 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
          });
          this.coordenadasDestinoElemento.nativeElement.focus();
          return;
        }
        let latDestino: number = Number(this.coordenadasDestino.split(',')[0].replace(/\s+/g, ''));
        let lng: number = Number(this.coordenadasDestino.split(',')[1].replace(/\s+/g, ''));

        this.getAddressFromCoordinates(latDestino, lng, 'destino', 'coordenadas');
        this.consultoCoordenadasDestino = true;
      }
      else{
        if(!this.consultoReporte) {
          if(!this.contestoCuestionario){
            if(this.PAVial === '50 CLUB DE ASISTENCIA'){
              this.puedeContestarCuestionario = true;
              this.puedeGuardarReporte = false;
            }else{
              this.puedeContestarCuestionario = false;
            }
            this.puedeEditarCuestionario = true;
            if(this.PAVial === '50 CLUB DE ASISTENCIA'){
              setTimeout(() => {
              this.guardarReporteElemento._elementRef.nativeElement.focus();
            });
            }else{
              setTimeout(() => {
              this.contestarCuestionarioElemento._elementRef.nativeElement.focus();
            });
            }

          }
          else{
            this.puedeContestarCuestionario = true;
            this.puedeEditarCuestionario = false;
            this.guardarReporteElemento._elementRef.nativeElement.focus();
          }
        }
        else{
          setTimeout(() => {
            this.contestarCuestionarioElemento._elementRef.nativeElement.focus();
          });
        }
      }
    }

    // Si es Requerido y NO tiene valor no prosigue
    else if(thisElementIsRequired && thisTarget.value == '' && this.phoneRequired === true){
      this.snackBar.open('El campo ' + thisElementLabel + ' es requerido', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['info-snackbar', 'custom-snackbar']});
    }
    // Si el valor es menor al límite mínimo no prosigue
    else if(thisTarget.value != '' && thisElementType.closest('input') && thisTarget.value.toString().length < min) {
      this.snackBar.open('El valor de ' + thisElementLabel + ' no debe ser menor a ' + min + ' caracteres', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['info-snackbar', 'custom-snackbar']
      });
      thisElement.nativeElement.focus();
    }
    else if(thisTarget.value != '' && thisElementType.closest('input') && thisElement === 'telefono' && !/^\d{10}$/.test(thisTarget.value.toString())) {
      this.snackBar.open('El formato del teléfono es invalido', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['info-snackbar', 'custom-snackbar']
      });
    }
    // Si el Modelo no está entre 1926 y año siguiente no prosigue
    else if(thisElement == 'modelo' && (Number(thisTarget.value) < 1926 || Number(thisTarget.value) > Number(moment().add(1, 'years').format('YYYY')))) {
      this.snackBar.open('El ' + thisElementLabel + ' debe ser entre 1926 y ' + moment().add(1, 'years').format('YYYY'), 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['info-snackbar', 'custom-snackbar']
      });
    }
    // Si es Requerido y tiene valor o no es Requerido prosigue
    else if((thisElementIsRequired && thisTarget.value != '') || thisElementIsRequired == false) {
      let thisTabIndex = Number(thisTarget.getAttribute('tabindex'));
      let nextElement: any = document.querySelector('[tabindex="' + (thisTabIndex + 1) + '"]') as HTMLElement;
      let nextTabIndex = Number(nextElement.getAttribute('tabindex'));

      if((thisElement == 'reporteSAC' && thisTarget.value != '') || (thisElement == 'reporteSISE' && thisTarget.value != '')) {
        if(this.isLoading) return;
        this.nuevaPolizaEncontrada = false;
        this.getReport(thisElement);
        return;
      }
      else if(thisElement == 'poliza') {
        if(thisTarget.value != ''){
          if(this.inciso === '' || this.inciso == null){
            this.inciso = '0001';
          }
          this.incisoElemento.nativeElement.removeAttribute('readonly');
          this.incisoElemento.nativeElement.removeAttribute('disabled');
        }
        else{
          this.incisoElemento.nativeElement.setAttribute('readonly', '');
          this.incisoElemento.nativeElement.setAttribute('disabled', '');
        }
      }
      else if(thisElement == 'inciso' && thisTarget.value != '') {
        this.usoEnterInciso = true;
        this.getInsurancePolicy();
      }
      else if(thisElement == 'extensionRC') {
        if(this.infoPoliza && this.infoPoliza.body.coberturasList.find((c: any) => c.codigo === '13') != undefined) {
          const confirmRef = this.dialog.open(ConfirmComponent, {
            data: {
              titulo: 'Precaución',
              descripcion: 'ATENCIÓN, PÓLIZA CON COBERTURA EXT. DE RC, CONFIRMAR CORRECTAMENTE LOS DATOS',
              tipo: 'information',
              botones: ['Aceptar', '']
            },
            panelClass: 'caution',
            disableClose: true
          });

          confirmRef.afterClosed().subscribe(result => {
            console.log(result);
            this.nombreReportaElemento.nativeElement.focus();
          });
        }
      }

      else if(thisElement == 'referenciasDestino') {
        if(this.coordenadasDestinoElemento.nativeElement.getAttribute('readonly')) {
          if(!this.contestoCuestionario){
            if(this.PAVial === '50 CLUB DE ASISTENCIA'){
              this.puedeContestarCuestionario = true;
            }else{
              this.puedeContestarCuestionario = false;
            }
            this.puedeEditarCuestionario = true;
            setTimeout(() => {
              this.contestarCuestionarioElemento._elementRef.nativeElement.focus();
            });
          }
          else{
            this.guardarReporteElemento._elementRef.nativeElement.focus();
          }
        }
      }

      else if(thisElement == 'coordenadasDestino') {
        if(!this.consultoReporte) {
          if(!this.contestoCuestionario){
            if(this.PAVial === '50 CLUB DE ASISTENCIA'){
              this.puedeContestarCuestionario = true;
            }else{
              this.puedeContestarCuestionario = false;
            }
            this.puedeEditarCuestionario = true;
            setTimeout(() => {
              this.contestarCuestionarioElemento._elementRef.nativeElement.focus();
            });
          }
          else{
            this.guardarReporteElemento._elementRef.nativeElement.focus();
          }
        }
        else{
          setTimeout(() => {
            this.contestarCuestionarioElemento._elementRef.nativeElement.focus();
          });
        }
      }

      // Si el siguiente elemento es de Solo lectura, se salta y se va al siguiente elemento
      while(nextElement && (nextElement.hasAttribute('readonly') || nextElement.classList.contains('readonly'))) {
        nextElement = document.querySelector('[tabindex="' + (nextTabIndex + 1) + '"]') as HTMLElement;
        if(nextElement){
          nextTabIndex = Number(nextElement.getAttribute('tabindex'));
        }
      }
      // Enfoca el siguiente elemento
      if(nextElement){
        nextElement.focus();
      }

      // console.log(thisTabIndex, nextElement, nextTabIndex);

      if(nextTabIndex == 11) { // 7. Fec. Ocurrido
        this.fechaOcurrido = moment().toDate();
        this.horaOcurrido = moment().format("HH:mm");
        this.fechaOcurridoElemento.open();
      }
      if(nextTabIndex == 12) { // 8. Hr. Ocurrido
        this.horaOcurrido = moment().format("HH:mm");
        if(this.horaOcurridoElemento) {
          this.horaOcurridoElemento.open();
        }
      }

      // console.log(thisTarget, thisTarget.value, thisTarget.getAttribute('name'), nextElement);
    }
  }

  validateCoordinates(coordinates: string): boolean {
    const regex = /^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/;
    return regex.test(coordinates);
  }
  getNumberFromMITEL() {
    if(this.consultoReporte){
      return
    }
    console.log('Bloqueo de servicio llamadas:', this.bloquearFocusTelefono)
    if(this.bloquearFocusTelefono){
        this.barraProgresoDatosGenerales = false;
        return;
    }
    this.waElemento._elementRef.nativeElement.classList.remove('readonly');
    if(this.telefono == '') {
      this.barraProgresoDatosGenerales = true;
      this.reportService.getReportesByExt(this.auth.userData().extencion).subscribe({
        next: (response) => {
          console.log('Endpoint nuevo: ',response);
          this.barraProgresoDatosGenerales = false;
          let tipoReporte = response.msg;
          switch (tipoReporte) {
            case 'CUESTIONARIO_PENDIENTE':
              this.bloquearFocusTelefono = true;
              const confirmRefSurvey = this.dialog.open(ConfirmComponent, {
                data: {
                  titulo: 'CUESTIONARIO PENDIENTE',
                  descripcion:
                    'Reporte con cuestionario pendiente por contestar. ' +
                    '¿Desea cargar la información del reporte y contestar el cuestionario ahora?',
                  tipo: 'confirm',
                  botones: ['Aceptar', 'Cancelar'],
                },
                panelClass: 'caution',
                disableClose: true,
              });
              confirmRefSurvey.afterClosed().subscribe(result => {
                if (result) {
                  let reporte: string = response.body.reporte;
                  const ramo = this.ramo.split(' ')[0];

                  const regexTipo1 = new RegExp(`^${ramo}\\d{2}\\d+$`);
                  const regexTipo2 = new RegExp(`^\\d{2}\\d+$`);

                  this.blockReport(
                    response.body.id,
                    this.auth.userData().sub.toUpperCase()
                  );

                  if (regexTipo1.test(reporte)) {
                    this.phoneRequired = false;
                    const anio = reporte.slice(2, 4);

                    this.reporteSISE = reporte.slice(4);
                    this.ejercicio = anio;

                    console.log('Reporte Tipo 1 (SISE) - Año:', anio);
                    this.telefonoElemento.nativeElement.setAttribute('readonly', 'true');
                    this.telefonoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                    this.telefonoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
                    this.reporteSISEElemento.nativeElement.focus();
                  } else if (regexTipo2.test(reporte)) {
                    this.phoneRequired = false;
                    const anio = reporte.slice(0, 2);
                    this.ejercicio = anio;
                    this.reporteSAC = reporte.slice(2);

                    console.log('Reporte Tipo 2 (SAC) - Año:', anio);

                    this.reporteSACElemento.nativeElement.focus();
                  } else {
                    console.error('Formato de reporte no reconocido:', reporte);
                  }
                }else{
                  this.bloquearFocusTelefono = true;
                  this.getPhoneAux();
                }
              });
              break;
            case 'LLAMADA_INCONCLUSA':
              this.bloquearFocusTelefono = true;
              const confirmRefCall = this.dialog.open(ConfirmComponent, {
                data: {
                  titulo: 'LLAMADA INCONCLUSA',
                  descripcion:
                    'Llamada inconclusa. ' +
                    '¿Desea cargar la información y terminar con el reporte?',
                  tipo: 'confirm',
                  botones: ['Aceptar', 'Cancelar'],
                },
                panelClass: 'caution',
                disableClose: true,
              });

              confirmRefCall.afterClosed().subscribe(result => {
                if(result){
                  this.blockCall(response.body.id, this.auth.userData().sub.toUpperCase());
                  this.dataCallAmelia(response);
                }else{
                  this.bloquearFocusTelefono = true;
                  this.getPhoneAux();
                }
              });

              break;
            case 'SIN_PENDIENTES':
              this.bloquearFocusTelefono = true;
              this.getPhoneAux();
              break;
            case 'SIN LLAMADA EN CURSO':
              this.bloquearFocusTelefono = true;
              this.getPhoneAux();
              break;
            case 'EL SERVICIO EXTERNO SAC NO RESPONDE':
              this.snackBar.open('Error de conexión con SAC. Contacte al administrador.', 'Cerrar', {duration: 6000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
              break;
          }
        },
        error: (error) => {
          console.error(error);
        }
      });
    }
  }

  telefonoValido(numero: string): boolean {

    const regex = /^[1-9]\d{9}$/;

    if (!regex.test(numero)) return false;

    if (/^(\d)\1{9}$/.test(numero)) return false;

    if (['1234567890', '9876543210'].includes(numero)) return false;

    if (/^(\d{2})\1{4}$/.test(numero)) return false;

    if (/0000$/.test(numero)) return false;

    if (/^0000/.test(numero)) return false;
    return true;
  }
  getPhoneAux(){
    this.reportService.getPhoneMITEL(this.auth.userData().extencion).subscribe((response: PhoneMITELResponse) => {
        console.log(response);
        if(response.body && response.body.codigo == 0 ){
          this.phoneRequired = true;
          const valid = this.telefonoValido(response.body.caller);
          if(response.body.caller.length !== 10 || valid === false){
            const confirmRef = this.dialog.open(ConfirmComponent, {
              data: {
              titulo: 'Información',
              descripcion: '<b>Formato de teléfono invalido</b>, favor de ingresar un teléfono valido de 10 digitos',
              tipo: 'info',
              botones: ['Entendido']
            },
            panelClass: 'caution',
            disableClose: true
            });
            confirmRef.afterClosed().subscribe(result => {
              if(result) {
                this.telefono = response.body.caller;
                this.telefonoElemento.nativeElement.focus();
              }
            });
          }
          this.telefono = response.body.caller;
          this.idLlamada = response.body.callId;

          if(valid){
            this.phoneRequired = true;
            this.telefonoElemento.nativeElement.setAttribute('readonly', 'true');
            this.telefonoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
            this.telefonoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
          }
          this.telefono2Elemento.nativeElement.focus();
          this.barraProgresoDatosGenerales = false;
        }
        else{
          this.snackBar.open('No se encontró el número de llamada entrante, introduzca el teléfono manualmente', 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
          this.telefonoElemento.nativeElement.removeAttribute('readonly');
          this.telefonoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
          this.telefonoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
          this.barraProgresoDatosGenerales = false;
        }
      },
      (error) => {
        console.error(error);
        this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar']
        });
        this.barraProgresoDatosGenerales = false;
      });
  }
  getInsurancePolicy() {
    this.disableExtensionRC();
    this.barraProgresoCapturaReporte = true;
    const request: InsurancePolicyRequest = {
      poliza: this.poliza,
      inciso: this.inciso,
      fecha: moment(this.fechaOcurrido).format('DD/MM/YYYY'), //new Date(this.fechaOcurrido.toISOString()).toLocaleDateString('es-MX'),
      ramo: this.ramo.split(' ')[0]
    };

    if(this.nuevaPolizaEncontrada) {
      this.endosoElemento.nativeElement.removeAttribute('readonly');
      this.endosoElemento.nativeElement.removeAttribute('disabled');
      this.endosoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    }

    this.reportService.getInsurancePolicy(request).subscribe((response: InsurancePolicyResponse) => {
      console.log('Response de polizas: ',response);
      if(response.msg == 'OK'){
        if(response.body.poliza) {
          this.infoPoliza = response;
          if(this.infoPoliza.body.poliza.estatus === 'INCISO SIN COBERTURA: NO EXISTE INCISO'){
            this.snackBar.open('El inciso consultado no cuenta con cobertura', 'Cerrar', {duration: 4000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['info-snackbar', 'custom-snackbar']
            });
            this.inciso = '';
            this.nombreAsegurado = '';
            this.marca = '';
            this.modelo = '';
            this.serie = '';
            this.placas = '';
            this.barraProgresoCapturaReporte = false;
            this.polizaElemento.nativeElement.focus();
            return
          }
          if (this.infoReporte) {
            this.infoReporte.body.estatusCorto = '';
          }
          this.consultadoEn = this.infoPoliza.body.origenConsulta;
          this.paquete = this.infoPoliza.body.poliza.paquete;
          this.estatusUno = '';
          this.estatusDos = this.infoPoliza.body.poliza.estatus;
          this.PAVial = this.infoPoliza.body.poliza.proveedorAv;
          this.avPlus = (this.infoPoliza.body.poliza.avPlus == 'S') ? '*** AV PLUS ***' : '';
          this.remolque = this.infoPoliza.body.poliza.rem;
          this.condicionesGenerales = this.infoPoliza.body.poliza.condicionesGenerales;
          this.endoso = this.infoPoliza.body.pagos.ultimoEndoso.trim();
          // this.nombreConductor = (this.infoPoliza.body.vehiculo.conductor == '') ? this.nombreConductor : this.infoPoliza.body.vehiculo.conductor;
          this.nombreAsegurado = this.infoPoliza.body.poliza.nombreAsegurado;
          this.marca = this.infoPoliza.body.vehiculo.tipoDescripcion;
          this.modelo = this.infoPoliza.body.vehiculo.modelo;
          this.serie = this.infoPoliza.body.vehiculo.serie;
          this.placas = this.infoPoliza.body.vehiculo.placas ? this.infoPoliza.body.vehiculo.placas : 'SP';
          this.color = this.infoPoliza.body.vehiculo.color ? this.infoPoliza.body.vehiculo.color : this.color;
          this.oficina = this.infoPoliza.body.poliza.oficina;
          this.gerenciaEmision = this.infoPoliza.body.poliza.gerenciaEmision;
          this.agente = this.infoPoliza.body.poliza.codigoAgente + ' ' + this.infoPoliza.body.poliza.nombreAgente;
          this.estatusCorto = this.infoPoliza.body.poliza.estatusCorto
          this.barraProgresoCapturaReporte = false;
          // this.infoPoliza.body.poliza.tonelaje = ''
          if(this.PAVial === '50 CLUB DE ASISTENCIA'){
            this.openModalClubAsistencia('Este reporte no aplica para cuestionario. Confirma el número de reporte a nuestro asegurado y proporciona el número de club de asistencia para seguimiento: <b>8002000034</b>');
            this.puedeContestarCuestionario = true;
          }
          if(this.infoPoliza.body.poliza.tonelaje && Number(this.infoPoliza.body.poliza.tonelaje) <= 10){
            this.reportService.getTonnage(this.infoPoliza.body.poliza.tonelaje).subscribe((response: TonnageResponse) => {
              console.log(response);
              if(response.msg == 'OK'){
                if(this.tonelajeAux !== ''){
                  this.resultadoCuestionario = [];
                  this.cuestionarioAgrupado = [];
                  this.contestoCuestionario = false;
                  if(this.PAVial === '50 CLUB DE ASISTENCIA'){
                    // this.openModalClubAsistencia('Este reporte no aplica para cuestionario. Confirma el número de reporte a nuestro asegurado y proporciona el número de club de asistencia para seguimiento: <b>8002000034</b>');
                    this.puedeContestarCuestionario = true;
                  }else{
                    this.puedeContestarCuestionario = false;
                  }
                }
                this.tonelajeD = response.body.descripcion.charAt(0);
                this.tonelajeAux = this.tonelajeD;
                this.tonelaje = response.body.tonelaje;

                if(this.tonelajeDTemp) {
                  if(this.tonelajeDTemp != this.tonelajeD) {
                    this.puedeGuardarReporte = true;
                    const confirmRef = this.dialog.open(ConfirmComponent, {
                      data: {
                        titulo: 'Información',
                        descripcion: '<p>Polizas con tonelaje diferente, iniciar cuestionario para la poliza nueva.</p>',
                        tipo: 'information',
                        botones: ['Aceptar', '']
                      },
                      disableClose: true
                    });
                    confirmRef.afterClosed().subscribe(result => console.log(result));
                    this.resultadoCuestionario = [];
                    this.cuestionarioAgrupado = [];
                    this.contestoCuestionario = false;
                    if(this.PAVial === '50 CLUB DE ASISTENCIA'){
                      this.openModalClubAsistencia('Este reporte no aplica para cuestionario. Confirma el número de reporte a nuestro asegurado y proporciona el número de club de asistencia para seguimiento: <b>8002000034</b>');
                      this.puedeContestarCuestionario = true;
                    }else{
                      this.puedeContestarCuestionario = false;
                    }
                  }
                }
                this.tonelajeDTemp = response.body.descripcion.charAt(0);
              }
            },
            (error) => {
              console.error(error);
            });
          }
          else{
            if(Number(this.infoPoliza.body.poliza.tonelaje) > 10){
              this.tonelajeD = 'P';
              this.tonelaje = 'TRACTO';
            }else{
              this.tonelajeD = 'L';
              this.tonelaje = '1 TONELADA';
            }

            if(this.tonelajeDTemp) {
              if(this.tonelajeDTemp != this.tonelajeD) {
                const confirmRef = this.dialog.open(ConfirmComponent, {
                      data: {
                        titulo: 'Información',
                        descripcion: '<p>Polizas con tonelaje diferente, iniciar cuestionario para la poliza nueva.</p>',
                        tipo: 'information',
                        botones: ['Aceptar', '']
                      },
                      disableClose: true
                    });
                    confirmRef.afterClosed().subscribe(result => console.log(result));
                this.resultadoCuestionario = [];
                this.cuestionarioAgrupado = [];
                this.contestoCuestionario = false;
                if(this.PAVial === '50 CLUB DE ASISTENCIA'){
                  this.openModalClubAsistencia('Este reporte no aplica para cuestionario. Confirma el número de reporte a nuestro asegurado y proporciona el número de club de asistencia para seguimiento: <b>8002000034</b>');
                  this.puedeContestarCuestionario = true;
                }else{
                  this.puedeContestarCuestionario = false;
                }
              }
            }

            if(this.tonelajeD !== ''){
              this.tonelajeDTemp = this.tonelajeD;
            }else{
              this.tonelajeDTemp = 'L';
            }
          }

          if(this.infoPoliza.body.poliza.estatusCorto == 'NO PROCEDE' && this.serie != '' && this.serie.length > 10){
            const request: RenewedInsurancePolicyRequest = {
              serie: this.serie
            };
            this.reportService.getRenewedInsurancePolicy(request).subscribe((response: InsurancePolicyResponse) => {
              console.log(response);
              if(response.msg == 'OK'){
                if(response.body.cobertura != 'ROBO PARCIAL') {
                  // Cuando la poliza encuentra una renovada, pero es la misma póliza, la ignora
                  if(response.body.poliza != this.poliza) {
                    const confirmRef = this.dialog.open(ConfirmComponent, {
                      data: {
                        titulo: 'Información',
                        descripcion: '<p>Nueva Póliza encontrada: <b>' + response.body.poliza + '</b></p>',
                        tipo: 'information',
                        botones: ['Aceptar', '']
                      },
                      disableClose: true
                    });

                    this.nuevaPolizaEncontrada = true;

                    confirmRef.afterClosed().subscribe(result => {
                      console.log(result);
                      this.disableExtensionRC();
                      this.poliza = response.body.poliza;
                      this.incisoElemento.nativeElement.focus();
                    });
                  }
                }
              }
              else{
                console.log(response);
                this.nombreReportaElemento.nativeElement.focus();
                this.disableExtensionRC();
                this.snackBar.open('Información: ' + response.body, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['info-snackbar', 'custom-snackbar']
                });
              }
            },
            (error) => {
              console.error(error);
              this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
                verticalPosition: 'top',
                panelClass: ['error-snackbar', 'custom-snackbar']
              });
            });
          }
          else{
            if(this.infoPoliza.body.coberturasList.find((c: any) => c.codigo === '13') != undefined) {
              this.enableExtensionRC();
              const confirmRef = this.dialog.open(ConfirmComponent, {
                data: {
                  titulo: 'Precaución',
                  descripcion: 'ATENCIÓN, PÓLIZA CON COBERTURA EXT. DE RC, CONFIRMAR CORRECTAMENTE LOS DATOS',
                  tipo: 'information',
                  botones: ['Aceptar', '']
                },
                panelClass: 'caution',
                disableClose: true
              });

              confirmRef.afterClosed().subscribe(result => {
                console.log(result);
                this.nombreReportaElemento.nativeElement.focus();
              });
            }
            else{
              this.disableExtensionRC();
              this.extensionRC = false;
              this.extensionRCDatos = {};
              this.nombreReportaElemento.nativeElement.focus();
            }
          }

          this.disableVehicle();
        }
        else{
          this.snackBar.open('No se encontró información para esta póliza ' + this.poliza, 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
          this.disableExtensionRC();
          this.poliza = '';
          this.inciso = '';
          this.endoso = '';
          this.nombreAsegurado = '';
          this.marca = '';
          this.modelo = '';
          this.serie = '';
          this.placas = '';

          this.enableVehicle();
          this.polizaElemento.nativeElement.focus();
        }
        if(this.infoPoliza.body.tatuList && this.infoPoliza.body.tatuList.length > 0 ) {
          this.tatuajeInfo = this.infoPoliza.body.tatuList[0];
            const dialogTatuajeRef = this.dialog.open(FormTatuajeComponent,{
              data: this.infoPoliza.body.tatuList,
              width: '500px',
              disableClose: true
            })

            dialogTatuajeRef.afterClosed().subscribe(resultForm => {
              console.log('Valores del formulario de tatuaje',resultForm)
              this.tatuajeResultForm = resultForm;
              if(this.infoPoliza.body.tatuList[0].generaDi === '1'){
                this.incisoElemento.nativeElement.value = '9999';
                this.inciso = '9999';
              }
            })
          }else{
            console.log('No hay tatuajes para esta póliza');
            this.tatuajeInfo = undefined;
          }
      }
      else{
        this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar']
        });
        this.polizaElemento.nativeElement.focus();
      }
      this.barraProgresoCapturaReporte = false;
    },
    (error) => {
      console.error(error);
      this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar', 'custom-snackbar']
      });
      this.barraProgresoCapturaReporte = false;
      this.polizaElemento.nativeElement.focus();
      this.disableVehicle();
    });
  }
  openModalClubAsistencia(mensaje:string) {
    const dialogRef = this.dialog.open(ConfirmComponent,{
      data: {
        titulo: 'Información',
        descripcion: mensaje,
        tipo: 'info',
        botones: ['Entendido']
      },
      panelClass: 'caution',
      disableClose: true
    })
    dialogRef.afterClosed().subscribe(result => {
      console.log(result);
    });
  }

  handlePAVial(): boolean{
    if(this.PAVial === '50 CLUB DE ASISTENCIA') return true;

    return false;
  }
  handleReportClubAsistencia() {
    this.openModalClubAsistencia('Este reporte no aplica para cuestionario. Confirma el número de reporte a nuestro asegurado y proporciona el número de club de asistencia para seguimiento: <b>8002000034</b>');
    setTimeout(() => {
      this.disableLocation();
      this.disableVehicle();
      this.disableOtherFields();
      this.estatusInvalido = true;
      this.puedeBuscarMapa = false;
    }, 1000);
  }
  handleDisableBotonGuardar(): boolean{
    if(this.handlePAVial())return true;

    if(this.resultadoCuestionario.length === 0) return true;

    return false;
  }

  getReport(element: string) {
    this.isLoading = true;
    this.barraProgresoDatosGenerales = true;
    this.resetTimer();
    this.tiempo = 0;
    this.cuestionarioAgrupado = [];
    this.infoPoliza = undefined;
    localStorage.removeItem('preguntas');
    let param: string;

    if(element == 'reporteSAC') {
      param = this.ejercicio + this.reporteSAC;
      this.reporteSISE = '';
    }
    else{
      param = this.ramo.split(' ')[0] + this.ejercicio + this.reporteSISE;
      this.reporteSAC = '';
    }
    this.reporteIn = param;
    let estatusReporte = '';
    this.getStatusReport(param).subscribe(status => {
      console.log('Estatus del reporte observable:', status);
      estatusReporte = status;
    });
    this.reportService.getReport(param).subscribe((response: ReportResponse) => {
      console.log(response);
      if(response.msg == 'OK'){
        // if(estatusReporte == 'ARRIBO' || estatusReporte == 'ASIGNADO'){
        //   this.disableLocation();
        //   this.openModalClubAsistencia('El reporte se encuentra en estatus <b>' + estatusReporte + '</b>, solo se puede consultar.');
        //   this.estatusInvalido = true;
        //   this.puedeBuscarMapa = false;
        // }else{
          this.enableLocation();
          this.estatusInvalido = false;
          this.puedeBuscarMapa = true;
        // }
        setTimeout(() => {
          this.isLoading = false;
        }, 5000);
        this.cleanHistorial = false;
        this.telefono2Elemento.nativeElement.focus();
        this.barraProgresoDatosGenerales = false;
        this.infoReporte = response;
        this.reporteID = this.infoReporte.body.repIdent;
        this.URLGrabacion = this.infoReporte.body.wsGrabacion;
        this.consultadoEn = this.infoReporte.body.consultadoEn;
        this.paquete = this.infoReporte.body.paquete;
        this.estatusUno = '';
        this.estatusDos = this.infoReporte.body.estatus ? this.infoReporte.body.estatus : 'SIN POLIZA';
        this.PAVial = this.infoReporte.body.proveedorAv;
        if(this.PAVial === '50 CLUB DE ASISTENCIA'){
          this.handleReportClubAsistencia();
        }
        this.avPlus = (this.infoReporte.body.avPlus == '1' || this.infoReporte.body.avPlus == 'S') ? '*** AV PLUS ***' : '';
        this.remolque = this.infoReporte.body.rem ? this.infoReporte.body.rem : '0';
        this.condicionesGenerales = this.infoReporte.body.condicionesGenerales;
        this.reporteSAC = this.infoReporte.body.reporteSac ? this.infoReporte.body.reporteSac.slice(2) : '';
        this.reporteSISE = this.infoReporte.body.reporteSise ? this.infoReporte.body.reporteSise.slice(4) : '';
        this.reporteSISEAux = this.infoReporte.body.reporteSise ? this.infoReporte.body.reporteSise : '';
        this.reporteSACAux = this.infoReporte.body.reporteSac ? this.infoReporte.body.reporteSac : '';
        this.siniestro = this.infoReporte.body.siniestro ? this.infoReporte.body.siniestro.slice(4) : '';
        this.comoOcurrio2 = (this.infoReporte.body.comoOcurrio2 ? this.infoReporte.body.comoOcurrio2 : 'ASISTENCIA VIAL') + ' - ' + (this.infoReporte.body.tipoBeneficio == '001' ? 'GRUA' : 'CERRAJERO');
        if(this.infoReporte.body.telefono && this.infoReporte.body.telefono.length !== 10){
          const confirmRef = this.dialog.open(ConfirmComponent, {
            data: {
              titulo: 'Información',
              descripcion: '<b>Formato de teléfono invalido</b>, favor de ingresar un teléfono valido de 10 digitos',
              tipo: 'info',
              botones: ['Entendido']
            },
            panelClass: 'caution',
            disableClose: true
            });
            confirmRef.afterClosed().subscribe(result => {
              if(result) {
                this.telefono = this.infoReporte.body.telefono;
                this.telefonoElemento.nativeElement.focus();
              }
            });
        }
        this.telefono = this.infoReporte.body.telefono;
        this.telefono2 = this.infoReporte.body.telefono2;
        this.telefono3 = this.infoReporte.body.telefono3;
        this.fechaReporte = moment(this.infoReporte.body.fechaReporte, 'DD/MM/YYYY').format('YYYY-MM-DD');
        this.horaReporte = this.infoReporte.body.horaReporte;
        this.fechaOcurrido = moment(this.infoReporte.body.fechaOcurrido, 'DD/MM/YYYY').format('YYYY-MM-DD');
        this.horaOcurrido = moment(this.infoReporte.body.horaOcurrido, 'HH:mm:ss').format('HH:mm');
        this.estatusCorto = this.infoReporte.body.estatusCorto ? this.infoReporte.body.estatusCorto : '';
        this.poliza = this.infoReporte.body.poliza;
        this.inciso = this.infoReporte.body.inciso;
        this.endoso = this.infoReporte.body.endoso != null ? this.infoReporte.body.endoso.trim() : '';
        this.nombreReporta = this.infoReporte.body.nombreReporta;
        this.nombreConductor = this.infoReporte.body.nombreCond;
        this.apellidoPaternoConductor = this.infoReporte.body.apCond;
        this.apellidoMaternoConductor = this.infoReporte.body.amCond;
        this.nombreAsegurado = this.infoReporte.body.nombreAsegurado;
        if(this.infoReporte.body.tonelaje){
          this.reportService.getTonnage(this.infoReporte.body.tonelaje).subscribe((response: TonnageResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              this.tonelajeD = response.body.descripcion.charAt(0);
              this.tonelaje = response.body.tonelaje;
              this.tonelajeDTemp = response.body.descripcion.charAt(0);
              this.tipoVehiculo = response.body.descripcion.charAt(0) + '|' + response.body.clave
            }
          },
          (error) => {
            console.error(error);
          });
        }
        else{
          this.tonelajeD = 'L';
          this.tonelaje = '1 TONELADA';
          this.tonelajeDTemp = 'L';
        }
        if(this.infoReporte.body.siniestro){
          this.hasSiniestro = true;
        }
        let vehiculo = this.infoReporte.body.vehiculos.find((v: any) => v.extencionrc == null);
        if(vehiculo) {
          this.marca = vehiculo.marca;
          this.modelo = vehiculo.modelo;
          this.serie = vehiculo.serie;
          this.placas = vehiculo.placas ? vehiculo.placas : 'SP';
          this.color = vehiculo.color;
        }
        let vehiculoExt = this.infoReporte.body.vehiculos.find((v: any) => v.extencionrc == 'SI');
        if(vehiculoExt && vehiculoExt.marca != null) {
          this.extensionRCDatos = vehiculoExt;
          this.enableExtensionRC();
          this.extensionRC = true;
        }
        else{
          if(this.infoReporte.body.coberturas.find((c: any) => c.coberturaclave === '13') != undefined) {
            this.enableExtensionRC();
            this.extensionRCDatos = {};
            this.extensionRCElemento.checked = false;
            this.extensionRC = false;
          }
          else{
            this.extensionRCDatos = {};
            this.disableExtensionRC();
            this.extensionRC = false;
          }
        }
        this.ubicacion = this.infoReporte.body.origen.idTramo;
        let co = this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
        let eco = this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
        let ro = this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
        if(this.infoReporte.body.origen.idTramo == '01'){
          if(co) {
            co.textContent = '29. Calle';
          }
          if(eco) {
            eco.textContent = '30. Entre';
          }
          if(ro) {
            ro.textContent = '31. Referencias';
          }
        }
        else{
          if(co) {
            co.textContent = '29. Carretera';
          }
          if(eco) {
            eco.textContent = '30. Kilómetro';
          }
          if(ro) {
            ro.textContent = '31. Dirección';
          }
        }
        this.estadoOrigen = this.infoReporte.body.origen.edoPob ? this.infoReporte.body.origen.edoPob.slice(0, 2) + ' ' + this.infoReporte.body.origen.estado : '',
        this.municipioOrigen = this.infoReporte.body.origen.edoPob + ' ' + this.infoReporte.body.origen.municipio,
        this.coloniaOrigen = this.infoReporte.body.origen.colonia,
        this.codigoPostalOrigen = this.infoReporte.body.origen.cp;
        this.calleOrigen = this.infoReporte.body.origen.calleCarretera;
        this.entreCallesOrigen = this.infoReporte.body.origen.entreCalles;
        this.referenciasOrigen = this.infoReporte.body.origen.referencia;
        this.coordenadasOrigen = this.infoReporte.body.origen.latitud + ',' + this.infoReporte.body.origen.longitud;
        this.oficina = this.infoReporte.body.oficina;
        this.usuarioCabina = this.infoReporte.body.usuCab;
        this.gerenciaEmision = this.infoReporte.body.gerenciaEmision;
        this.agente = this.infoReporte.body.idAgente;
        this.estadoDestino = this.infoReporte.body.destino.edoPob ? this.infoReporte.body.destino.edoPob.slice(0, 2) + ' ' + this.infoReporte.body.destino.estado : '';
        this.municipioDestino = this.infoReporte.body.destino.edoPob + ' ' + this.infoReporte.body.destino.municipio;
        this.coloniaDestino = this.infoReporte.body.destino.colonia;
        this.codigoPostalDestino = this.infoReporte.body.destino.cp;
        this.calleDestino = this.infoReporte.body.destino.calleCarretera;
        this.entreCallesDestino = this.infoReporte.body.destino.entreCalles;
        this.referenciasDestino = this.infoReporte.body.destino.referencia;
        this.coordenadasDestino = this.infoReporte.body.destino.latitud +  ',' + this.infoReporte.body.destino.longitud;
        this.consultoCoordenadasDestino = true;
        this.infoReporte.body.fechaReporte = this.infoReporte.body.fechaReporte + ' ' + this.infoReporte.body.horaReporte;
        this.tiempo = this.calculateSecondsBetweenDates(this.infoReporte.body.fechaCaptura ? this.infoReporte.body.fechaCaptura : this.infoReporte.body.fechaReporte, this.infoReporte.body.fechaReporte);

        this.reportService.getQuestionsByReport(this.infoReporte.body.repIdent).subscribe((response: QuestionResponse) => {
          console.log(response);
          if(response.msg == 'OK'){
            this.resultadoCuestionario = response.body;
            // Se mapea extrayendo el valor de OTRO
            for (let i = 0; i < this.resultadoCuestionario.length; i++) {
              if(this.resultadoCuestionario[i].descripcion && this.resultadoCuestionario[i].tipoPregunta == 'M') {
                let valorOtro = '';
                if(this.resultadoCuestionario[i].descripcion.includes('OTRO:')) {
                  valorOtro = this.resultadoCuestionario[i].descripcion.split('OTRO:')[1].split('|')[0];
                }
                this.resultadoCuestionario[i].descripcion = valorOtro;
              }
            }
          }
          else{
            console.log(response);
            this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
            });
          }
        },
        (error) => {
          console.error(error);
          this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
        });

        for (let i = 0; i < this.infoReporte.body.cuestionario.length; i += this.preguntasAgrupar) {
          this.cuestionarioAgrupado.push(this.infoReporte.body.cuestionario.slice(i, i + this.preguntasAgrupar));
        }

        this.barraProgresoDatosGenerales = false;
        this.consultoReporte = true;
        if(this.tonelajeD === 'M'){
          this.puedeEditarCuestionario = false;
          this.puedeContestarCuestionario = false;

        }else{
          this.puedeContestarCuestionario = true;
          this.puedeEditarCuestionario = true;
        }
        // this.disableLocation();
        // this.enableLocation();
        // this.puedeBuscarMapa = false;
        // this.puedeBuscarMapa = true;
        // this.disableOtherFields();
        this.enableOtherFields();
        if(this.infoReporte.body.poliza) {
          this.disableVehicle();
        }
        if(this.reporteSAC && this.reporteSISE === ''){

          this.nubeFlag = true;
        }
      }
      else if(response.body == null) {
        this.snackBar.open('No se ha encontrado información de este número de reporte', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
        this.barraProgresoDatosGenerales = false;
      }
      else{
        this.snackBar.open(response.msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
        });
        this.barraProgresoDatosGenerales = false;
      }
    },
    (error) => {
      this.isLoading = false;
      console.error(error);
      this.snackBar.open('No se ha encontrado información de este número de reporte', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
      });
      this.barraProgresoDatosGenerales = false;
    });

    this.getDatosByReporte(param)
  }

  getDatosByReporte(reporte: string) {
      this.consultaService.getDatosByReporte(reporte).subscribe({
        next: (data) => {
          this.dataConsulta = data.body;
          console.log('getDatosByReporte',data);

          if (this.dataConsulta.length > 0) {
            this.isCobranza = this.dataConsulta[0].origenCobranza !== null && this.dataConsulta[0].origenCobranza === 'TLL'
            const consulta = this.dataConsulta[0];
            this.consultaData = consulta;
            const requestPoliza = {
              poliza: consulta.poliza,
              inciso: consulta.inciso,
              fecha: moment(consulta.fechaOcurrido).format('DD/MM/YYYY'),
              ramo: '04',
              reporte: consulta.reporteSise || consulta.reporteSac
            };
            this.cobranza = {
              requestPoliza,
              consulta
            }
            this.snackBar.open('Consulta exitosa', 'Cerrar', {
              duration: 4000,
              panelClass: ['success-snackbar', 'custom-snackbar'],
              verticalPosition: 'top',
              horizontalPosition: 'end'
            });
          } else {
            this.snackBar.open('No se encontraron datos de gestión cobranza para este reporte', 'Cerrar', {
              duration: 4000,
              panelClass: ['info-snackbar', 'custom-snackbar'],
              verticalPosition: 'top',
              horizontalPosition: 'end'
            });
          }
        },
        error: (error) => {
          this.snackBar.open('No se pudo realizar la consulta', 'Cerrar', {
                duration: 4000,
                panelClass: ['error-snackbar', 'custom-snackbar'],
                verticalPosition: 'top',
                horizontalPosition: 'end'
              });
          console.error('Error fetching data:', error);
        },
      });
    }
  goToRecording(){
    if (this.URLGrabacion && this.URLGrabacion.startsWith('http')) {
      window.open(this.URLGrabacion, '_blank');
    }
  }

  saveReport() {
    if(this.verifyAllRequiredFields()){
      this.puedeGuardarReporte = true;
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Información',
          descripcion: '¿Desea guardar el reporte?',
          tipo: 'confirm',
          botones: ['Sí', 'No']
        },
        disableClose: true
      });

      confirmRef.afterClosed().subscribe(result => {
        console.log(result);
        if(result) {
          console.log('Duración: ' + (this.tiempo * 1000) + ' milisegundos');
          console.log('Tonelaje:', this.tipoVehiculo,'-',this.tipoVehiculo.split('|')[1])
          this.resetTimer();
          this.barraProgresoDatosGenerales = true;
          const request: ReportCreateRequest = {
            poliza: (this.poliza) ? this.poliza : 'SIN POLIZA',
            inciso: this.inciso,
            telefono: this.telefono.slice(0, 10),
            telefono2: this.telefono2.slice(0, 10),
            telefono3: this.telefono3,
            tipoBeneficio: this.comoOcurrio2.split(' - ')[1],
            nombreCond: this.nombreConductor.toUpperCase(),
            apCond: this.apellidoPaternoConductor.toUpperCase(),
            amCond: this.apellidoMaternoConductor.toUpperCase(),
            // usuCab: 'QASI_' + this.auth.userData().sub.toUpperCase(),
            usuCab: this.auth.userData().sub.toUpperCase(),
            idTramo: this.ubicacion,
            callId: this.idLlamada,
            comoOcurrio2: this.comoOcurrio2.split(' - ')[0],
            geotel: this.encontroWA ? 'WA' : '',
            origen: {
              km: '',
              referencia: this.referenciasOrigen ? (this.referenciasOrigen.replace(/,/g, ' ')).toUpperCase() : '.',
              calleCarretera: this.calleOrigen.toUpperCase(),
              entreCalles: this.entreCallesOrigen.toUpperCase(),
              colonia: this.coloniaOrigen.replace(/^\d+\s+/, ''),
              edoPob: this.municipioOrigen.split(' ')[0],
              estado: this.estadoOrigen.replace(/^\d+\s+/, ''),
              idMunicipio: this.municipioOrigen.split(' ')[0],
              municipio: this.municipioOrigen.replace(/^\d+\s+/, ''),
              latitud: this.coordenadasOrigen.split(',')[0],
              longitud: this.coordenadasOrigen.split(',')[1],
              cp: this.codigoPostalOrigen
            },
            destino: {
              km: '',
              referencia: this.referenciasDestino ? (this.referenciasDestino.replace(/,/g, ' ')).toUpperCase() : '.',
              calleCarretera: this.calleDestino.toUpperCase(),
              entreCalles: this.entreCallesDestino.toUpperCase(),
              colonia: this.coloniaDestino.replace(/^\d+\s+/, ''),
              edoPob: this.municipioDestino.split(' ')[0],
              estado: this.estadoDestino.replace(/^\d+\s+/, ''),
              idMunicipio: this.municipioDestino.split(' ')[0],
              municipio: this.municipioDestino.replace(/^\d+\s+/, ''),
              latitud: this.coordenadasDestino.split(',')[0],
              longitud: this.coordenadasDestino.split(',')[1],
              cp: this.codigoPostalDestino
            },
            fechaOcurrido: '', // moment(this.fechaOcurrido).format('DD/MM/YYYY') + ' ' + this.horaOcurrido
            marca: (this.poliza) ? '' : this.marca.toUpperCase(),
            tipo: (this.poliza) ? '' : this.marca.toUpperCase(),
            modelo: (this.poliza) ? '' : this.modelo,
            color: this.color.replace(/^\d+\s+/, ''),
            serie: (this.poliza) ? '' : this.serie.toUpperCase(),
            // placas: (this.poliza) ? '' : this.placas.toUpperCase(),
            placas: (this.placas) ? this.placas.toUpperCase() : 'SP',
            quienReporta: this.nombreReporta.toUpperCase(),
            nombreAsegurado: this.nombreAsegurado.toUpperCase(),
            endoso: (this.poliza) ? this.endoso : '',
            condicionesGenerales: (this.infoPoliza) ? this.infoPoliza.body.poliza.condicionesGenerales : '',
            cuestionario: this.resultadoCuestionario,
            coberturas: (this.infoPoliza) ? this.infoPoliza.body.coberturasList : [],
            extensionRC: (this.infoPoliza) ? this.extensionRCDatos : {},
            fechaCaptura: this.fechaCaptura,
            tonelaje: (this.poliza) ? '' : this.tipoVehiculo.split('|')[1],
            dataDic: {
              idDatAdic:this.tatuajeResultForm?.idDatAdic ? this.tatuajeResultForm.idDatAdic : '',
              numEconomico: this.tatuajeResultForm?.numeroEconomico ? this.tatuajeResultForm.numeroEconomico : '',
              numEmpleado: this.tatuajeResultForm?.numeroEmpleado ? this.tatuajeResultForm.numeroEmpleado : '',
              organismo:this.tatuajeResultForm?.organismo ? this.tatuajeResultForm.organismo : '',
              marca:(this.poliza) ? '' : this.marca.toUpperCase(),
              modelo:(this.poliza) ? '' : this.modelo,
              serie:(this.poliza) ? '' : this.serie.toUpperCase(),
              placas:(this.placas) ? this.placas.toUpperCase() : 'SP',
              tipoUnidad:this.tatuajeResultForm?.tipoUnidad ? this.tatuajeResultForm?.tipoUnidad : '',
              claseVehiculo:this.tatuajeResultForm?.claseVehiculo ? this.tatuajeResultForm?.claseVehiculo : '',
              numOrganismo:this.tatuajeResultForm?.numeroOrganismo ? this.tatuajeResultForm?.numeroOrganismo : '',
              ficha: this.tatuajeResultForm?.ficha ? this.tatuajeResultForm?.ficha : '',
              ticketId: this.tatuajeResultForm?.ticketId ? this.tatuajeResultForm?.ticketId : '',
            },
            cita: this.citaData.fechaCita &&  this.citaData.horaCita ? 'SI' : 'NO',
            citaDatos: {
              fechaCita: this.citaData.fechaCita,
              horaCita: this.citaData.horaCita,

              coordenadasOrigen: this.citaData.coordenadasOrigen,
              estadoOrigen: this.citaData.estadoOrigen,
              municipioOrigen: this.citaData.municipioOrigen,
              referencias: this.citaData.referenciasOrigen,

              coordenadasDestino: this.citaData.coordenadasDestino,
              estadoDestino: this.citaData.estadoDestino,
              municipioDestino: this.citaData.municipioDestino,

              atendida: this.citaData.atendida,
              reembolso: this.citaData.reembolso
            }
          };

          this.reportService.postReport(request).subscribe((response: ReportCreateResponse) => {
            this.puedeGuardarReporte = true;
            console.log(response);
            if(response?.mensaje == 'OK' || response?.msg == 'OK'){
              if(response?.body.respuesta === null) {
                this.puedeGuardarReporte = false;
                this.snackBar.open('Hubo un error', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }
              else{
                const confirmRef = this.dialog.open(ConfirmComponent, {
                  data: {
                    titulo: 'Información',
                    descripcion: '<p>Reporte Generado con número <b>' + response.body.respuesta.reporte + '</b></p>' +
                    '**En breve un ejecutivo de Asistencia Vial se comunicará con usted para indicarle el proveedor asignado. Le pedimos esté atento(a) a su teléfono**',
                    tipo: 'information',
                    botones: ['Aceptar', '']
                  },
                  disableClose: true
                });

                confirmRef.afterClosed().subscribe(result => {
                  console.log(result);
                  this.cleanData();
                  this.puedeGuardarReporte = true;
                  // let reporte: string = response.body.respuesta.reporte;
                  // const regex = new RegExp(`^${this.ramo.split(' ')[0]}${this.ejercicio}\\d{7}$`);

                  // const isValid = regex.test(reporte);
                  // if(isValid){
                  //   this.reporteSISE = reporte.slice(4);
                  //   this.reporteSISEElemento.nativeElement.focus();
                  // }
                  // else{
                  //   this.reporteSAC = reporte.slice(2);
                  //   this.reporteSACElemento.nativeElement.focus();
                  // }
                });
              }
            }
            else{
              this.puedeGuardarReporte = false;
              this.snackBar.open('Hubo un error: ' + (response?.mensaje || response?.msg), 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoDatosGenerales = false;
          },
          (error) => {
            this.puedeGuardarReporte = false;
            console.error(error);
            this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
              horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
            });
            this.barraProgresoDatosGenerales = false;
          });
        }else{
          this.puedeGuardarReporte = false;
        }
      });
    }
  }

  handleUpdate() {
    console.log('Reporte sise:', this.reporteSISEAux);
    console.log('Reporte sac:', this.reporteSACAux);
    const reporte = this.reporteSISEAux.length > 0 ? this.reporteSISEAux : this.reporteSACAux.trim();
    this.getStatusReport(reporte).subscribe(estatus => {
      console.log('Estatus obtenido del observable:', estatus);
    if (estatus === 'PENDIENTE' || estatus === 'CUESTIONARIO' || estatus === 'SIN POLIZA') {
      this.updateReport();
    } else {
      if (this.PAVial === '50 CLUB DE ASISTENCIA') {
        const confirmRefClub = this.dialog.open(ConfirmComponent, {
          data: {
            titulo: 'Información',
            descripcion: `El reporte pertenece al Club de Asistencia.`,
            tipo: 'info',
            botones: ['Aceptar']
          },
          disableClose: true
        });
        confirmRefClub.afterClosed().subscribe(result => {
          this.updateReport();
        })
      } else if(estatus === 'ARRIBO' || estatus === 'ASIGNADO') {
        const confirmRef = this.dialog.open(ConfirmComponent, {
          data: {
            titulo: 'Información',
            descripcion: `El estatus actual del reporte es <b>${estatus === null ? 'una condición especial' : estatus}</b>, por lo que solo actualizara datos generales.`,
            tipo: 'info',
            botones: ['Entendido']
          },
          disableClose: true
        });
        confirmRef.afterClosed().subscribe(result => {
          this.updateReport();
        })
      }
    }
    });
  }

  getStatusReport(report:string): Observable<string> {
    let estatus = '';
    return this.reportService.getStatusReport(report).pipe(
      map((response:StatusReportResponse) => {
        estatus = response.body[0].estatusServicio;
        return estatus;
      }),
      catchError((error) => {
        console.error('Error al obtener el estatus del reporte:', error);
        estatus = '';
        return of(estatus);
      })
    );
  }
  updateReport() {
    if(this.verifyAllRequiredFields()){
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Información',
          descripcion: '¿Desea actualizar el reporte?',
          tipo: 'confirm',
          botones: ['Sí', 'No']
        },
        disableClose: true
      });

      confirmRef.afterClosed().subscribe(result => {
        console.log(result);
        if(result) {
          console.log('Duración: ' + (this.tiempo * 1000) + ' milisegundos');
          this.resetTimer();
          this.barraProgresoDatosGenerales = true;
          const request: ReportCreateRequest = {
            poliza: (this.poliza) ? this.poliza : 'SIN POLIZA',
            inciso: (this.inciso) ? this.inciso : '',
            telefono: this.telefono.slice(0, 10),
            telefono2: this.telefono2 ? this.telefono2.slice(0, 10) : '',
            telefono3: this.telefono3 ? this.telefono3 : '',
            tipoBeneficio: this.comoOcurrio2.split(' - ')[1],
            nombreCond: this.nombreConductor.toUpperCase(),
            apCond: this.apellidoPaternoConductor.toUpperCase(),
            amCond: this.apellidoMaternoConductor.toUpperCase(),
            // usuCab: 'QASI_' + this.auth.userData().sub.toUpperCase(),
            usuCab: this.auth.userData().sub.toUpperCase(),
            idTramo: this.ubicacion,
            callId: this.idLlamada,
            comoOcurrio2: this.comoOcurrio2.split(' - ')[0],
            geotel: this.encontroWA ? 'WA' : '',
            origen: {
              km: '',
              referencia: this.referenciasOrigen ? this.referenciasOrigen.toUpperCase() : '.',
              calleCarretera: this.calleOrigen.toUpperCase(),
              entreCalles: this.entreCallesOrigen ? this.entreCallesOrigen.toUpperCase() : '',
              colonia: this.coloniaOrigen.replace(/^\d+\s+/, ''),
              edoPob: this.municipioOrigen.split(' ')[0],
              estado: this.estadoOrigen.replace(/^\d+\s+/, ''),
              idMunicipio: this.municipioOrigen.split(' ')[0],
              municipio: this.municipioOrigen.replace(/^\d+\s+/, ''),
              latitud: this.coordenadasOrigen.split(',')[0],
              longitud: this.coordenadasOrigen.split(',')[1],
              cp: this.codigoPostalOrigen
            },
            destino: {
              km: '',
              referencia: this.referenciasDestino ? this.referenciasDestino.toUpperCase() : '.',
              calleCarretera: this.calleDestino.toUpperCase(),
              entreCalles: this.entreCallesDestino ? this.entreCallesDestino.toUpperCase() : '',
              colonia: this.coloniaDestino.replace(/^\d+\s+/, ''),
              edoPob: this.municipioDestino.split(' ')[0],
              estado: this.estadoDestino.replace(/^\d+\s+/, ''),
              idMunicipio: this.municipioDestino.split(' ')[0],
              municipio: this.municipioDestino.replace(/^\d+\s+/, ''),
              latitud: this.coordenadasDestino.split(',')[0],
              longitud: this.coordenadasDestino.split(',')[1],
              cp: this.codigoPostalDestino
            },
            tonelaje:this.tipoVehiculo.split('|')[1],
            fechaOcurrido: '', // moment(this.fechaOcurrido).format('DD/MM/YYYY') + ' ' + this.horaOcurrido
            marca: (this.poliza) ? '' : this.marca.toUpperCase(),
            tipo: (this.poliza) ? '' : this.marca.toUpperCase(),
            modelo: (this.poliza) ? '' : this.modelo,
            color: this.color.replace(/^\d+\s+/, ''),
            serie: (this.poliza) ? this.serie.toUpperCase() : this.serie ? this.serie.toUpperCase() : '',
            // placas: (this.poliza) ? '' : this.placas.toUpperCase(),
            placas: (this.placas) ? this.placas.toUpperCase() : 'SP',
            quienReporta: this.nombreReporta.toUpperCase(),
            nombreAsegurado: this.nombreAsegurado.toUpperCase(),
            endoso: (this.poliza) ? this.endoso : '',
            condicionesGenerales: this.infoReporte.body.condicionesGenerales,
            cuestionario: this.resultadoCuestionario,
            coberturas: this.infoReporte && this.infoReporte.body.coberturas.length > 0 ? this.infoReporte.body.coberturas : this.infoPoliza && this.infoPoliza.body.coberturasList.length > 0 ? this.infoPoliza.body.coberturasList : [],
            extensionRC: this.extensionRCDatos,
            fechaCaptura: this.infoReporte.body.fechaCaptura ? this.infoReporte.body.fechaCaptura : '',
            cita: this.citaData.fechaCita &&  this.citaData.horaCita ? 'SI' : 'NO',
            citaDatos: {
              fechaCita: this.citaData.fechaCita,
              horaCita: this.citaData.horaCita,

              coordenadasOrigen: this.citaData.coordenadasOrigen,
              estadoOrigen: this.citaData.estadoOrigen,
              municipioOrigen: this.citaData.municipioOrigen,
              referencias: this.citaData.referenciasOrigen,

              coordenadasDestino: this.citaData.coordenadasDestino,
              estadoDestino: this.citaData.estadoDestino,
              municipioDestino: this.citaData.municipioDestino,

              atendida: this.citaData.atendida,
              reembolso: this.citaData.reembolso
            }
          };

          this.reportService.updateReport(this.reporteIn, request).subscribe((response: ReportCreateResponse) => {
            console.log(response);
            if(response?.msg == 'OK'){
              const confirmRef = this.dialog.open(ConfirmComponent, {
                data: {
                  titulo: 'Información',
                  descripcion: '<p>Reporte con número <b>' + (response.body.reportesise || response.body.reportesac)  + '</b> actualizado</p>',
                  tipo: 'information',
                  botones: ['Aceptar', '']
                },
                disableClose: true
              });

              confirmRef.afterClosed().subscribe(result => {
                console.log(result);
                this.cleanData();
                // let reporte: string = response.body.reportesise || response.body.reportesac;
                // const regex = new RegExp(`^${this.ramo.split(' ')[0]}${this.ejercicio}\\d{7}$`);

                // const isValid = regex.test(reporte);
                // if(isValid){
                //   this.reporteSISE = reporte.toString().slice(4);
                //   this.reporteSISEElemento.nativeElement.focus();
                // }
                // else{
                //   this.reporteSAC = reporte.toString().slice(2);
                //   this.reporteSACElemento.nativeElement.focus();
                // }
              });
            }
            else{
              this.snackBar.open('Hubo un error: ' + (response?.mensaje || response?.msg), 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
              });
            }
            this.barraProgresoDatosGenerales = false;
          },
          (error) => {
            console.error(error);
            this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
              horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
            });
            this.barraProgresoDatosGenerales = false;
          });
        }
      });
    }
  }

  selectOriginState() {
    console.log('Estado origen seleccionado');
    this.estadoOrigenEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectDestinationState() {
    console.log('Estado destino seleccionado');
    this.estadoDestinoEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectOriginMunicipality() {
    console.log('Municipio origen seleccionado');
    this.municipioOrigenEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectDestinationMunicipality() {
    console.log('Municipio destino seleccionado');
    this.municipioDestinoEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectOriginColony() {
    console.log('Colonia origen seleccionado');
    this.coloniaOrigenEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectDestinationColony() {
    console.log('Colonia destino seleccionado');
    this.coloniaDestinoEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectDateOcurred(event: any) {
    console.log('Fecha ocurrido');
    this.fechaCaptura = moment().format('DD/MM/YY HH:mm:ss.SSSSSSSSS');
    setTimeout(() => {
      this.fechaOcurridoIElemento.nativeElement.focus();
    }, 200);
    this.resetTimer();
    this.startTimer();
  }



  characterLimit(event: any, max: number){
    let thisTarget = event.target;
    let thisElement = thisTarget.getAttribute('name');


    if (event.target.value.toString().length > max) {
      event.target.value = event.target.value.toString().slice(0, max);
      event.preventDefault();
      event.stopPropagation();
    }
    if(thisElement == 'estadoOrigen' && thisTarget.value == '') {
      this.municipioOrigen = '';
      this.coloniaOrigen = '';
      this.codigoPostalOrigen = '';
    }
    else if(thisElement == 'municipioOrigen' && thisTarget.value == '') {
      this.coloniaOrigen = '';
      this.codigoPostalOrigen = '';
    }
    else if(thisElement == 'coloniaOrigen' && thisTarget.value == '') {
      // this.codigoPostalOrigen = '';
    }
    if(thisElement == 'estadoDestino' && thisTarget.value == '') {
      this.municipioDestino = '';
      this.coloniaDestino = '';
      this.codigoPostalDestino = '';
    }
    else if(thisElement == 'municipioDestino' && thisTarget.value == '') {
      this.coloniaDestino = '';
      this.codigoPostalDestino = '';
    }
    else if(thisElement == 'coloniaDestino' && thisTarget.value == '') {
      // this.codigoPostalDestino = '';
    }
    else if(thisElement == 'poliza') {
      console.log('Cambia Póliza/certificado');
      this.usoEnterInciso = false;
      this.consultoPoliza = false;
      // this.tonelaje = '';
      // this.tonelajeD = '';
      this.tipoVehiculo = '';
      this.tipoVehiculoPrev = ''
      if(thisTarget.value == '') {
        this.usoEnterInciso = true;
        this.inciso = '';
        this.endoso = '';
        this.infoPoliza = undefined;
        this.estatusDos = '';
        if(this.infoReporte) {
          this.infoReporte.body.coberturas = [];
        }
        this.extensionRCDatos = {};
        this.disableExtensionRC();
        this.extensionRCElemento.checked = false;
        this.extensionRC = false;
        this.enableVehicle();
      }
    }
    else if(thisElement == 'coordenadasOrigen') {
      console.log('Cambia Coordenadas origen');
      this.consultoCoordenadasOrigen = false;
    }
    else if(thisElement == 'coordenadasDestino') {
      console.log('Cambia Coordenadas destino');
      this.consultoCoordenadasDestino = false;
    }
  }

  handleTipoCuestionario(){
    const idMunicipio = this.extraerNumero(this.municipioOrigen)
    const tipoCuestionario = (this.poliza) ? this.tonelajeD : this.tonelajeD ? this.tonelajeD : this.tipoVehiculo.split('|')[0];
    if(tipoCuestionario !== 'M'){
      if(tipoCuestionario === undefined || tipoCuestionario === '') {
        this.snackBar.open('Error al obtener el tonelaje para el tipo de cuestionario', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar']
        });
        return;
      }
      if(idMunicipio === undefined || idMunicipio === '' || idMunicipio === null) {
        this.snackBar.open('Error al obtener la clave del municipio para el tipo de cuestionario', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar', 'custom-snackbar']
        });
        return;
      }
      this.openCuestionario();
    }else{
      const confirmRefSurvey = this.dialog.open(ConfirmComponent, {
                data: {
                  titulo: 'NO APLICA CUESTIONARIO PARA TONELAJE MOTOCICLETA',
                  descripcion:
                    'El cuestionario no es aplicable para vehículos de tonelaje MOTOCICLETA.',
                  tipo: 'confirm',
                  botones: ['Aceptar', 'Cancelar'],
                },
                panelClass: 'caution',
                disableClose: true,
              });
              confirmRefSurvey.afterClosed().subscribe((result) => {
                this.resultadoCuestionario = [];
                this.puedeGuardarReporte = false;
                this.contestoCuestionario = true;
                this.puedeContestarCuestionario = false;
                this.puedeEditarCuestionario = true;
              });
    }
  }

  openCuestionario(){
    const idMunicipio = this.extraerNumero(this.municipioOrigen)
    const tipoCuestionario = (this.poliza) ? this.tonelajeD : this.tonelajeD ? this.tonelajeD : this.tipoVehiculo.split('|')[0];
    const cuestionarioRef = this.dialog.open(SurveyModalComponent,{
      autoFocus: false,
      data: {tipoCuestionario, idMunicipio},
      width: '50%',
      maxWidth: '100%',
      height: 'auto',
      disableClose: true,
    })

    cuestionarioRef.afterClosed().subscribe(result => {
      console.log('Array del cuestionario nuevo: ',result);
      if(result && result != -1 && result != 100) {
        this.puedeGuardarReporte = false;
        this.resultadoCuestionario = result;
        let resultTemp = JSON.parse(JSON.stringify(result));
        setTimeout(() => {
          this.contestoCuestionario = true;
          this.puedeContestarCuestionario = true;
          this.puedeEditarCuestionario = false;
          if(this.actualizarReporteElemento) {
            this.actualizarReporteElemento._elementRef.nativeElement.focus();
          }
          else{
            this.guardarReporteElemento._elementRef.nativeElement.focus();
          }

          this.cuestionarioAgrupado = [];

          for (let i = 0; i < resultTemp.length; i++) {
            if(resultTemp[i].respuestas.length > 0) {
              let incluyeOtro: any = resultTemp[i].respuestas.some((resp: any) => resp.descripcion.includes('OTRO'));
              let respuestas = resultTemp[i].respuestas.map((item: any) => item.descripcion).filter((desc: any) => !desc.includes("OTRO"));

              if(incluyeOtro) {
                respuestas.push("OTRO: " + resultTemp[i].descripcion);
              }
              respuestas = respuestas.join("|");
              resultTemp[i].descripcion = respuestas;
            }
          }

          for (let i = 0; i < resultTemp.length; i += this.preguntasAgrupar) {
            this.cuestionarioAgrupado.push(resultTemp.slice(i, i + this.preguntasAgrupar));
          }
        });
      }else if(result === -1){
        this.contestarCuestionarioElemento._elementRef.nativeElement.focus();
      } else if(result === 100){
        this.enableLocation()
      }
    })
  }

  editCuestionario(){
    let respuestas: any = localStorage.getItem('preguntas');
    let respuestasParseadas = respuestas ? JSON.parse(respuestas) : null;
    const cuestionarioRef = this.dialog.open(EditSurveyModalComponent,{
      autoFocus: false,
      width: '50%',
      maxWidth: '100%',
      height: 'auto',
      disableClose: true,
      data: this.resultadoCuestionario && this.resultadoCuestionario.length > 0 ? this.resultadoCuestionario : respuestasParseadas
    })

    cuestionarioRef.afterClosed().subscribe(result => {
      console.log('Array del cuestionario nuevo: ',result);
      if(result != -1) {
        this.puedeGuardarReporte = false;
        this.resultadoCuestionario = result;
        let resultTemp = JSON.parse(JSON.stringify(result));
        setTimeout(() => {
          this.contestoCuestionario = true;
          this.puedeContestarCuestionario = true;
          this.puedeEditarCuestionario = false;
          if(this.actualizarReporteElemento) {
            this.actualizarReporteElemento._elementRef.nativeElement.focus();
          }
          else{
            this.guardarReporteElemento._elementRef.nativeElement.focus();
          }

          this.cuestionarioAgrupado = [];

          for (let i = 0; i < resultTemp.length; i++) {
            if(resultTemp[i].respuestas.length > 0) {
              let incluyeOtro: any = resultTemp[i].respuestas.some((resp: any) => resp.descripcion.includes('OTRO'));
              let respuestas = resultTemp[i].respuestas.map((item: any) => item.descripcion).filter((desc: any) => !desc.includes("OTRO"));

              if(incluyeOtro) {
                respuestas.push("OTRO: " + resultTemp[i].descripcion);
              }
              respuestas = respuestas.join("|");
              resultTemp[i].descripcion = respuestas;
            }
          }

          for (let i = 0; i < resultTemp.length; i += this.preguntasAgrupar) {
            this.cuestionarioAgrupado.push(resultTemp.slice(i, i + this.preguntasAgrupar));
          }
        });
      }
    })
  }

  extraerNumero(cadena: string): string {
    const match = cadena.match(/^\d+/);
    return match ? match[0] : '';
  }



  sendMessageWA() {
    if(this.telefono == '' && this.telefono2 == '') {

      this.snackBar.open('El campo Teléfono 1 ó Teléfono 2 es requerido para enviar el mensaje de WhatsApp', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
      });
      this.telefonoElemento.nativeElement.focus();
      return;
    }else if(this.telefono.length !== 10){
      this.snackBar.open('El campo Teléfono 1 debe contener 10 dígitos para enviar el mensaje de WhatsApp', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
      });
      this.telefonoElemento.nativeElement.focus();
      return;
    }else if(this.telefono.length === 10 && this.telefono2.length !== 10 && this.telefono2.length > 0){
      this.snackBar.open('El campo Teléfono 2 debe contener 10 dígitos para enviar el mensaje de WhatsApp', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
      });
      this.telefono2Elemento.nativeElement.focus();
      return;
    }
    else{
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Ubicación',
          descripcion: '¿Está usted en el lugar del accidente?',
          tipo: 'confirm',
          botones: ['Sí', 'No']
        },
        disableClose: true
      });

      confirmRef.afterClosed().subscribe(result => {
        console.log('Modal Whats Si/No',result);
        if(result) {
          if(!this.envioWA){

            this.barraProgresoCapturaReporte = true;
            let request: CoordinatesWARequest = {
              telefono: this.telefono != '' && this.telefono2 == '' ? this.telefono : this.telefono2,
              nombre: this.nombreReporta
            };
            this.reportService.postNumberWA(request).subscribe((response: CoordinatesWAResponse) => {
              console.log(response);
              if(response.msg == 'OK'){
                if(response.body.outSalida.includes('OK')) {
                  const confirmRef = this.dialog.open(ConfirmComponent, {
                    data: {
                      titulo: 'Información',
                      descripcion: 'Sr/Sra. Le estoy enviando un mensaje de WhatsApp para que me pueda enviar su ubicación actual y estar más rápido con usted, me ayuda abriéndolo por favor',
                      tipo: 'information',
                      botones: ['Aceptar', '']
                    },
                    panelClass: 'wa',
                    disableClose: true
                  });

                  confirmRef.afterClosed().subscribe(result => {
                    console.log('Modal Whats',result);
                    this.envioWA = true;
                    this.waElemento._elementRef.nativeElement.classList.add('icon-wa-readonly');
                    setTimeout(() => {
                      this.waCTooltip.show();
                    }, 100);
                    this.telefono3Elemento.nativeElement.focus();
                  });
                }
                else{
                  this.snackBar.open('Hubo un error: ' + response.body.outSalida, 'Cerrar', {duration: 4000,
                    horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
                  });
                  this.telefono3Elemento.nativeElement.focus();
                }
              }
              else{
                console.log('No se pudo conectar con WhatsApp');
                this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
                });
              }
              this.barraProgresoCapturaReporte = false;
            },
            (error) => {
              console.error(error);
              this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
                horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
              });
              this.barraProgresoCapturaReporte = false;
            });
          }
          else{
            this.snackBar.open('El mensaje fue enviado al Asegurado', 'Cerrar', {duration: 4000,
              horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar', 'custom-snackbar']
            });
          }
        }
        else{
          this.telefono3Elemento.nativeElement.focus();
        }
      });
    }
  }

  getCoordinatesFromWA(tipoUbicacion: string) {
    this.barraProgresoUbicacionOrigen = true;
    this.consultoCoordenadasOrigen = true;
    this.reportService.getCoordinatesFromWA(this.telefono != '' && this.telefono2 == '' ? this.telefono : this.telefono2).subscribe(async (response: CoordinatesWAResponse) => {
      console.log(response);
      if(response.msg == 'OK'){
        if(response.body.outLatitude != null && response.body.outLongitude != null) {
          this.enableLocation();
          this.puedeBuscarMapa = true;
          await this.getAddressFromCoordinates(response.body.outLatitude, response.body.outLongitude, tipoUbicacion, 'wa');
          this.waCElemento._elementRef.nativeElement.classList.add('readonly');
          this.encontroWA = true;
          if(this.waCTooltip){
            this.waCTooltip.hide();
          }
        }
        else{
          this.snackBar.open(response.body.outSalida.split(', ')[1], 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
          this.barraProgresoUbicacionOrigen = false;
        }
      }
      else{
        this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
        this.barraProgresoUbicacionOrigen = false;
      }
    },
    (error) => {
      console.error(error);
      this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
      });
      this.barraProgresoUbicacionOrigen = false;
    });
  }

  openRc(event: any){
    console.log(event);
    if(Object.keys(this.extensionRCDatos).length > 0){
      event = true;
    }
    if(event){
      const rcRef = this.dialog.open(RcComponent, {
        data: this.extensionRCDatos,
        disableClose: true
      });

      rcRef.afterClosed().subscribe(result => {
        console.log(result);
        if(result != -1) {
          this.extensionRCDatos = Object.values(result).every(value => value == '') ? {} : result;
          if(Object.keys(this.extensionRCDatos).length > 0){
            this.extensionRCElemento.checked = true;
            this.extensionRC = true;
          }
          else{
            this.extensionRCElemento.checked = false;
            this.extensionRC = false;
          }
          this.nombreReportaElemento.nativeElement.focus();
        }
        else{
          if(Object.keys(this.extensionRCDatos).length > 0){
            this.extensionRCElemento.checked = true;
            this.extensionRC = true;
          }
          else{
            this.extensionRCElemento.checked = false;
            this.extensionRC = false;
          }
          this.nombreReportaElemento.nativeElement.focus();
        }
      });
    }
  }

  openVin(){
    // if(this.telefonoElemento.nativeElement.hasAttribute('required') && this.telefono == '') {

    //   let thisElementType: any = this.telefonoElemento.nativeElement;
    //   console.log(thisElementType);

    //   if(thisElementType.closest('input') || thisElementType.closest('mat-select') || thisElementType.closest('mat-datepicker')) {
    //     thisElementType = thisElementType.previousElementSibling.textContent;
    //   }
    //   else if(thisElementType.closest('mat-checkbox')) {
    //     thisElementType = thisElementType.textContent;
    //   }
    //   thisElementType = (thisElementType.indexOf(". ") == -1) ? thisElementType : thisElementType.replace(/^\d+\.\s/, '');

    //   this.snackBar.open('El campo ' + thisElementType + ' es requerido', 'Cerrar', {duration: 4000});
    //   this.telefonoElemento.nativeElement.focus();
    //   return;
    // }
    // else{
      const vinRef = this.dialog.open(VinComponent, {
        data: {
          data: ''
        },
        panelClass: 'vin',
        disableClose: true
      });

      vinRef.afterClosed().subscribe(result => {
        console.log(result);
        if(result != -1) {
          this.poliza = result.datos.poliza;
          this.inciso = result.datos.inciso;
          this.polizaElemento.nativeElement.focus();
        }
      });
    // }
  }

  openMap(tipoUbicacion: string){
    const mapRef = this.dialog.open(MapComponent, {
      data: tipoUbicacion,
      width: '50%',
      maxWidth: '100%',
      height: 'auto',
      disableClose: true
    });

    mapRef.afterClosed().subscribe(result => {
      console.log(result);
      if(result != -1) {
        this.encontroMapa = true;
        this.getAddressFromCoordinates(result.detallesLugar.geometry.location.lat(), result.detallesLugar.geometry.location.lng(), result.tipoUbicacion, 'mapa');
        if(result.tipoUbicacion == 'origen'){
          this.consultoCoordenadasOrigen = true;
        }
        else{
          this.consultoCoordenadasDestino = true;
        }
      }
    });
  }

  async getAddressFromCoordinates(lat: number, lng: number, tipoUbicacion: string, desde: string) {
    if(tipoUbicacion == 'origen'){
      this.barraProgresoUbicacionOrigen = true;
    }
    else{
      this.barraProgresoUbicacionDestino = true;
    }
    this.geocoder = new google.maps.Geocoder();
    const latLng = new google.maps.LatLng(lat, lng);
    let direccion: any = {};

    this.geocoder?.geocode({ location: latLng }, (results, status) => {
      if (status === google.maps.GeocoderStatus.OK && results) {
        console.log(results);

        interface Calle {
          [key: string]: number;
        }

        let colonia: string = '';
        let cp: string = '';
        let placeID: string = '';
        let estado: string = '';
        let municipio: string = '';
        let pais: string = '';
        let numeroCalle: string = '';
        let mCalle: Calle = {};

        for (const [index, result] of results.entries()) {
          let dir = this.parseResult(result, this.getTipoResult(result), index, mCalle, colonia, cp, placeID);
          if(Object.keys(dir).length > 0) {
            dir.latitud = lat;
            dir.longitud = lng;
            direccion = dir;

            if(dir.colonia != '' && dir.colonia != undefined) {
              colonia = this.limpiarAcentos(dir.colonia);
            }
            if(dir.cp != '' && dir.cp != undefined) {
              cp = dir.cp;
            }
            if(dir.placeID != '' && dir.placeID != undefined) {
              placeID = dir.placeID;
            }
            if(dir.estado != '' && dir.estado != undefined) {
              estado = dir.estado;
            }
            if(dir.municipio != '' && dir.municipio != undefined) {
              municipio = dir.municipio;
            }
            if(dir.pais != '' && dir.pais != undefined) {
              pais = dir.pais;
            }
            if(dir.numeroCalle != '' && dir.numeroCalle != undefined) {
              numeroCalle = dir.numeroCalle;
            }
          }
        }

        if(direccion.colonia == '' || direccion.colonia == undefined) {
          for (const result of results) {
            direccion.colonia = this.obtenerColonia(result, this.getTipoResult(result));
            if(direccion.colonia.trim() != '') {
              break;
            }
          }
        }

        if((direccion.estado == '' || direccion.estado == undefined) && (direccion.municipio == '' || direccion.municipio == undefined)) {
          if((estado != '' && estado != undefined) && (municipio != '' && municipio != undefined)) {
            direccion.estado = this.limpiarAcentos(estado);
            direccion.municipio = this.limpiarAcentos(municipio);
            direccion.pais = this.limpiarAcentos(pais);
          }
        }

        let calle:string = '';
        let entre: string = '';

        if(Object.keys(mCalle).length > 0) {
          const values = Object.values(mCalle);
          let max = Math.max(...values);
          if(Object.keys(mCalle).length > 0) {
            for (const [key, value] of Object.entries(mCalle)) {
              if (value === max) {
                calle = key.toUpperCase();
                delete mCalle[key];
                break;
              }
            }

            if(Object.keys(mCalle).length > 0) {
              max = Math.max(...values);
              for (const [key, value] of Object.entries(mCalle)) {
                if (value === max) {
                  entre = key.toUpperCase();
                }
              }
            }
          }
        }
        else{
          this.snackBar.open('Calle no detectada, puedes completar la calle manualmente o volver a centrar el punto de ubicacion en la calle seleccionada', 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
          });
        }

        if(calle.includes("CUOTA") || calle.includes("AUTOPISTA")) {
          direccion.esCuota = '3';
          direccion.carretera = calle;
          if(calle.includes(" KM ")) {
            direccion.kilometro = calle.substring(calle.indexOf(" KM ") + 4);
            direccion.carretera = calle.substring(0, calle.indexOf(" KM "));
          }
        }
        else if(calle.includes("CARRETERA")) {
          direccion.esCuota = '2';
          direccion.carretera = calle;
          if(calle.includes(" KM ")) {
            direccion.kilometro = calle.substring(calle.indexOf(" KM "));
            direccion.carretera = calle.substring(0, calle.indexOf(" KM "));
          }
        }
        else {
          direccion.esCuota = '1';
          direccion.calle = this.limpiarAcentos(calle.replace("CALLE ", "").replace("AVENIDA ", "AV. ").replace("BOULEVARD", "BLVD"))/* + ' ' + numeroCalle*/;
          direccion.entreCalle = this.limpiarAcentos(entre.replace("CALLE ", "").replace("AVENIDA ", "AV. ").replace("BOULEVARD", "BLVD"));
        }

        if((direccion.pais != '' && direccion.pais != undefined) && !(direccion.pais.includes("MEX") || direccion.pais.includes("MX"))) {
          direccion.pais = "ERROR: Pais seleccionado" + direccion.pais;
        }

        console.log('Datos de Google Maps',direccion);

        const request: EdoPobRequest ={
          estado: direccion.estado,
          municipio: direccion.municipio,
          colonia: direccion.colonia
        };

        this.reportService.getEdoPob(request).subscribe((response: EdoPobResponse) => {
          console.log(response);
          if(response.msg == 'OK'){
            if(tipoUbicacion == 'origen'){
              // this.estadoOrigen = '';
              // this.municipioOrigen = '';
              // this.coloniaOrigen = '';
              // this.codigoPostalOrigen = '';
              // this.calleOrigen = '';
              // this.entreCallesOrigen = '';
              // this.referenciasOrigen = '';
              // this.coordenadasOrigen = '';
            }
            else{
              // this.estadoDestino = '';
              // this.municipioDestino = '';
              // this.coloniaDestino = '';
              // this.codigoPostalDestino = '';
              // this.calleDestino = '';
              // this.entreCallesDestino = '';
              // this.referenciasDestino = '';
              // this.coordenadasDestino = '';
            }

            if(direccion.calle != null && direccion.calle != '') {
              if(tipoUbicacion == 'origen'){
                this.calleOrigen = direccion.calle;
                this.calleOrigenElemento.nativeElement.setAttribute('readonly', 'true');
                this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
              else{
                this.calleDestino = direccion.calle;
                this.calleDestinoElemento.nativeElement.setAttribute('readonly', 'true');
                this.calleDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.calleDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
            }

            if(direccion.entreCalle != null && direccion.entreCalle != '') {
              if(tipoUbicacion == 'origen'){
                this.entreCallesOrigen = direccion.entreCalle;
                this.entreCallesOrigenElemento.nativeElement.setAttribute('readonly', 'true');
                this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
              else{
                this.entreCallesDestino = direccion.entreCalle;
                this.entreCallesDestinoElemento.nativeElement.setAttribute('readonly', 'true');
                this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
            }

            if(direccion.cp != null && direccion.cp != '') {
              if(tipoUbicacion == 'origen'){
                this.codigoPostalOrigen = direccion.cp;
                this.codigoPostalOrigenElemento.nativeElement.setAttribute('readonly', 'true');
                this.codigoPostalOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.codigoPostalOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
              else{
                this.codigoPostalDestino = direccion.cp;
                this.codigoPostalDestinoElemento.nativeElement.setAttribute('readonly', 'true');
                this.codigoPostalDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.codigoPostalDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
            }

            if(response.body.edopod != null && response.body.edopod != '') {
              if(tipoUbicacion == 'origen'){
                this.estadoOrigen = response.body.edopod.slice(0, 2) + ' ' + response.body.estado;
                this.estadoOrigenElemento.nativeElement.setAttribute('readonly', 'true');
                this.estadoOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.estadoOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
              else{
                this.estadoDestino = response.body.edopod.slice(0, 2) + ' ' + response.body.estado;
                this.estadoDestinoElemento.nativeElement.setAttribute('readonly', 'true');
                this.estadoDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.estadoDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
            }

            if(response.body.edopod != null && response.body.edopod != '') {
              if(tipoUbicacion == 'origen'){
                this.municipioOrigen = response.body.edopod + ' ' + response.body.municipio;
                this.municipioOrigenElemento.nativeElement.setAttribute('readonly', 'true');
                this.municipioOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.municipioOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
              else{
                this.municipioDestino = response.body.edopod + ' ' + response.body.municipio;
                this.municipioDestinoElemento.nativeElement.setAttribute('readonly', 'true');
                this.municipioDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.municipioDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
            }

            if(response.body.colonia != null && response.body.colonia != '') {
              if(tipoUbicacion == 'origen'){
                this.coloniaOrigen = response.body.colonia + ' ' + direccion.colonia;
                this.coloniaOrigenElemento.nativeElement.setAttribute('readonly', 'true');
                this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
              else{
                this.coloniaDestino = response.body.colonia + ' ' + direccion.colonia;
                this.coloniaDestinoElemento.nativeElement.setAttribute('readonly', 'true');
                this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
                this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              }
            }

            if(tipoUbicacion == 'origen'){
              this.coordenadasOrigen = this.cutToNDigits(direccion.latitud, 10) + ',' + this.cutToNDigits(direccion.longitud, 10);
              // if(desde != 'coordenadas') {
              //   this.coordenadasOrigenElemento.nativeElement.setAttribute('readonly', 'true');
              //   this.coordenadasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
              //   this.coordenadasOrigenElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              // }
            }
            else{
              this.coordenadasDestino = this.cutToNDigits(direccion.latitud, 10) + ',' + this.cutToNDigits(direccion.longitud, 10);
              // if(desde != 'coordenadas') {
              //   this.coordenadasDestinoElemento.nativeElement.setAttribute('readonly', 'true');
              //   this.coordenadasDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
              //   this.coordenadasDestinoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
              // }
            }
            if(tipoUbicacion == 'origen'){
              if(this.coloniaOrigen == '' || this.coloniaOrigen == undefined) {
                this.coloniaOrigenElemento.nativeElement.removeAttribute('readonly');
                this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
                this.coloniaOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
                if(desde == 'mapa') {
                  this.coloniaOrigenElemento.nativeElement.focus();
                }
                else{
                  // this.telefono3Elemento.nativeElement.focus();
                  this.coloniaOrigenElemento.nativeElement.focus();
                }
              }
              else if(this.entreCallesOrigen == '') {
                this.entreCallesOrigenElemento.nativeElement.removeAttribute('readonly');
                this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
                this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
                if(desde == 'mapa') {
                  this.entreCallesOrigenElemento.nativeElement.focus();
                }
                else{
                  // this.telefono3Elemento.nativeElement.focus();
                  this.entreCallesOrigenElemento.nativeElement.focus();
                }
              }
              else if(this.referenciasOrigen == '') {
                this.referenciasOrigenElemento.nativeElement.removeAttribute('readonly');
                this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
                this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
                if(desde == 'mapa') {
                  this.referenciasOrigenElemento.nativeElement.focus();
                }
                else{
                  // this.telefono3Elemento.nativeElement.focus();
                  this.referenciasOrigenElemento.nativeElement.focus();
                }
              }
            }
            else{
              if(this.coloniaDestino == '' || this.coloniaDestino == undefined) {
                this.coloniaDestinoElemento.nativeElement.removeAttribute('readonly');
                this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
                this.coloniaDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
                this.coloniaDestinoElemento.nativeElement.focus();
              }
              else if(this.entreCallesDestino == '') {
                this.entreCallesDestinoElemento.nativeElement.removeAttribute('readonly');
                this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
                this.entreCallesDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
                this.entreCallesDestinoElemento.nativeElement.focus();
              }
              else if(this.referenciasDestino == '') {
                this.referenciasDestinoElemento.nativeElement.removeAttribute('readonly');
                this.referenciasDestinoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
                this.referenciasDestinoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
                this.referenciasDestinoElemento.nativeElement.focus();
              }
            }
          }
          else{
            this.coordenadasRequeridas = true;
            this.snackBar.open('Inconsistencia de datos: Dirección invalida o incompleta, intente nuevamente' , 'Cerrar', {duration: 4000,
              horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
            });
          }

          if(tipoUbicacion == 'origen'){
            this.barraProgresoUbicacionOrigen = false;
          }
          else{
            this.barraProgresoUbicacionDestino = false;
          }

        },
        (error) => {
          this.coordenadasRequeridas = true;
          console.error(error);
          this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
          if(tipoUbicacion == 'origen'){
            this.barraProgresoUbicacionOrigen = false;
          }
          else{
            this.barraProgresoUbicacionDestino = false;
          }
        });

      }
      else {
        this.coordenadasRequeridas = true;
        this.snackBar.open('No se pudo encontrar la dirección', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
        });
        if(tipoUbicacion == 'origen'){
          this.barraProgresoUbicacionOrigen = false;
        }
        else{
          this.barraProgresoUbicacionDestino = false;
        }
      }
    });
  }

  getTonnages() {
    this.reportService.getTonnages().subscribe((response: TonnageResponse) => {
      console.log(response);
      if(response.msg == 'OK'){
        this.tonelajes = response.body;
      }
    },
    (error) => {
      console.error(error);
    });
  }

  cutToNDigits(value: number, limit: number): number {
    const valueStr = value.toString();
    const dotIndex = valueStr.indexOf('.');
    if (dotIndex === -1) {
      return value;
    }
    const resultStr = valueStr.slice(0, dotIndex + (limit + 1));
    return parseFloat(resultStr);
  }

  limpiarAcentos(text: string) {
    console.log(text);
    const acentos: any = {
      'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n',
      'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ü': 'U', 'Ñ': 'N'
    };
    return text.split('').map(char => acentos[char] || char).join('');
  }

  obtenerColonia(result: any, tipos: string) {
    let col: string = '';
		// console.log("<<<<< Recupera colonia>>>>>"+ result.formatted_address);

    for (const ac of result.address_components) {
      for (const acTipo of ac.types) {
        if (acTipo == 'locality' || acTipo == 'administrative_area_level_2' || acTipo == 'administrative_area_level_3') {
          col = ac.long_name.replace(/(\d)[A-Z](?=[A-Z])/g, '$1');
          break;
        }
      }
    }

    return col;
  }

  parseResult(result: any, tipos: string, index: number, mCalle: any, colonia: string, cp: string, placeID: string) {
    let direccion: any = {};
    // console.log("<<<<< " + index + ": " + tipos + ">>>>>"+ result.formatted_address);

    if(tipos.includes('ESTABLISHMENT') || tipos.includes('POINT_OF_INTEREST') || tipos.includes('STORE')) {
      if(placeID == '' || placeID == undefined){
        direccion.placeID = result.place_id;
      }
    }

    let km: string = '';
    if(tipos.includes('STREET_ADDRESS') || tipos.includes('ROUTE')) {
      for (const ac of result.address_components) {
        for (const acTipo of ac.types) {
          // console.log("<<<<< " + acTipo + ">>>>>"+ ac.long_name.toUpperCase());

          if(acTipo == 'street_number') {
            km = " KM " + ac.long_name;
          }
          if(acTipo == 'route' || acTipo == 'street_address') {
            let calle: string = ac.long_name;
            if(calle.includes("Autopista") || calle.includes("Carretera")) {
              calle += km;
            }
            if(!mCalle.hasOwnProperty(calle)) {
              mCalle[calle] = 1;
            }
            else {
              let n = mCalle[calle] + 1;
              mCalle[calle] = n;
            }
          }
          if(acTipo == 'sublocality' || acTipo == 'sublocality_level_1' /*|| acTipo == 'locality'*/ || acTipo == 'neighborhood') {
            if(colonia == '') {
              direccion.colonia = ac.long_name.toUpperCase().replace(/(\d)[A-Z](?=[A-Z])/g, '$1');
            }
          }
          if(acTipo == 'postal_code') {
            direccion.cp = ac.long_name.toUpperCase();
          }
        }
      }
    }
    else if(tipos.includes('ADMINISTRATIVE_AREA_LEVEL_3,POLITICAL') || tipos.includes('ADMINISTRATIVE_AREA_LEVEL_2,POLITICAL') || tipos.includes('POSTAL_CODE') || tipos.includes('PLUS_CODE')) {
      for (const ac of result.address_components) {
        for (const acTipo of ac.types) {
          // console.log("<<<<< " + acTipo + ">>>>>"+ ac.long_name.toUpperCase());

          if(acTipo == 'administrative_area_level_1') {
            direccion.estado = this.limpiarAcentos(ac.long_name.toUpperCase());
          }
          else if((acTipo == 'locality' && (tipos.includes("LOCALITY,POLITICAL") || tipos.includes("PLUS_CODE"))) || acTipo == 'administrative_area_level_2' || acTipo == 'administrative_area_level_3') {
            direccion.municipio = this.limpiarAcentos(ac.long_name.toUpperCase());
          }
          else if(acTipo == 'country') {
            direccion.pais = this.limpiarAcentos(ac.long_name.toUpperCase());
          }
        }
      }

      direccion.colonia = colonia;
      direccion.cp = cp;
      direccion.placeID = placeID;

      if((direccion.pais == '' || direccion.pais == undefined) || (direccion.estado == '' || direccion.estado == undefined) || (direccion.municipio == '' || direccion.municipio == undefined)) {
        direccion = {};
      }
    }
    return direccion;
  }

  getTipoResult(result: any) {
    let tipos: string = '';
    for (const tipo of result.types) {
      tipos += tipo + ",";
    }
    return tipos = tipos.slice(0, -1).toUpperCase();
  }

  getInsurancePolicyBlur(event: any, min: number){
    if(!this.usoEnterInciso){
      let thisTarget = event.target;
      let thisElement = thisTarget.getAttribute('name');

      if(thisElement == 'poliza'){
        console.log('Blur Póliza/certificado, Focus Inciso');
        // Si hay una póliza ingresada, y no hay inciso, se genera el inciso
        if(this.poliza && !this.consultoPoliza){
          thisTarget.value = thisTarget.value.padStart(min, '0');
          this.poliza = thisTarget.value;
          if(this.inciso === ''){
            this.inciso = '0001';
          }
          this.incisoElemento.nativeElement.focus();
          return;
        }
      }
      else{
        console.log('Blur Inciso');
        if(!this.consultoPoliza){
          this.incisoElemento.nativeElement.focus();
        }
        setTimeout(() => {
          if(this.poliza && this.inciso && !this.consultoPoliza) {
            this.getInsurancePolicy();
            this.consultoPoliza = true;
            this.nombreReportaElemento.nativeElement.focus();
            return;
          }
        }, 500);
      }
    }
  }

  verifyRequiredField(event: any) {
    let thisTarget = event.target;
    let thisElement = thisTarget.getAttribute('name');

    if(thisElement == 'nombreConductor'
      || thisElement == 'apellidoPaternoConductor'
      || thisElement == 'apellidoMaternoConductor'
      || thisElement == 'nombreAsegurado'
      || thisElement == 'marca'
      || thisElement == 'modelo'
      || thisElement == 'serie'
      || thisElement == 'placas'
      || thisElement == 'color'
      || thisElement == 'telefono'
      || thisElement == 'nombreReporta'
    ) {
      if(thisElement == 'telefono' && this.telefonoElemento.nativeElement.hasAttribute('required') && this.telefono === '' && this.phoneRequired === true) {

        let thisElementType: any = this.telefonoElemento.nativeElement;
        console.log(thisElementType);

        if(thisElementType.closest('input') || thisElementType.closest('mat-select') || thisElementType.closest('mat-datepicker')) {
          thisElementType = thisElementType.previousElementSibling.textContent;
        }
        else if(thisElementType.closest('mat-checkbox')) {
          thisElementType = thisElementType.textContent;
        }
        thisElementType = (thisElementType.indexOf(". ") == -1) ? thisElementType : thisElementType.replace(/^\d+\.\s/, '');

        this.snackBar.open('El campo ' + thisElementType + ' es requerido', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
        // this.telefonoElemento.nativeElement.focus();
        return;
      }
      else if(thisElement === 'nombreReporta' && this.nombreReportaElemento.nativeElement.hasAttribute('required') && this.nombreReporta === '') {

        let thisElementType: any = this.nombreReportaElemento.nativeElement;
        console.log(thisElementType);

        if(thisElementType.closest('input') || thisElementType.closest('mat-select') || thisElementType.closest('mat-datepicker')) {
          thisElementType = thisElementType.previousElementSibling.textContent;
        }
        else if(thisElementType.closest('mat-checkbox')) {
          thisElementType = thisElementType.textContent;
        }
        thisElementType = (thisElementType.indexOf(". ") == -1) ? thisElementType : thisElementType.replace(/^\d+\.\s/, '');

        this.snackBar.open('El campo ' + thisElementType + ' es requerido', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
        // this.nombreReportaElemento.nativeElement.focus();
        return;
      }
    }
    // else if(thisElement == 'poliza' || thisElement == 'nombreReporta') {
    //   if(this.telefonoElemento.nativeElement.hasAttribute('required') && this.telefono == '') {

    //     let thisElementType: any = this.telefonoElemento.nativeElement;
    //     console.log(thisElementType);

    //     if(thisElementType.closest('input') || thisElementType.closest('mat-select') || thisElementType.closest('mat-datepicker')) {
    //       thisElementType = thisElementType.previousElementSibling.textContent;
    //     }
    //     else if(thisElementType.closest('mat-checkbox')) {
    //       thisElementType = thisElementType.textContent;
    //     }
    //     thisElementType = (thisElementType.indexOf(". ") == -1) ? thisElementType : thisElementType.replace(/^\d+\.\s/, '');

    //     this.snackBar.open('El campo ' + thisElementType + ' es requerido', 'Cerrar', {duration: 4000});
    //     this.telefonoElemento.nativeElement.focus();
    //     return;
    //   }
    // }
  }

  verifyAllRequiredFields() {
    const elements: any = document.querySelectorAll<HTMLElement>('[required]');
    const tipoCuestionario = (this.poliza) ? this.tonelajeD : this.tonelajeD ? this.tonelajeD : this.tipoVehiculo.split('|')[0];

    if(this.validateCoordinates(this.coordenadasOrigen) === false){
      this.snackBar.open('El formato de las coordenadas es inválido. El formato correcto es: latitud, longitud (ejemplo: 19.4326, -99.1332)', 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
          });
          this.coordenadasOrigenElemento.nativeElement.focus();
          return;
    }
    if(this.validateCoordinates(this.coordenadasDestino) === false){
      this.snackBar.open('El formato de las coordenadas es inválido. El formato correcto es: latitud, longitud (ejemplo: 19.4326, -99.1332)', 'Cerrar', {duration: 4000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
          });
          this.coordenadasDestinoElemento.nativeElement.focus();
          return;
    }
    if(this.PAVial === '50 CLUB DE ASISTENCIA' && this.resultadoCuestionario.length <= 0) {
      return true;
    }
    if(this.resultadoCuestionario.length <= 0 && tipoCuestionario !== 'M'){
      this.snackBar.open('El cuestionario es requerido', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
      return false;
    }
    for (let element of elements) {
      let elementLabel = '';
      const isRequiredField = element.hasAttribute('required');

      if(isRequiredField && element.value == ''){
        if(element.closest('input') || element.closest('mat-select') || element.closest('mat-datepicker')) {
          elementLabel = element.previousElementSibling.textContent;
        }
        else if(element.closest('mat-checkbox')) {
          elementLabel = element.textContent;
        }
        elementLabel = (elementLabel.indexOf(". ") == -1) ? elementLabel : elementLabel.replace(/^\d+\.\s/, '');
        this.snackBar.open('El campo ' + elementLabel + ' es requerido', 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
        });
        return false;
      }
    }
    return true;
  }

  clean() {
    if (!this.dialog.openDialogs.length) {
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Limpiar',
          descripcion: '¿Está seguro que desea limpiar los datos?',
          tipo: 'confirm',
          botones: ['Sí', 'No']
        },
        disableClose: true
      });

      confirmRef.afterClosed().subscribe(result => {
        console.log(result);
        if(result) {
          this.cleanData();
        }
      });
    }
  }

  cleanData() {
    this.phoneRequired = true;
    this.cleanHistorial = true;
    this.estatusCorto = '';
    this.reporteSACAux = '';
    this.reporteSISEAux = '';
    this.tonelajeAux = '';
    this.hasSiniestro = false;
    this.cobranza = null;
    this.bloquearFocusTelefono = false;
    this.datosCitaModal  = {
    asegurado: '',
    coordenadasOrigen: '',
    estadoOrigen: '',
    municipioOrigen: '',
    calleOrigen: '',
    refOrigen: '',
    coordenadasDestino: '',
    estadoDestino: '',
    municipioDestino: '',
    calleDestino: '',
    refDestino: '',
    citaDatos: undefined
  };
  this.citaData = ''
    this.citaSeleccionada = false;
    this.tatuajeInfo = undefined;
    this.consultadoEn = '';
    this.PAVial = '';
    this.paquete = '';
    this.estatusUno = '';
    this.avPlus = '';
    this.remolque = '';
    this.condicionesGenerales = '';
    this.estatusDos = '';
    this.ejercicio = moment().format('YY');
    this.reporteSAC = '';
    this.reporteSISE = '';
    this.siniestro = '';

    this.poliza = '';
    this.nombreAsegurado = '';
    this.telefono = '';
    this.telefono2 = '';
    this.inciso = '';
    this.endoso = '';
    this.extensionRC = false;
    this.marca = '';
    this.telefonoExtra = false;
    this.telefono3 = '';
    this.nombreReporta = '';
    this.modelo = '';
    this.serie = '';
    this.fechaReporte = moment().format('YYYY-MM-DD');
    this.horaReporte = moment().format("HH:mm");
    this.fechaOcurrido = moment().toDate();
    this.horaOcurrido = moment().format("HH:mm");
    this.nombreConductor = '';
    this.apellidoPaternoConductor = '';
    this.apellidoMaternoConductor = '';
    this.placas = '';
    this.color = '';
    this.tipoBeneficio = '';

    this.ubicacion = '01';
    this.estadoOrigen = '';
    this.calleOrigen = '';
    this.entreCallesOrigen = '';
    this.municipioOrigen = '';
    this.coloniaOrigen = '';
    this.codigoPostalOrigen = '';
    this.referenciasOrigen = '';
    this.coordenadasOrigen = '';

    this.estadoDestino = '';
    this.municipioDestino = '';
    this.calleDestino = '';
    this.entreCallesDestino = '';
    this.coloniaDestino = '';
    this.codigoPostalDestino = '';
    this.referenciasDestino = '';
    this.coordenadasDestino = '';

    let co = this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
    let eco = this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
    let ro = this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');

    if(co) {
      co.textContent = '29. Calle';
    }
    if(eco) {
      eco.textContent = '30. Entre';
    }
    if(ro) {
      ro.textContent = '31. Referencias';
    }

    this.oficina = '';
    this.usuarioCabina = this.auth.userData().sub.toUpperCase();
    this.gerenciaEmision = '';
    this.agente = '';

    this.resetTimer();
    this.tiempo = 0;
    this.reporteSACElemento.nativeElement.focus();

    this.enableVehicle();
    this.nuevaPolizaEncontrada = false;
    this.cuestionarioAgrupado = [];
    this.extensionRCDatos = {};
    this.disableExtensionRC();
    this.consultoReporte = false;
    this.puedeGuardarReporte = true;
    this.puedeContestarCuestionario = true;
    this.verMas = false;
    this.disableLocation();
    this.puedeBuscarMapa = false;
    this.waElemento._elementRef.nativeElement.classList.add('readonly');
    this.waElemento._elementRef.nativeElement.classList.remove('icon-wa-readonly');
    this.contestoCuestionario = false;
    this.resultadoCuestionario = [];
    localStorage.removeItem('preguntas');
    this.telefonoElemento.nativeElement.removeAttribute('readonly');
    this.telefonoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.telefonoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.envioWA = false;
    this.encontroWA = false;
    this.encontroMapa = false;
    if(this.waCElemento){
      this.waCElemento._elementRef.nativeElement.classList.remove('readonly');
    }
    if(this.waCTooltip){
      this.waCTooltip.hide();
    }
    this.enableOtherFields();
    this.incisoElemento.nativeElement.setAttribute('readonly', '');
    this.incisoElemento.nativeElement.setAttribute('disabled', '');
    this.consultoPoliza = false;
    this.tonelaje = '';
    this.tonelajeD = '';
    this.tonelajeDTemp = '';
    this.tonelajeAux = '';
    this.usoEnterInciso = false;
    // Si no tiene permisos de Crear, deshabilita
    if(!this.puedeCrear){
      this.disableVehicle();
      this.disableOtherFields();
    }
    this.fechaCaptura = '';
    this.tipoVehiculo = '';
    this.tipoVehiculoPrev = '';
    this.consultoCoordenadasOrigen = false;
    this.consultoCoordenadasDestino = false;
    this.infoPoliza = undefined;
    this.infoReporte = undefined;
    this.reporteIn = '';
    this.puedeEditarCuestionario = true;
    this.puedeCancelarEdicion = false;
  }

  cancelPendingEdition() {
    const reporteValue = this.reporte();
    const llamadaValue = this.llamada();
    const reporteSinPoliza = this.reporteSP();
    console.log(reporteValue, llamadaValue, reporteSinPoliza);
    const confirmRef = this.dialog.open(ConfirmComponent, {
      data: {
        titulo: 'Cancelar',
        descripcion: '¿Está seguro que desea <b>liberar</b> la gestión del reporte?',
        tipo: 'confirm',
        botones: ['Sí', 'No']
      },
      disableClose: true
    });

    confirmRef.afterClosed().subscribe(result => {
      console.log(result);
      if(result) {
        if(reporteValue) {
          this.blockReport(reporteValue.id, '0');
        }
        if(llamadaValue) {
          this.blockCall(llamadaValue.id, '0');
        }
        if(reporteSinPoliza) {
          this.blockReport(reporteSinPoliza.id, '0');
        }
        this.cleanData();
        this.puedeCancelarEdicion = false;
      }
      else{
        this.telefonoElemento.nativeElement.focus();
      }
    });
  }

  enableOtherFields() {
    this.telefonoElemento.nativeElement.removeAttribute('readonly');
    this.telefono2Elemento.nativeElement.removeAttribute('readonly');
    this.telefono3Elemento.nativeElement.removeAttribute('readonly');
    this.fechaOcurridoIElemento.nativeElement.removeAttribute('readonly');
    this.horaOcurridoIElemento.nativeElement.removeAttribute('readonly');
    this.polizaElemento.nativeElement.removeAttribute('readonly');
    this.incisoElemento.nativeElement.removeAttribute('readonly');
    this.nombreReportaElemento.nativeElement.removeAttribute('readonly');
    this.nombreConductorElemento.nativeElement.removeAttribute('readonly');
    this.apellidoPaternoConductorElemento.nativeElement.removeAttribute('readonly');
    this.apellidoMaternoConductorElemento.nativeElement.removeAttribute('readonly');
    this.enableVehicle();
    this.bPolElemento._elementRef.nativeElement.classList.remove('readonly');
    this.placasElemento.nativeElement.removeAttribute('readonly');
    this.colorElemento.nativeElement.removeAttribute('readonly');
    if(this.tipoVehiculoElemento) {
      this.tipoVehiculoElemento._elementRef.nativeElement.removeAttribute('readonly');
    }

    this.telefonoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.telefono2Elemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.telefono3Elemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.fechaOcurridoIElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.horaOcurridoIElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.polizaElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.incisoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.nombreReportaElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.nombreConductorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.apellidoPaternoConductorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.apellidoMaternoConductorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.placasElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.colorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    if(this.tipoVehiculoElemento) {
      this.tipoVehiculoElemento._elementRef.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    }

    this.telefonoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.telefono2Elemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.telefono3Elemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.fechaOcurridoIElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.horaOcurridoIElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.polizaElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.incisoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.nombreReportaElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.nombreConductorElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.apellidoPaternoConductorElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.apellidoMaternoConductorElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.placasElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.colorElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    if(this.tipoVehiculoElemento) {
      this.tipoVehiculoElemento._elementRef.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    }
  }

  disableOtherFields() {
    this.telefonoElemento.nativeElement.setAttribute('readonly', 'true');
    this.telefono2Elemento.nativeElement.setAttribute('readonly', 'true');
    this.telefono3Elemento.nativeElement.setAttribute('readonly', 'true');
    this.fechaOcurridoIElemento.nativeElement.setAttribute('readonly', 'true');
    this.horaOcurridoIElemento.nativeElement.setAttribute('readonly', 'true');
    this.polizaElemento.nativeElement.setAttribute('readonly', 'true');
    this.incisoElemento.nativeElement.setAttribute('readonly', 'true');
    this.nombreReportaElemento.nativeElement.setAttribute('readonly', 'true');
    this.nombreConductorElemento.nativeElement.setAttribute('readonly', 'true');
    this.apellidoPaternoConductorElemento.nativeElement.setAttribute('readonly', 'true');
    this.apellidoMaternoConductorElemento.nativeElement.setAttribute('readonly', 'true');
    this.disableVehicle();
    this.waElemento._elementRef.nativeElement.classList.add('readonly');
    this.bPolElemento._elementRef.nativeElement.classList.add('readonly');
    this.placasElemento.nativeElement.setAttribute('readonly', 'true');
    this.colorElemento.nativeElement.setAttribute('readonly', 'true');
    if(this.tipoVehiculoElemento) {
      this.tipoVehiculoElemento._elementRef.nativeElement.setAttribute('readonly', 'true');
    }

    this.telefonoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.telefono2Elemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.telefono3Elemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.fechaOcurridoIElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.horaOcurridoIElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.polizaElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.incisoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.nombreReportaElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.nombreConductorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.apellidoPaternoConductorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.apellidoMaternoConductorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.placasElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.colorElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    if(this.tipoVehiculoElemento) {
      this.tipoVehiculoElemento._elementRef.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    }

    this.telefonoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.telefono2Elemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.telefono3Elemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.fechaOcurridoIElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.horaOcurridoIElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.polizaElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.incisoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.nombreReportaElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.nombreConductorElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.apellidoPaternoConductorElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.apellidoMaternoConductorElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.placasElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.colorElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    if(this.tipoVehiculoElemento) {
      this.tipoVehiculoElemento._elementRef.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    }
  }

  enableVehicle() {
    this.nombreAseguradoElemento.nativeElement.removeAttribute('readonly');
    this.marcaElemento.nativeElement.removeAttribute('readonly');
    this.modeloElemento.nativeElement.removeAttribute('readonly');
    this.serieElemento.nativeElement.removeAttribute('readonly');
    // this.placasElemento.nativeElement.removeAttribute('readonly');

    this.nombreAseguradoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.marcaElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.modeloElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    this.serieElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');
    // this.placasElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.remove('readonly');

    this.nombreAseguradoElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.marcaElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.modeloElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    this.serieElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
    // this.placasElemento.nativeElement.closest('mat-form-field')?.classList.remove('readonly');
  }

  disableVehicle() {
    this.nombreAseguradoElemento.nativeElement.setAttribute('readonly', 'true');
    this.marcaElemento.nativeElement.setAttribute('readonly', 'true');
    this.modeloElemento.nativeElement.setAttribute('readonly', 'true');
    this.serieElemento.nativeElement.setAttribute('readonly', 'true');
    // this.placasElemento.nativeElement.setAttribute('readonly', 'true');

    this.nombreAseguradoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.marcaElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.modeloElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    this.serieElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
    // this.placasElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');

    this.nombreAseguradoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.marcaElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.modeloElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    this.serieElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    // this.placasElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
  }

  enableExtensionRC() {
    this.extensionRCElemento._elementRef.nativeElement.classList.add('ext');
    this.extensionRCElemento._elementRef.nativeElement.classList.remove('readonly');
    this.extensionRCElemento._elementRef.nativeElement.removeAttribute('readonly');

    this.extensionRCElemento._elementRef.nativeElement.querySelector('input[type="checkbox"]')?.classList.remove('readonly');
    this.extensionRCElemento._elementRef.nativeElement.querySelector('input[type="checkbox"]')?.removeAttribute('readonly');
    this.extensionRCElemento._elementRef.nativeElement.querySelector('div[class="mdc-checkbox"]')?.querySelectorAll('div')[2]?.classList.remove('readonly');
    this.extensionRCElemento._elementRef.nativeElement.querySelector('label')?.classList.remove('readonly');
  }

  disableExtensionRC() {
    this.extensionRCElemento._elementRef.nativeElement.classList.remove('ext');
    this.extensionRCElemento._elementRef.nativeElement.classList.add('readonly');
    this.extensionRCElemento._elementRef.nativeElement.setAttribute('readonly', 'true');

    this.extensionRCElemento._elementRef.nativeElement.querySelector('input[type="checkbox"]')?.classList.add('readonly');
    this.extensionRCElemento._elementRef.nativeElement.querySelector('input[type="checkbox"]')?.setAttribute('readonly', 'true');
    this.extensionRCElemento._elementRef.nativeElement.querySelector('div[class="mdc-checkbox__background"]')?.classList.add('readonly');
    this.extensionRCElemento._elementRef.nativeElement.querySelector('label[class="mdc-label"]')?.classList.add('readonly');
  }

  validateNumber(event: KeyboardEvent): void {
    validateNumber(event);
  }

  validateNumberPaste(event: ClipboardEvent): void {
    validateNumberPaste(event);
  }

  validateLetters(event: KeyboardEvent): void {
    validateLetters(event);
  }

  validateLettersPaste(event: ClipboardEvent): void {
    validateLettersPaste(event);
  }

  validateSpecialsCharacters(event: KeyboardEvent): void {
    validateSpecialsCharacters(event);
  }

  validateSpecialsCharactersPaste(event: ClipboardEvent): void {
    validateSpecialsCharactersPaste(event);
  }

  openTutorial() {
    const confirmRef = this.dialog.open(ConfirmComponent, {
      data: {
        titulo: 'Indicaciones',
        descripcion: '1. Posicione el cursor en el campo Teléfono o en algún otro campo donde le muestre información guardada y elija "Administrar información personal"<br>'+
        '<img width="50%" class="ti" src="assets/img/tutorial1.png"><br>'+
        '2. Elija Configuración<br>'+
        '<img width="70%" class="ti" src="assets/img/tutorial2.png"><br>'+
        '3. Deshabilite los dos seleccionadores que están marcados y regrese a su pantalla anterior<br>'+
        '<img width="70%" class="ti" src="assets/img/tutorial3.png">',
        tipo: 'information',
        botones: ['Aceptar', '']
      },
      disableClose: true
    });

    confirmRef.afterClosed().subscribe(result => {
      console.log(result);
      this.reporteSACElemento.nativeElement.focus();
    });
  }

  removeIndication() {
    const confirmRef = this.dialog.open(ConfirmComponent, {
      data: {
        titulo: 'Información',
        descripcion: '¿Desea cerrar esta indicación?',
        tipo: 'confirm',
        botones: ['Sí', 'No']
      },
      disableClose: true
    });

    confirmRef.afterClosed().subscribe(result => {
      console.log(result);
      if(result) {
        localStorage.removeItem('indication');
        this.indication = null;
        this.reporteSACElemento.nativeElement.focus();
      }
      else{
        this.reporteSACElemento.nativeElement.focus();
      }
    });
  }

  calculateSecondsBetweenDates(fechaCaptura: string, fechaReporte: string): number {
    const startDate = moment(fechaCaptura, "DD/MM/YYYY HH:mm:ss");
    const endDate = moment(fechaReporte, "DD/MM/YYYY HH:mm:ss");

    const differenceInSeconds = endDate.diff(startDate, 'seconds');
    return differenceInSeconds;
  }

  blockCall(reportId: string, user: string) {
    let msg: string = '';
    msg = user == '0' ? 'Reporte liberado correctamente' : 'Reporte bloqueado correctamente por ' + user;
    this.reportService.putBlockCall(reportId, user).subscribe((response: ReportResponse) => {
      console.log(response);
      if(response.msg == 'OK'){
        this.snackBar.open(msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar', 'custom-snackbar']
        });
      }
    },
    (error) => {
      console.error(error);
    });
  }

  blockReport(reportId: string, user: string) {
    let msg: string = '';
    msg = user == '0' ? 'Reporte liberado correctamente' : 'Reporte bloqueado correctamente por ' + user;
    this.reportService.putBlockReport(reportId, user).subscribe((response: ReportResponse) => {
      console.log(response);
      if(response.msg == 'OK'){
        this.snackBar.open(msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar', 'custom-snackbar']
        });
      }
    },
    (error) => {
      console.error(error);
    });
  }

  dataCallAmelia(response: any) {
    const valid = this.telefonoValido(response.body.telefono);
    if (!valid) {
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Información',
          descripcion: '<b>Formato de teléfono invalido</b>, favor de ingresar un teléfono valido de 10 digitos',
          tipo: 'info',
          botones: ['Entendido']
        },
        panelClass: 'caution',
        disableClose: true
      });
      confirmRef.afterClosed().subscribe(result => {
        if (result) {
          this.telefono = response.body.telefono;
          this.telefonoElemento.nativeElement.focus();
        }
      });
    }
    else {
      this.telefonoElemento.nativeElement.setAttribute('readonly', 'true');
      this.telefonoElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label')?.classList.add('readonly');
      this.telefonoElemento.nativeElement.closest('mat-form-field')?.classList.add('readonly');
    }
    this.poliza = response.body.poliza || '';
    this.inciso = response.body.inciso || '';
    this.telefono = response.body.telefono || '';
    this.telefono2 = response.body.telefonoDos || '';
    this.nombreConductor = response.body.nombreConductor || '';
    this.apellidoPaternoConductor = response.body.apePatConductor || '';
    this.apellidoMaternoConductor = response.body.apeMatConductor || '';
    this.comoOcurrio2 = response.body.comoOcurrioDos === 'GRUA' || response.body.tipoBeneficio === 'GRUA' ? 'ASISTENCIA VIAL - GRUA' : response.body.comoOcurrioDos || '';
    this.referenciasOrigen = response.body.referencia || '';
    this.calleOrigen = response.body.calleCarretera || '';
    this.coloniaOrigen =response.body.colonia || '';
    this.estadoOrigen = response.body.edoPob ? response.body.edoPob.slice(0, 2) + ' ' + (response.body.estado !== null ?response.body.estado:'') : '';
    this.municipioOrigen = response.body.edoPob ? response.body.edoPob :'';
    this.codigoPostalOrigen = response.body.cp || '';
    this.coordenadasOrigen = response.body.latitud && response.body.longitud ? response.body.latitud + ',' + response.body.longitud : '';
    this.ubicacion = response.body.idTramo || '';
    if(response.body.idTramo) {
      let co = this.calleOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
      let eco = this.entreCallesOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
      let ro = this.referenciasOrigenElemento.nativeElement.closest('mat-form-field')?.querySelector('mat-label');
      if(response.body.idTramo == '01'){
        if(co) {
          co.textContent = '29. Calle';
        }
        if(eco) {
          eco.textContent = '30. Entre';
        }
        if(ro) {
          ro.textContent = '31. Referencias';
        }
      }
      else{
        if(co) {
          co.textContent = '29. Carretera';
        }
        if(eco) {
          eco.textContent = '30. Kilómetro';
        }
        if(ro) {
          ro.textContent = '31. Dirección';
        }
      }
    }
    this.marca = response.body.marca || '';
    this.modelo = response.body.modelo && response.body.modelo != 0 ? response.body.modelo : '';
    this.serie = response.body.serie || '';
    this.placas = response.body.placas || '';
    this.color = response.body.color || '';
    // this.fechaReporte = moment(response.body.fechaRegistro, 'YYYY-MM-DD').format('YYYY-MM-DD');
    // this.horaReporte = moment(response.body.fechaRegistro).format('HH:mm:ss');
    this.telefono2Elemento.nativeElement.focus();
  }
  openSegundaLlamada(){
    console.log('Informacion que va a pasarse: ',this.infoReporte.body)
    const dialogRef = this.dialog.open(SegundasLlamadasModalComponent, {
      width: '80%',
      maxWidth: '1200px',
      disableClose: true,
      data: this.infoReporte.body
    });
    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed', result);
      if(result){
        console.log('data de segunda llamada', result);
      }
    });
  }


  openCitas(){
    this.datosCitaModal = {
              asegurado: this.nombreAsegurado,
              coordenadasOrigen: this.coordenadasOrigen,
              estadoOrigen: this.estadoOrigen,
              municipioOrigen: this.municipioOrigen,
              calleOrigen: this.calleOrigen,
              refOrigen: this.referenciasOrigen,

              coordenadasDestino: this.coordenadasDestino,
              estadoDestino: this.estadoDestino,
              municipioDestino: this.municipioDestino,
              calleDestino: this.calleDestino,
              refDestino: this.referenciasDestino,

              citaDatos: this.citaData
            }
    const citaModalRef = this.dialog.open(CitasModalComponent, {
            width: '50%',
            maxWidth: '100%',
            height: 'auto',
            disableClose: true,
            data: this.datosCitaModal
          });
          citaModalRef.afterClosed().subscribe(result => {
            console.log('Array del cuestionario de cita: ', result);
            if(result) {
              this.citaData = result;
            }
          })
  }
}
