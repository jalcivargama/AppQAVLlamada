import { Responsables } from './../../interfaces/responsableCatalog.interface';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, effect,  ElementRef,  inject, Input, OnInit,  QueryList,  signal, ViewChild, ViewChildren,  } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatAutocompleteModule, MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatRadioButton, MatRadioModule} from '@angular/material/radio';
import { ReactiveFormsModule, FormBuilder, Validators, FormControl } from '@angular/forms';
import { SignalEventsService } from '../../services/SignalEvents.service';
import { CatalogInformationService } from '../../services/catalogInformation.service';
import { MatSelect, MatSelectModule } from '@angular/material/select';

import { Motivos } from '../../interfaces/motivosCatalog.interface';
import { Conceptos } from '../../interfaces/conceptoCatalog.interface';
import { BehaviorSubject, combineLatest, distinctUntilChanged, map, Observable, startWith } from 'rxjs';
import { CommonModule } from '@angular/common';
import { EnterNavigationDirective } from '../../directives/EnterNavigationDirective.directive';
import { dataSortedMonitor } from '../../interfaces/reporteDataSortedMonitor.interface';
import { Body } from '../../interfaces/motivoNoSiniestro.interface';
import { AuthService } from '../../../../services/auth.service';
import { Payload } from '../../interfaces/payload.interface';
import { ReporteService } from '../../services/reporte.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { PermisosPerfilService } from '../../../../services/permisosPerfil.service';
import { validateSpecialsCharacters } from '../../../../shared/utils';
import { MatDialog } from '@angular/material/dialog';
import { DocumentsDialogComponent } from '../documentsDialog/documentsDialog.component';
import { BitacoraModalComponent } from '../bitacoraModal/bitacoraModal.component';
import { CambioPolizaComponent } from '../cambioPoliza/cambioPoliza.component';
import { BodyCar } from '../../interfaces/dataCar.interface';
import { ConfirmComponent } from '../../../report/dialogs/confirm/confirm.component';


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
  selector: 'app-form-cobranza',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatRadioModule,
    MatInputModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatSelect,
    EnterNavigationDirective,
    MatSnackBarModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './formCobranza.component.html',
  styleUrl: './formCobranza.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormCobranzaComponent implements OnInit {
  @Input() reportData: dataSortedMonitor | undefined;
  @Input() carInfo: BodyCar[] | undefined;
  @Input() polizaInfo: any | undefined;
  @ViewChild('coberturasField') coberturasField!: ElementRef<HTMLInputElement>;
  @ViewChildren('costoField') costoRadios!: QueryList<MatRadioButton>;
  @ViewChild('motivosField') motivosField!: ElementRef<HTMLInputElement>;
  @ViewChild('comentariosField')
  comentariosField!: ElementRef<HTMLInputElement>;
  private fields: Record<string, any> = {};

  private _snackBar = inject(MatSnackBar);
  private catalogService = inject(CatalogInformationService);
  private reportService = inject(ReporteService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private permisosService = inject(PermisosPerfilService);

  private dialog = inject(MatDialog);
  private isValid: boolean = false;
  private hasNegativeResponse: boolean = false;
  private bothPositive: boolean = false;
  private isNoProcede: boolean = false;
  private isSinPoliza: boolean = false;
  private isProcede: boolean = false;
  public uploadedFiles: File[] = [];
  public puedeCrear = true;

  private userSession = this.authService.userData();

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

  private motivosNoSiniestroData = new BehaviorSubject<Body[]>([]);

  private formBuilder = inject(FormBuilder);
  private signalEventService = inject(SignalEventsService);

  public cobranzaForm = this.formBuilder.group<{
    [K in keyof FormFields]: FormControl<FormFields[K] | null>;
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
  motivosOriginales: Motivos = {msg: '', body: []};

  constructor() {
    effect(
      () => {
        if (this.signalEventService.resetFormSignal()) {
          this.cobranzaForm.reset();
          this.idControl.reset();
          this.selectedDescription = '';
        }

        if (this.signalEventService.enviarlFormularioSignal()) {
          console.log('Formulario enviado, poliza: ', this.reportData?.poliza);
          //Aqui mando a llamar la funcion para guardar la informacion del formulario con el id de la poliza en reportData
          this.enviarFormulario(this.reportData, this.idControl.value);
        }
        if (this.signalEventService.abrirModalDocumentosSignal()) {
          console.log('Abrir modal de docs');
          const hasBothEmails = this.cobranzaForm.get('correoComercial')?.value !== '' && this.cobranzaForm.get('correoCabina')?.value !== ''
          if(hasBothEmails){
            const dialogRef = this.dialog.open(DocumentsDialogComponent, {
              data: this.cobranzaForm.value,
            width: '50%',
            maxWidth: '850px',
            disableClose: true,
          });
          dialogRef.afterClosed().subscribe((result) => {
            console.log('El modal de documentos se ha cerrado', result);
            if (result) {
              this.signalEventService.updateCorreFormValid(false);
              this.cdr.detectChanges();
              this.cobranzaForm.disable();
              this.idControl.disable();
              console.log('Formulario enviado con éxito');
            } else {
              console.log('El usuario canceló el envío del formulario');
              this.signalEventService.updateCorreFormValid(true);
            }
          });
        }else{
          const confirmDialog = this.dialog.open(ConfirmComponent,{
            data: {
            titulo: 'Datos Requeridos',
            descripcion: 'Correo Cabina y Correo Comercial vacios.',
            tipo: 'any',
            botones: ['Entendido']
          },
          disableClose: true
          })
          confirmDialog.afterClosed().subscribe( result => {
            console.log(result)
          })
        }
        }
        if (this.signalEventService.abrirModalBitacoraSignal()) {
          const reporteID = this.reportData?.reporteId;
          const beneficioID = this.reportData?.beneficioId;
          const usuario = this.userSession.sub;
          console.log(
            'Abrir modal de bitacora',
            reporteID,
            usuario,
            beneficioID
          );
          const dialogRef = this.dialog.open(BitacoraModalComponent, {
            data: {
              reporteID,
              usuario,
              beneficioID,
            },
            width: '50%',
            maxWidth: '850px',
            disableClose: true,
          });
          dialogRef.afterClosed().subscribe((result) => {});
        }

        if (this.signalEventService.abrirModalCambioPolizaSignal()) {
          const dialogRef = this.dialog.open(CambioPolizaComponent, {
            data: {
              reportData: this.reportData,
              carInfo: this.carInfo,
              polizaInfo: this.polizaInfo,
            },
            width: '80%',
            maxWidth: '850px',
            disableClose: true,
          });
          dialogRef.afterClosed().subscribe((result) => {
            console.log('El modal de cambio de poliza se ha cerrado', result);
          })
        }
        // Combinar los cambios de estado de ambos formularios
        combineLatest([
          this.cobranzaForm.statusChanges,
          this.idControl.statusChanges
        ]).pipe(
          distinctUntilChanged((prev, curr) =>
            prev[0] === curr[0] && prev[1] === curr[1]
          )
        ).subscribe(([formStatus, idStatus]) => {
          console.log('Formulario de cobranza:', formStatus);
          console.log('ID Control:', idStatus);

          this.isValid = this.cobranzaForm.valid && this.idControl.valid;
          if(this.hasNegativeResponse && this.isValid){
            this.signalEventService.updateFormValid(true);
          }
        });
      },
      { allowSignalWrites: true }
    );
  }

  ngOnInit(): void {
    console.log('Status del reporte:', this.reportData?.estatusCorto);
    this.setupFormValidation();
    this.loadCatalogData();
  }

  private setupFormValidation(): void {
    if (
      this.reportData?.estatusCorto === 'REVISAR' ||
      this.reportData?.estatusCorto === 'NO PROCEDE'||
      this.reportData?.estatusCorto === 'SIN POLIZA' ||
      this.reportData?.estatusCorto === 'PROCEDE'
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

    this.isNoProcede = this.reportData?.estatusCorto === 'NO PROCEDE';
    this.isSinPoliza = this.reportData?.estatusCorto === 'SIN POLIZA';
    this.isProcede = this.reportData?.estatusCorto === 'PROCEDE';

    Object.keys(this.cobranzaForm.controls).forEach((key) => {
      const control = this.cobranzaForm.get(key);
      if (!control) return;

      // No realizar cambios en los radio buttons
      if (key === 'cobranzaProcede' || key === 'cuentaCobertura') {
        return;
      }

      const currentlyDisabled = control.disabled;
      let shouldBeDisabled = false;

      if (this.isNoProcede || this.isSinPoliza || this.isProcede) {
        // En NO PROCEDE, la lógica es similar pero incluye el campo concepto
        if (this.hasNegativeResponse) {
          const clavesExcluidas = ['01', '02', '03', '04'];
          this.motivos().body = this.motivosOriginales.body.filter(
            (motivo) => !clavesExcluidas.includes(motivo.clave)
          );
          // Solo habilitamos costoNA, motivoAutorizacion y concepto
          shouldBeDisabled = !(
            key === 'costoNA' ||
            key === 'motivoAutorizacion' ||
            key === 'comentarios'
          );
          this.signalEventService.updateCorreFormValid(false);
        } else if (this.bothPositive) {
          // Solo deshabilitamos costoNA
          const clavesExcluidas = ['11', '12', '13', '14'];
          this.motivos().body = this.motivosOriginales.body.filter(
            (motivo) => !clavesExcluidas.includes(motivo.clave)
          );
          shouldBeDisabled = key === 'costoNA';
          this.signalEventService.updateCorreFormValid(true);
        }
      } else {
        // Lógica original para REVISAR
        if (this.hasNegativeResponse) {
          const clavesExcluidas = ['01', '02', '03', '04'];
          this.motivos().body = this.motivosOriginales.body.filter(
            (motivo) => !clavesExcluidas.includes(motivo.clave)
          );
          // Solo habilitamos costoNA y motivoAutorizacion
          shouldBeDisabled = !(
            key === 'costoNA' || key === 'motivoAutorizacion' ||key === 'comentarios'
          );
          this.signalEventService.updateCorreFormValid(false);
        } else if (this.bothPositive) {
          const clavesExcluidas = ['11', '12', '13', '14'];
          this.motivos().body = this.motivosOriginales.body.filter(
            (motivo) => !clavesExcluidas.includes(motivo.clave)
          );
          // Solo deshabilitamos costoNA
          shouldBeDisabled = key === 'costoNA';
          this.signalEventService.updateCorreFormValid(true);
        }
      }

      // Solo cambiar el estado si es necesario
      if (currentlyDisabled !== shouldBeDisabled) {
        if (shouldBeDisabled) {
          if (this.hasNegativeResponse) {
            const clavesExcluidas = ['01', '02', '03', '04'];
            this.motivos().body = this.motivosOriginales.body.filter(
              (motivo) => !clavesExcluidas.includes(motivo.clave)
            );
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
          if(!this.hasNegativeResponse){
            const clavesExcluidas = ['11', '12', '13', '14'];
            this.motivos().body = this.motivosOriginales.body.filter(
              (motivo) => !clavesExcluidas.includes(motivo.clave)
            );
            switch (key) {
              case 'costoNA':
                control.setValue('', { emitEvent: false });
                break;
            }
          }
          // Al deshabilitar un campo, también limpiamos su valor
          control.disable({ emitEvent: false });
          if (this.hasNegativeResponse) {
            const clavesExcluidas = ['01', '02', '03', '04'];
            this.motivos().body = this.motivosOriginales.body.filter(
              (motivo) => !clavesExcluidas.includes(motivo.clave)
            );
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
          if (key === 'concepto' && (!this.isNoProcede || !this.isSinPoliza || this.isProcede)) {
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

  private loadCatalogData(): void {
    this.catalogService.getResponsableAutorizacion().subscribe((body) => {
      this.responsables.set(body);
    });

    this.catalogService.getMotivoAutorizacion().subscribe((body) => {
      this.motivos.set(body);
      this.motivosOriginales = {
        msg: body.msg,
        body: [...body.body]
      };
    });

    this.catalogService.getMotivoNoSiniestro().subscribe((response) => {
      this.motivosNoSiniestroData.next(response.body);
    });

    this.puedeCrear = this.permisosService.puedeCrear(
      this.permisosService.getRutaActual()
    );
    console.log('Permiso para crear en Monitor Cobranza: ', this.puedeCrear);

    if (!this.puedeCrear) {
      this.cobranzaForm.disable();
      this.idControl.disable();
    }
  }

  ngAfterViewInit() {
    this.fields = {
      coberturasField: this.coberturasField,
      costoField: this.costoRadios,
      motivosField: this.motivosField,
    };
  }

  idControl = new FormControl<Body | null>(null); // Control requerido para el motivo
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

  onOptionSelected(event: MatAutocompleteSelectedEvent) {
    const selectedItem: Body = event.option.value; // Obtiene el objeto seleccionado
    this.selectedDescription = selectedItem.motivo; // Muestra el motivo en un label si es necesario
    this.idControl.setValue(selectedItem); // Guarda el objeto en el FormControl

    setTimeout(() => {
      this.comentariosField.nativeElement.focus();
    }, 0);
  }

  displayFn(item?: Body): string {
    return item ? `${item.idMotivo} | ${item.motivo}` : '';
  }

  updateEmail(controlName: string) {
    const control = this.cobranzaForm.get(controlName);
    if (control) {
      let value = control.value;

      // Eliminar cualquier @ ingresado accidentalmente
      value = value.replace(/[^a-zA-Z0-9._-]/g, '').replace(/@.*/, '').trim();

      control.setValue(value, { emitEvent: false });
    }
  }

  enviarFormulario(
    reportData: dataSortedMonitor | undefined,
    value: Body | null
  ) {
    const body: Payload = {
      fechaRegistro: new Date(),
      procede: this.cobranzaForm.get('cobranzaProcede')?.value ?? '',
      tieneCobertura: this.cobranzaForm.get('cuentaCobertura')?.value ?? '',
      quienAutoriza:
        this.cobranzaForm.get('personaAutorizo')?.value?.toUpperCase() ?? '',
      responsable:
        (
          this.cobranzaForm.get('responsableAutorizacion')?.value as {
            responsable: string;
          }
        )?.responsable ?? '',
      coberturasAfectadas:
        this.cobranzaForm.get('coberturasAfectadas')?.value?.toUpperCase() ??
        '',
      correoComercial: this.cobranzaForm.get('correoComercial')?.value ?? '',
      correoCabina: this.cobranzaForm.get('correoCabina')?.value ?? '',
      correoGerente: this.cobranzaForm.get('correoGerente')?.value ?? '',
      motivo:
        (
          this.cobranzaForm.get('motivoAutorizacion')?.value as {
            motivo: string;
          }
        )?.motivo ?? '',
      concepto: (
        this.cobranzaForm.get('concepto')?.value as { concepto: string }
      )?.concepto ?? '',
      costoNa: this.cobranzaForm.get('costoNA')?.value ?? '',
      motivoSiniestro: value?.motivo ?? '',
      comentarios:
        this.cobranzaForm.get('comentarios')?.value?.toUpperCase() ?? '',
      usuario: this.userSession.sub,
      responsableId: Number(
        this.cobranzaForm.get('responsableAutorizacion')?.value?.id ?? 0
      ),
      motivoId:
        Number(this.cobranzaForm.get('motivoAutorizacion')?.value?.id) ?? 0,
      conceptoId: Number(this.cobranzaForm.get('concepto')?.value?.id ?? 0),
      asignacionId: reportData?.asignacionId ?? 0,
      reporteId: reportData?.reporteId ?? 0,
    };

    body.correoComercial = `${body.correoComercial.toUpperCase()}@QUALITAS.COM.MX`;
    body.correoCabina = `${body.correoCabina.toUpperCase()}@QUALITAS.COM.MX`;
    body.correoGerente = `${body.correoGerente.toUpperCase()}@QUALITAS.COM.MX`;

    this.reportService.postFormularioCobranza(body).subscribe({
      next: (response) => {
        this.dialog.closeAll();
        console.log('Formulario enviado:', response);
        this.openSnackBar('Formulario enviado con éxito', 'Cerrar', 'success-snackbar');
        this.signalEventService.cancelarFormulario();
      },
      error: (error) => {
        console.error('Error al enviar el formulario:', error);
        this.openSnackBar('Error al enviar el formulario', 'Cerrar', 'error-snackbar');
      },
    });
  }

  openSnackBar(msg: string, act: string, style:string) {
    this._snackBar.open(msg, act, {
      horizontalPosition: 'end',
      verticalPosition: 'top',
      duration: 4000,
      panelClass: [style, 'custom-snackbar']
    });
  }

  cancelarFormulario() {

  }

  limpiarFormulario() {
    this.cobranzaForm.reset();
    this.idControl.reset();
    this.selectedDescription = '';
  }
  guardarFormulario() {
    this.enviarFormulario(this.reportData, this.idControl.value);
  }

  closeMenu(event: any, field: string) {
    event.source.close();
      if (field === 'costoField') {
        const clave = this.cobranzaForm.get('motivoAutorizacion')?.value?.id;
        if (clave !== 14 && typeof clave === 'number') {
          this.cobranzaForm.get('concepto')?.enable();
          this.catalogService
            .getConcepto(String(clave))
            .subscribe((response) => {
              this.conceptos.set(response);
            });
            // this.signalEventService.updateFormValid(false);
            // this.signalEventService.updateCorreFormValid(true);
            if(!this.hasNegativeResponse){
              this.signalEventService.updateFormValid(false);
              this.signalEventService.updateCorreFormValid(true);
            }
            if(this.hasNegativeResponse && this.isValid){
              this.signalEventService.updateFormValid(true);
              this.signalEventService.updateCorreFormValid(false);

            }

        } else {
          this.conceptos.set({
            msg: '',
            body: [],
          });
          this.cobranzaForm.get('concepto')?.disable();
          this.signalEventService.updateCorreFormValid(false);
          this.signalEventService.updateFormValid(true);
        }
      }
      // Si el campo es el grupo de radio buttons, enfocamos el primero
      const firstRadio = this.costoRadios?.first;
      if (firstRadio) {
        firstRadio.focus();
      }
  }

  validateSpecialsCharacters(event: KeyboardEvent) {
    validateSpecialsCharacters(event);
  }

  removeFile(fileToRemove: File): void {
    this.uploadedFiles = this.uploadedFiles.filter(
      (file) => file !== fileToRemove
    );
    this.signalEventService.setUploadedFiles(this.uploadedFiles);
  }
}
