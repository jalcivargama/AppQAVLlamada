import { dataUpdate } from './../../../monitor/interfaces/datosActualizacionRevision.interface';
import { Poliza } from './../../../monitor/interfaces/infoReporte.interface';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  OnInit,
  QueryList,
  signal,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioButton, MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { Conceptos } from '../../../monitor/interfaces/conceptoCatalog.interface';
import { Motivos } from '../../../monitor/interfaces/motivosCatalog.interface';
import { Responsables } from '../../../monitor/interfaces/responsableCatalog.interface';
import { validateSpecialsCharacters } from '../../../../shared/utils';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  Observable,
  combineLatest,
  startWith,
  map,
  BehaviorSubject,
  forkJoin,
  distinctUntilChanged,
} from 'rxjs';
import { Body } from '../../../monitor/interfaces/motivoNoSiniestro.interface';
import { EnterNavigationDirective } from '../../../monitor/directives/EnterNavigationDirective.directive';
import { CatalogInformationService } from '../../../monitor/services/catalogInformation.service';
import { ConsultasService } from '../../services/consultas.service';
import { BodyConsulta } from '../../interfaces/consulta.interface';
import moment from 'moment';
import { ReportService } from '../../../../services/report.service';
import { ReporteService } from '../../../monitor/services/reporte.service';
import { InsurancePolicy } from '../../../../interfaces/report.interface';
import { DataCar } from '../../../monitor/interfaces/dataCar.interface';
import { InfoUpdate } from '../../interfaces/payloadUpdate.interface';
import { AuthService } from '../../../../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PermisosPerfilService } from '../../../../services/permisosPerfil.service';

interface ResponsableAutorizacion {
  responsable: string;
  id: number;
}

interface MotivoAutorizacion {
  motivo: string;
  id: number;
}

interface Concepto {
  concepto: string;
  id: number;
}
interface FormFields {
  cobranzaProcede: string;
  cuentaCobertura: string;
  personaAutorizo: string;
  responsableAutorizacion: ResponsableAutorizacion;
  coberturasAfectadas: string;
  correoComercial: string;
  correoCabina: string;
  correoGerente: string;
  motivoAutorizacion: MotivoAutorizacion;
  concepto: Concepto;
  costoNA: string;
  comentarios: string;
}
@Component({
  selector: 'app-cobranza',
  standalone: true,
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatLabel,
    MatIconModule,
    MatButtonModule,
    CommonModule,
    MatInputModule,
    MatButtonModule,
    MatRadioModule,
    MatSelectModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    EnterNavigationDirective,
  ],
  templateUrl: './cobranza.component.html',
  styleUrl: './cobranza.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CobranzaComponent implements OnInit {
  @ViewChild('coberturasField') coberturasField!: ElementRef<HTMLInputElement>;
  @ViewChildren('costoField') costoRadios!: QueryList<MatRadioButton>;
  @ViewChild('motivosField') motivosField!: ElementRef<HTMLInputElement>;
  @ViewChild('comentariosField')
  comentariosField!: ElementRef<HTMLInputElement>;
  public dataConsulta: BodyConsulta[] = [];
  private permisosService = inject(PermisosPerfilService);
  private catalogService = inject(CatalogInformationService);
  private consultaService = inject(ConsultasService);
  private reportServicePoliza = inject(ReportService);
  private reportService = inject(ReporteService);
  private authService = inject(AuthService);
  private formBuilder = inject(FormBuilder);
  public datosGeneralesForm!: FormGroup;
  public datosVehiculoForm!: FormGroup;
  public datosPolizaForm!: FormGroup;
  public datosGestionForm!: FormGroup;
  private motivosNoSiniestroData = new BehaviorSubject<Body[]>([]);
  public responsables = signal<Responsables>({
    msg: '',
    body: [],
  });

  public motivos = signal<Motivos>({
    msg: '',
    body: [],
  });

  public conceptos = signal<Conceptos>({
    msg: '',
    body: [],
  });

  private snackBar = inject(MatSnackBar);
  public motivosNoSiniestro = signal<Body[]>([]);
  public puedeCrear = true;
  public isCobranza: boolean = false
  private consultaData: BodyConsulta = {} as BodyConsulta;
  private hasNegativeResponse: boolean = false;
  private bothPositive: boolean = false;
  private isNoProcede: boolean = false;
  private isSinPoliza: boolean = false;
  @ViewChild('input') inputRef!: ElementRef<HTMLInputElement>;
  ngOnInit(): void {
    this.loadCatalogData();
    this.setInitialFormValues();
    this.puedeCrear = this.permisosService.puedeCrear(
      this.permisosService.getRutaActual()
    );
    console.log('Permiso de crear cobranza:', this.puedeCrear);
    if (!this.puedeCrear) {
      this.cobranzaForm.disable();
      this.idControl.disable();
    }
  }

  private loadCatalogData(): void {
    this.catalogService.getResponsableAutorizacion().subscribe((body) => {
      this.responsables.set(body);
    });

    this.catalogService.getMotivoAutorizacion().subscribe((body) => {
      this.motivos.set(body);
    });

    this.catalogService.getMotivoNoSiniestro().subscribe((response) => {
      this.motivosNoSiniestroData.next(response.body);
      this.motivosNoSiniestro.set(response.body);
    });
  }

  public cobranzaForm = this.formBuilder.group<{
    [Type in keyof FormFields]: FormControl<FormFields[Type] | null>;
  }>({
    cobranzaProcede: new FormControl<string>('', Validators.required),
    cuentaCobertura: new FormControl<string>('', Validators.required),
    personaAutorizo: new FormControl<string>(''),
    responsableAutorizacion: new FormControl<ResponsableAutorizacion | null>(
      null
    ),
    coberturasAfectadas: new FormControl<string>('Asistencia Vial'),
    correoComercial: new FormControl<string>(''),
    correoCabina: new FormControl<string>(''),
    correoGerente: new FormControl<string>(''),
    motivoAutorizacion: new FormControl<MotivoAutorizacion | null>(
      null,
      Validators.required
    ),
    concepto: new FormControl<Concepto | null>(null),
    costoNA: new FormControl<string>(''),
    comentarios: new FormControl<string>('', [Validators.maxLength(100)]),
  });

  setInitialFormValues() {
    this.datosGeneralesForm = this.formBuilder.group({
      reporte: [''],
      asegurado: [''],
      poliza: [''],
      fechaOcurrido: [''],
      inciso: [''],
      estatusCorto: [''],
    });
    this.datosVehiculoForm = this.formBuilder.group({
      marca: [''],
      modelo: [''],
      color: [''],
      placa: [''],
      serie: [''],
    });
    this.datosPolizaForm = this.formBuilder.group({
      vigencia: [''],
      fechaEmision: [''],
      cobertura: [''],
      condicionGeneral: [''],
      estatus: [''],
    });

    this.datosGestionForm = this.formBuilder.group({
      quienReporto: [''],
      gestion: [''],
      oficina: [''],
      servicio: [''],
      agente: [''],
      telefonoAsegurado: [''],
    });
  }

  closeMenu(event: any, field: string) {
    event.source.close();
    if (field === 'costoField') {
      const clave = this.cobranzaForm.get('motivoAutorizacion')?.value?.id;
      if (clave !== 14 && typeof clave === 'number') {
        this.cobranzaForm.get('concepto')?.enable();
        this.catalogService.getConcepto(String(clave)).subscribe((response) => {
          this.conceptos.set(response);
        });
      } else {
        this.conceptos.set({
          msg: '',
          body: [],
        });
        this.cobranzaForm.get('concepto')?.disable();
      }
    }
    const firstRadio = this.costoRadios?.first;
    if (firstRadio) {
      firstRadio.focus();
    }
  }

  validateSpecialsCharacters(event: KeyboardEvent) {
    validateSpecialsCharacters(event);
  }

  idControl = new FormControl<Body | null>(null, [Validators.required]); // Control requerido para el motivo
  selectedDescription: string = '';

  filteredOptions: Observable<Body[]> = combineLatest([
    this.idControl.valueChanges.pipe(startWith('')),
    this.motivosNoSiniestroData.asObservable(),
  ]).pipe(
    map(([value, motivos]) =>
      this.filter(
        typeof value === 'string' || typeof value === 'number' ? value : '',
        motivos
      )
    )
  );

  filter(value: string | number, options: Body[]): Body[] {
    if (!options.length) return [];

    const filterValue = String(value).toLowerCase();
    return options.filter(
      (option) =>
        String(option.idMotivo).includes(filterValue) ||
        option.motivo.toLowerCase().includes(filterValue)
    );
  }

  updateEmail(controlName: string) {
    const control = this.cobranzaForm.get(controlName);
    if (control) {
      let value = control.value;

      // Eliminar cualquier @ ingresado accidentalmente
      value = value.replace(/@.*/, '');

      control.setValue(value, { emitEvent: false });
    }
  }
  onOptionSelected(event: MatAutocompleteSelectedEvent) {
    const selectedItem: Body = event.option.value; // Obtiene el objeto seleccionado
    this.selectedDescription = selectedItem.motivo; // Muestra el motivo en un label si es necesario
    this.idControl.setValue(selectedItem); // Guarda el objeto en el FormControl

    setTimeout(() => {
      // this.comentariosField.nativeElement.focus();
    }, 0);
  }

  displayFn(item?: Body): string {
    return item ? `${item.idMotivo} | ${item.motivo}` : '';
  }

  handleKeyDown(event: KeyboardEvent, reporte: string) {
    if (event.key === 'Enter') {
      console.log(reporte);
      this.getDatosByReporte(reporte);
    }
  }

  getDatosByReporte(reporte: string) {
    this.consultaService.getDatosByReporte(reporte).subscribe({
      next: (data) => {
        this.dataConsulta = data.body;
        console.log(data);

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
          this.completeInfo(requestPoliza, consulta);
          this.snackBar.open('Consulta exitosa', 'Cerrar', {
            duration: 4000,
            panelClass: ['success-snackbar', 'custom-snackbar'],
            verticalPosition: 'top',
            horizontalPosition: 'end'
          });
        } else {
          this.snackBar.open('No se encontraron datos', 'Cerrar', {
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

  completeInfo(
    requestPoliza: {
      poliza: string;
      inciso: string;
      fecha: string;
      ramo: string;
    },
    consulta: BodyConsulta
  ) {
    const hasConcepto = consulta.gcMotivoId !== 14;
    if (hasConcepto) {
      this.catalogService
        .getConcepto(String(consulta.gcMotivoId))
        .subscribe((response) => {
          this.conceptos.set(response);
        });
    }
    forkJoin({
      poliza: this.reportServicePoliza.getInsurancePolicyLocal(requestPoliza),
      vehiculo: this.reportService.getDataCar(consulta.reporteId),
    }).subscribe({
      next: ({ poliza, vehiculo }) => {
        this.handleData(consulta, poliza, vehiculo);
      },
      error: (error) => {},
    });
  }

  handleData(
    consulta: BodyConsulta,
    poliza: InsurancePolicy,
    vehiculo: DataCar
  ) {
    const motivoEncontrado = this.motivos().body.find(
      (m) => m.id === consulta.gcMotivoId
    );
    const responsableEncontrado = this.responsables().body.find(
      (r) => r.responsable === consulta.gcResponsable
    );
    const conceptoEncontrado = this.conceptos().body.find(
      (c) => c.id === consulta.gcConceptoId
    );

    const motivoSiniestroEncontrado = this.motivosNoSiniestro().find(
      (m) => m.motivo === consulta.gcMotivoSiniestro
    );

    const correoCabinaHas64 = consulta.gcCorreoCabina
      ? consulta.gcCorreoCabina.includes('@')
      : false;
    const correoComercialHas64 = consulta.gcCorreoComercial
      ? consulta.gcCorreoComercial.includes('@')
      : false;
    const correoGerenteHas64 = consulta.gcCorreoGerente
      ? consulta.gcCorreoGerente.includes('@')
      : false;
    console.log({ consulta, poliza, vehiculo });
    const vehiculoInfo = vehiculo.body[0];

    this.datosGeneralesForm.patchValue({
      reporte: consulta.reporteSise || consulta.reporteSac ? consulta.reporteSise || consulta.reporteSac : 'Desconocido',
      asegurado: consulta.nombreAsegurado ? consulta.nombreAsegurado : 'Desconocido',
      poliza: consulta.poliza ? consulta.poliza : 'Desconocido',
      fechaOcurrido: consulta.fechaOcurrido ? consulta.fechaOcurrido : 'Desconocido',
      inciso: consulta.inciso || 'Desconocido',
      estatusCorto: consulta.estatusCorto || poliza.body.poliza.estatusCorto || 'Desconocido',
    });

    this.datosVehiculoForm.patchValue({
      marca: vehiculoInfo.marca   ? vehiculoInfo.marca : 'Desconocido',
      modelo: vehiculoInfo.modelo ? vehiculoInfo.modelo : 'Desconocido',
      color: vehiculoInfo.color   ? vehiculoInfo.color : 'Desconocido',
      placa: vehiculoInfo.placas  ? vehiculoInfo.placas : 'Desconocido',
      serie: vehiculoInfo.serie   ? vehiculoInfo.serie : 'Desconocido',
    });

    this.datosPolizaForm.patchValue({
      vigencia: poliza.body.poliza.fechaInicioVigencia && poliza.body.poliza.fechaTerminoVigencia ?
        `${new Date(poliza.body.poliza.fechaInicioVigencia).toLocaleDateString('es-MX') } - ${ new Date(poliza.body.poliza.fechaTerminoVigencia).toLocaleDateString('es-MX')}` :
        'Desconocido',
      fechaEmision: poliza.body.poliza.fechaEmision ? new Date(poliza.body.poliza.fechaEmision).toLocaleDateString('es-MX') : 'Desconocido',
      cobertura: consulta.gcCoberturasAfectadas ? consulta.gcCoberturasAfectadas : 'Desconocido',
      condicionGeneral:
        poliza.body.poliza.condicionesGenerales ? poliza.body.poliza.condicionesGenerales : 'Desconocido',
      estatus: poliza.body.poliza.estatus ? poliza.body.poliza.estatus : 'Desconocido',
    });

    this.datosGestionForm.patchValue({
      quienReporto: consulta.quienReporto ? consulta.quienReporto : 'Desconocido',
      gestion: consulta.usuarioGestionCobranza ? consulta.usuarioGestionCobranza : 'Desconocido',
      oficina: consulta.oficina ? consulta.oficina : 'Desconocido',
      servicio: consulta.servicio ? consulta.servicio : 'Desconocido',
      agente: consulta.agente ? consulta.agente : 'Desconocido',
      telefonoAsegurado: consulta.telefonoUno ? consulta.telefonoUno : 'Desconocido',
    });

    this.cobranzaForm.patchValue({
      cobranzaProcede: consulta.gcProcede,
      cuentaCobertura: consulta.gcTieneCobertura,
      costoNA: consulta.gcCostoNa,
      personaAutorizo: consulta.gcQuienAutoriza,
      responsableAutorizacion: responsableEncontrado || null,
      coberturasAfectadas: consulta.gcCoberturasAfectadas || 'Asistencia Vial',
      correoComercial: correoComercialHas64
        ? consulta.gcCorreoComercial.split('@')[0]
        : consulta.gcCorreoComercial,
      correoCabina: correoCabinaHas64
        ? consulta.gcCorreoCabina.split('@')[0]
        : consulta.gcCorreoCabina,
      correoGerente: correoGerenteHas64
        ? consulta.gcCorreoGerente.split('@')[0]
        : consulta.gcCorreoGerente,
      motivoAutorizacion: motivoEncontrado || null,
      concepto: conceptoEncontrado || null,
      comentarios: consulta.gcComentarios || 'Sin comentarios',
    });
    this.idControl.patchValue({
      motivo: motivoSiniestroEncontrado?.motivo || '',
      idMotivo: motivoSiniestroEncontrado?.idMotivo || '',
      id: motivoSiniestroEncontrado?.id || 0,
    });

    this.cobranzaForm.markAsDirty();
    this.idControl.markAsDirty();
    this.setupFormValidation();
  }

  updateGestion() {
    const infoFormulario = this.cobranzaForm.value;
    const infoDatosConsulta = this.dataConsulta[0];
    const dataToUpdate: InfoUpdate = {
      gestionId: infoDatosConsulta.gestionId,
      gcFechaRegistro: infoDatosConsulta.gcFechaRegistro,
      gcProcede: infoFormulario.cobranzaProcede || '',
      gcTieneCobertura: infoFormulario.cuentaCobertura || '',
      gcQuienAutoriza: infoFormulario.personaAutorizo ?  infoFormulario.personaAutorizo?.toUpperCase() : '',
      gcResponsable: infoFormulario.responsableAutorizacion?.responsable || '',
      gcCoberturasAfectadas: infoFormulario.coberturasAfectadas ? infoFormulario.coberturasAfectadas?.toUpperCase() : '',
      gcMotivo: infoFormulario.motivoAutorizacion?.motivo || '',
      gcMotivoId: infoFormulario.motivoAutorizacion?.id || 0,
      gcMotivoSiniestro: this.idControl.value?.motivo || '',
      gcConceptoId: infoFormulario.concepto?.id || 0,
      gcConcepto: infoFormulario.concepto?.concepto || '',
      gcCorreoGerente: infoFormulario.correoGerente ? infoFormulario.correoGerente.toUpperCase() + '@QUALITAS.COM' : '',
      gcCorreoComercial: infoFormulario.correoComercial ? infoFormulario.correoComercial.toUpperCase() + '@QUALITAS.COM' : '',
      gcCorreoCabina: infoFormulario.correoCabina ? infoFormulario.correoCabina.toUpperCase() + '@QUALITAS.COM' : '',
      gcComentarios: infoFormulario.comentarios ? infoFormulario.comentarios.toUpperCase() : '',
      gcCostoNa: infoFormulario.costoNA || '',
      gcUsuario: infoDatosConsulta.usuarioGestionCobranza,
      gcResponsableId: infoFormulario.responsableAutorizacion?.id || 0,
      gcAsignacionId: infoDatosConsulta.gcAsignacionId,
      gcReporteId: infoDatosConsulta.reporteId,
      reporteId: infoDatosConsulta.reporteId,
    };

    this.consultaService.updateGestionCobranza(dataToUpdate).subscribe({
      next: (response) => {
        this.snackBar.open('Actualizacion exitosa', 'Cerrar', {
          duration: 4000,
          panelClass: ['success-snackbar', 'custom-snackbar'],
          verticalPosition: 'top',
          horizontalPosition: 'end'
        });
        console.log('Actualización exitosa', response);
        this.inputRef.nativeElement.value = '';
        this.cobranzaForm.reset();
        this.datosGestionForm.reset();
        this.datosPolizaForm.reset();
        this.datosVehiculoForm.reset();
        this.datosGeneralesForm.reset();

      },
      error: (error) => {
        this.inputRef.nativeElement.value = '';
        this.cobranzaForm.reset();
        this.datosGestionForm.reset();
        this.datosPolizaForm.reset();
        this.datosVehiculoForm.reset();
        this.datosGeneralesForm.reset();
        this.snackBar.open('No se pudo completar la accion', 'Cerrar', {
              duration: 4000,
              panelClass: ['error-snackbar', 'custom-snackbar'],
              verticalPosition: 'top',
              horizontalPosition: 'end'
            });
        console.error('Error al actualizar la gestión', error);
      },
    });
  }

  private setupFormValidation(): void {
    if (
      this.consultaData.estatusCorto === 'REVISAR' ||
      this.consultaData.estatusCorto === 'NO PROCEDE' ||
      this.consultaData.estatusCorto === 'SIN POLIZA'
    ) {
      type FormState = {
        procede: string;
        cobertura: string;
      };

      combineLatest([
        this.cobranzaForm
          .get('cobranzaProcede')!
          .valueChanges.pipe(startWith('')),
        this.cobranzaForm
          .get('cuentaCobertura')!
          .valueChanges.pipe(startWith('')),
      ])
        .pipe(
          map(
            ([procede, cobertura]: [
              string | null,
              string | null
            ]): FormState => ({
              procede: procede || '',
              cobertura: cobertura || '',
            })
          ),
          distinctUntilChanged(
            (prev: FormState, curr: FormState) =>
              prev.procede === curr.procede && prev.cobertura === curr.cobertura
          )
        )
        .subscribe((state: FormState) => {
          this.updateFormControlsState(state.procede, state.cobertura);
        });
    }
  }
  private updateFormControlsState(
    cobranzaProcede: string,
    cuentaCobertura: string
  ): void {
    this.hasNegativeResponse =
      cobranzaProcede === 'NO' || cuentaCobertura === 'NO';
    this.bothPositive = cobranzaProcede === 'SI' && cuentaCobertura === 'SI';

    this.isNoProcede = this.consultaData?.estatusCorto === 'NO PROCEDE';
    this.isSinPoliza = this.consultaData?.estatusCorto === 'SIN POLIZA';

    Object.keys(this.cobranzaForm.controls).forEach((key) => {
      const control = this.cobranzaForm.get(key);
      if (!control) return;

      // No realizar cambios en los radio buttons
      if (key === 'cobranzaProcede' || key === 'cuentaCobertura') {
        return;
      }

      const currentlyDisabled = control.disabled;
      let shouldBeDisabled = false;

      if (this.isNoProcede || this.isSinPoliza) {
        // En NO PROCEDE, la lógica es similar pero incluye el campo concepto
        if (this.hasNegativeResponse) {
          // Solo habilitamos costoNA, motivoAutorizacion y concepto
          shouldBeDisabled = !(
            key === 'costoNA' ||
            key === 'motivoAutorizacion' ||
            key === 'concepto'
          );
        } else if (this.bothPositive) {
          // Solo deshabilitamos costoNA
          shouldBeDisabled = key === 'costoNA';
        }
      } else {
        // Lógica original para REVISAR
        if (this.hasNegativeResponse) {
          // Solo habilitamos costoNA y motivoAutorizacion
          shouldBeDisabled = !(
            key === 'costoNA' || key === 'motivoAutorizacion'
          );
        } else if (this.bothPositive) {
          // Solo deshabilitamos costoNA
          shouldBeDisabled = key === 'costoNA';
        }
      }

      // Solo cambiar el estado si es necesario
      if (currentlyDisabled !== shouldBeDisabled) {
        if (shouldBeDisabled) {
          if (this.hasNegativeResponse) {
            // Si estamos cambiando a una respuesta negativa, limpiamos el valor
            switch (key) {
              case 'personaAutorizo':
              case 'coberturasAfectadas':
              case 'correoComercial':
              case 'correoCabina':
              case 'correoGerente':
              case 'comentarios':
                control.setValue('', { emitEvent: false });
                break;
              case 'responsableAutorizacion':
              case 'concepto':
                control.setValue(null, { emitEvent: false });
                break;
            }
          }
          if (!this.hasNegativeResponse) {
            switch (key) {
              case 'costoNA':
                control.setValue('', { emitEvent: false });
                break;
            }
          }
          // Al deshabilitar un campo, también limpiamos su valor
          control.disable({ emitEvent: false });
          if (this.hasNegativeResponse) {
            // Si estamos cambiando a una respuesta negativa, limpiamos el valor
            switch (key) {
              case 'personaAutorizo':
              case 'coberturasAfectadas':
              case 'correoComercial':
              case 'correoCabina':
              case 'correoGerente':
              case 'comentarios':
                control.setValue('', { emitEvent: false });
                break;
              case 'responsableAutorizacion':
              case 'concepto':
                control.setValue(null, { emitEvent: false });
                break;
            }
          }
        } else {
          control.enable({ emitEvent: false });
          if (key === 'concepto' && (!this.isNoProcede || !this.isSinPoliza)) {
            const motivoAutorizacionValue =
              this.cobranzaForm.get('motivoAutorizacion')?.value;
            if (motivoAutorizacionValue?.id === 14) {
              control.disable({ emitEvent: false });
              control.setValue(null, { emitEvent: false });
            }
          }
        }
      }
    });

    // Asegurar que idControl siempre esté habilitado
    this.idControl.enable();
  }
}
