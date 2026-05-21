import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Inject, inject, OnInit, QueryList, signal, ViewChild, ViewChildren } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTabGroup, MatTabsModule } from '@angular/material/tabs';
import { ReportService } from '../../../../services/report.service';
import { BodyCuestionario, Clasificacion } from '../../../../interfaces/cuestionario.interface';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatRadioButton, MatRadioModule } from '@angular/material/radio';
import { MatCheckbox, MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CheckboxNavigationDirective } from './directives/CheckboxNavigation.directive';
import { ConfirmComponent } from '../confirm/confirm.component';

@Component({
  selector: 'app-survey-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    MatTabsModule,
    MatIconModule,
    MatFormFieldModule,
    MatRadioModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatInputModule,
    MatOptionModule,
    ReactiveFormsModule,
    CheckboxNavigationDirective
  ],
  templateUrl: './survey-modal.component.html',
  styleUrl: './survey-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SurveyModalComponent implements OnInit, AfterViewInit {
  selectedTabIndex = 0;
  focusedOptionIndex = 0;
  public ultimaPregunta: boolean = false;
  public preguntaLista = signal<boolean>(false);
  private surveModalRef = inject(MatDialogRef<SurveyModalComponent>);

  @ViewChildren('optionField') optionField!: QueryList<ElementRef>;
  @ViewChildren('checkboxOptions') checkboxOptions!: QueryList<MatCheckbox>;
  @ViewChildren('radiosOptions') radioOptions!: QueryList<MatRadioButton>;
  @ViewChild('buttonTerminar') buttonTerminar!: MatButton;

  private formBuilder = inject(FormBuilder);
  private reportService = inject(ReportService);
  private _snackBar = inject(MatSnackBar);
  private tipoCuestionario: string = ''
  private idMunicipio: string = ''
  public preguntas = signal<BodyCuestionario[]>([]);
  public visiblePreguntas: BodyCuestionario[] = [];

  private accionInvalida: boolean = false;
  formCuestionario = this.formBuilder.group({});
  accionInvalidaMax: boolean = false;
  DEFAULT_MAX = 20;
  maxCaracteresPorPregunta = new Map<string, number>([
    ['¿Qué tipo de falla mecánica se ha dado?',40],
    ['¿Qué tipo de unidad es?', 40],
    ['¿Quién entrega la unidad?', 30],
    ['¿Quién recibe la unidad?', 30],
    ['¿Me puede indicar las características de la adaptación?', 20],
    ['¿Cuántos remolques lleva?', 20],
    ['¿El vehículo es de gasolina, diesel o eléctrico?', 20],
    ['Especifique el tipo de carga.', 35],
    ['Especifique el peso de la carga.', 35],
    ['¿En caso de excedente de costo por distancia quién puede autorizar el pago?', 50],
    ['En caso de excedente de costo por distancia, ¿quién puede autorizar el pago?', 50],
    ['Observaciones', 250]
  ]);
  constructor(@Inject(MAT_DIALOG_DATA) public data: any, private cdr: ChangeDetectorRef, public dialog: MatDialog) {
    this.tipoCuestionario = data.tipoCuestionario;
    this.idMunicipio = data.idMunicipio;
  }

  ngOnInit(): void {
    if (this.isValidData()) {
      this.getPreguntas();
    } else {
      const confirmRef = this.dialog.open(ConfirmComponent, {
        data: {
          titulo: 'Información',
          descripcion: 'No se ha podido cargar el cuestionario, verifique que tonelaje o municipio sean validos e intente de nuevo.',
          tipo: 'info',
          botones: ['Entendido']
        },
        panelClass: 'caution',
        disableClose: true
      });
      confirmRef.afterClosed().subscribe(result => {
        if (result) {
          this.surveModalRef.close(-1);
        }
      });
    }
  }

  ngAfterViewInit(): void {
    if (this.tipoCuestionario) {
      setTimeout(() => this.focusFirstOption(), 500);
    }
  }

  onTabChange(index: number): void {
    this.selectedTabIndex = index;
    this.focusedOptionIndex = 0;
    setTimeout(() => {
      this.focusFirstOption();
    }, 1000)
  }

  private isValidData(): boolean {
    return (
      this.tipoCuestionario !== null &&
      this.tipoCuestionario !== undefined &&
      this.idMunicipio !== null &&
      this.idMunicipio !== undefined
    );
  }

  getPreguntas(): void {
    this.reportService.getCuestionario(this.tipoCuestionario, this.idMunicipio).subscribe({
      next: (response) => {
        const data = response.body;
        console.log(data)
        if (data && data.length > 0) {
          this.preguntas.set(data);
          this.visiblePreguntas = [data[0]];
          for (const pregunta of data) {
            if (pregunta.tipoPregunta === 'M') {
              // Pregunta múltiple: inicializa con arreglo vacío
              this.formCuestionario.addControl(pregunta.idPregunta, this.formBuilder.control([]));
              // Si tiene opción "OTRO", agregar también el campo de texto
              if (pregunta.catResp?.some(op => op.descripcion === 'OTRO')) {
                this.formCuestionario.addControl(pregunta.idPregunta + '_otro', this.formBuilder.control(''));
              }
            } else {
              // Pregunta cerrada o abierta: inicializa con string vacío
              this.formCuestionario.addControl(pregunta.idPregunta, this.formBuilder.control(''));
              // Si tiene opción "OTRO", agregar también el campo de texto
              if (pregunta.catResp?.some(op => op.descripcion === 'OTRO')) {
                this.formCuestionario.addControl(pregunta.idPregunta + '_otro', this.formBuilder.control(''));
              }
            }
          }
        }else{
          const confirmRef = this.dialog.open(ConfirmComponent, {
            data: {
              titulo: 'Información',
              descripcion: 'Error al cargar el cuestionario, ubicación no válida.',
              tipo: 'info',
              botones: ['Entendido']
            },
            panelClass: 'caution',
            disableClose: true
            });
            confirmRef.afterClosed().subscribe(result => {
              if(result) {
                this.surveModalRef.close(100);
              }
            });
        }
        this.preguntaLista.set(true);
        setTimeout(() => {
          this.focusFirstOption();
        })
      },
      error: (err) => {
        console.log(err);
        this.openSnackBar('Error al cargar el cuestionario, intente nuevamente más tarde', 'Cerrar', 5000, 'error-snackbar');
        this.surveModalRef.close(-1);
      },
    });
  }

  guardarCuestionario(): void {
    const todasPreguntas = this.preguntas();
    const respuestasFormulario: { [key: string]: any } = this.formCuestionario.value;
    const ultimaPregunta = todasPreguntas.find(p => p.idPregunta === this.visiblePreguntas[this.visiblePreguntas.length - 1].idPregunta);
    const ultimaRespuesta = respuestasFormulario[ultimaPregunta?.idPregunta || ''];

    if(ultimaRespuesta.length > 250){
      this.openSnackBar('Limite de caracteres excedido en la última pregunta ( ' + ultimaRespuesta.length + ' actuales / 250 permitidos )', 'Cerrar', 4000, 'info-snackbar');
      return;
    }

    const payload = Object.entries(respuestasFormulario).reduce((acc, [idPregunta, valor]) => {
      if (idPregunta.endsWith('_otro')) return acc;

      const pregunta = todasPreguntas.find(p => p.idPregunta === idPregunta);
      if (!pregunta) return acc;

      const payloadItem: any = {
        idPregunta,
        textoPregunta: pregunta.pregunta,
        tipo: pregunta.tipo,
        tipoPregunta: pregunta.tipoPregunta,
        clasificacion: pregunta.clasificacion,
        catRespuestas: pregunta.catResp,
        alias: pregunta.alias,
        requerida: pregunta.requerida,
        idSiguenteNonulaMayorCero: pregunta.idSiguenteNonulaMayorCero,
        idSiguenteNulaCero: pregunta.idSiguenteNulaCero,
        idCatalogo: '',
        descripcion: '',
        respuestas: []
      };

      const textoOtro = respuestasFormulario[`${idPregunta}_otro`] || '';

      if (pregunta.tipoPregunta === 'M' && Array.isArray(valor)) {
        const seleccion = valor.map((id: string) => {
          const opcion = pregunta.catResp.find(c => c.id === id);
          return opcion ? { id: opcion.id, descripcion: opcion.descripcion } : null;
        }).filter(r => r !== null); // Elimina nulos
        // Revisamos si una de las opciones es OTRO
        const opcionOtro = seleccion.find(op => op.descripcion === 'OTRO');
        if (opcionOtro && seleccion.length === 1 && textoOtro.trim() !== '') {
          // Si solo se seleccionó OTRO y hay texto, lo ponemos en `descripcion`
          payloadItem.descripcion = textoOtro.trim().toUpperCase();
          payloadItem.respuestas = [opcionOtro]; // Solo OTRO en respuestas
        } else {
          payloadItem.respuestas = seleccion;
          // Y dejamos descripcion vacío si no aplica
          payloadItem.descripcion = textoOtro !== '' ? textoOtro.trim().toUpperCase() : '';
        }
      }
      else if (pregunta.tipoPregunta === 'C') {
        // Pregunta cerrada (única)
        const opcion = pregunta.catResp.find(c => c.id === valor);
        payloadItem.idCatalogo = valor;

        if (opcion?.descripcion === 'OTRO' && textoOtro.trim() !== '') {
          payloadItem.descripcion = `${textoOtro.toUpperCase().trim()}`;
        } else {
          payloadItem.descripcion = opcion?.descripcion || '';
        }
      } else if (pregunta.tipoPregunta === 'A') {
        // Pregunta abierta
        payloadItem.descripcion = valor.toUpperCase().trim();
      }

      acc.push(payloadItem);
      return acc;
    }, [] as any[]);

    localStorage.setItem('preguntas', JSON.stringify(payload));
    this.surveModalRef.close(payload);
    console.log(payload);
  }


  actualizarVisibilidad(idPregunta: string): void {
    this.preguntaLista.set(false);
    const todas = this.preguntas();
    const indexStart = this.visiblePreguntas.findIndex(p => p.idPregunta === idPregunta);
    const respuesta = this.formCuestionario.get(idPregunta)?.value;
    const preguntaActual = todas.find(p => p.idPregunta === idPregunta);
    const isRequired = preguntaActual?.requerida === 'S';
    const respuestaOtro = this.formCuestionario.get(`${idPregunta}_otro`)?.value as unknown as string || '';
    const respuestaLength = preguntaActual?.tipoPregunta === 'A' ? respuesta.length : respuestaOtro.length > 0 ? respuestaOtro.length : 0;
    const maxCaracteres = this.maxCaracteresPorPregunta.get(preguntaActual?.pregunta.trim() ?? '') ?? this.DEFAULT_MAX;


    console.log('Respuesta actual:', respuesta, 'Respuesta OTRO:', respuestaOtro, 'Longitud de la respuesta:', respuestaLength, 'Máximo permitido:', maxCaracteres);
    // Validación: si es pregunta requerida
    const noTieneRespuesta = respuesta === null || respuesta === '' || respuesta.length === 0;
    this.accionInvalida = isRequired && noTieneRespuesta;
    if (isRequired && noTieneRespuesta) {
      this.preguntaLista.set(true);
      console.warn('Pregunta requerida sin respuesta, no se puede avanzar.');
      this.openSnackBar('Pregunta requerida sin respuesta, no se puede avanzar.', 'Cerrar', 4000, 'info-snackbar');
      return; // Detiene la lógica si no hay respuesta válida
    }
    if(respuestaLength > maxCaracteres){
      this.accionInvalidaMax = true;
      this.preguntaLista.set(true);
      this.openSnackBar('Limite de caracteres excedido ( ' + respuestaLength + ' actuales / ' + maxCaracteres + ' permitidos )', 'Cerrar', 4000, 'info-snackbar');
      return; // Detiene la lógica si la respuesta es demasiado larga
    }else{
      this.accionInvalidaMax = false;
    }

    if (idPregunta === todas.length.toString()) {
      this.ultimaPregunta = true;
      this.preguntaLista.set(true);
      setTimeout(() => {
        this.buttonTerminar._elementRef.nativeElement.focus();
      }, 0)
      return;
    }


    // Quitar preguntas posteriores si retrocedió
    if (indexStart === -1) return;
    this.visiblePreguntas = this.visiblePreguntas.slice(0, indexStart + 1);

    //Buscar la siguiente pregunta en base a la respuesta
    if (!preguntaActual) return;
    const siguienteId = respuesta === '0' || respuesta <= '0'
      ? preguntaActual.idSiguenteNulaCero
      : preguntaActual.idSiguenteNonulaMayorCero;

    const siguientePregunta = todas.find(p => p.idPregunta === siguienteId);

    //Evitar duplicar la pregunta si ya está visible y agregar la siguiente
    if (siguientePregunta && !this.visiblePreguntas.find(p => p.idPregunta === siguienteId)) {
      setTimeout(() => {
        this.visiblePreguntas.push(siguientePregunta);
        this.cdr.detectChanges();
        setTimeout(() => {
          this.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
          this.preguntaLista.set(true);
          setTimeout(() => {
            this.focusFirstOption();
          }, 50)
        }, 150)
      }, 500);
    }
  }

  openSnackBar(msg: string, act: string, duration: number, style: string) {
    this._snackBar.open(msg, act, {
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      duration: duration,
      panelClass: [style, 'custom-snackbar']
    });
  }

  isOpcionOtroSeleccionada(idPregunta: string): boolean {
    const pregunta = this.preguntas().find(p => p.idPregunta === idPregunta);
    const valor = this.formCuestionario.get(idPregunta)?.value;

    if (!pregunta || !valor) return false;

    if (Array.isArray(valor)) {
      // múltiple
      return valor.some((id: string) => {
        const opcion = pregunta.catResp.find(c => c.id === id);
        return opcion?.descripcion === 'OTRO';
      });
    } else {
      // cerrada
      const opcion = pregunta.catResp.find(c => c.id === valor);
      return opcion?.descripcion === 'OTRO';
    }
  }

  getCheckboxControl(idPregunta: string, cat: any): FormControl {
    const respuestas = this.formCuestionario.get(idPregunta)?.value || [];
    const isChecked = respuestas.includes(`${cat.id}`);
    return new FormControl(isChecked);
  }

  onCheckboxChange(idPregunta: string, cat: any, checked: boolean): void {
    const control = this.formCuestionario.get(idPregunta);
    const value = `${cat.id}`;
    let respuestas = control?.value || [];

    if (checked) {
      respuestas.push(value);
    } else {
      respuestas = respuestas.filter((v: string) => v !== value);
    }

    control?.setValue(respuestas);
    control?.markAsDirty();
  }

  onKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowRight':
        if (this.accionInvalida) {
          return;
        }
        if (this.selectedTabIndex < this.preguntas().length - 1) {
          this.selectedTabIndex++;
          this.focusedOptionIndex = 0;
        }
        event.preventDefault();
        break;

      case 'ArrowLeft':
        if (this.accionInvalida) {
          return;
        }
        if (this.selectedTabIndex > 0) {
          this.selectedTabIndex--;
          this.focusedOptionIndex = 0;
        }
        event.preventDefault();
        break;
    }
  }

  focusFirstOption(): void {
    // const currentPregunta = this.preguntas()[idPregunta + 1];
    const currentPregunta = this.visiblePreguntas[this.selectedTabIndex];
    console.log('Pregunta actual:', currentPregunta, 'Indice del tab actual:', this.selectedTabIndex)
    const targetID = `${currentPregunta.idPregunta}-option-0`
    if (!currentPregunta) return;

    switch (currentPregunta.tipoPregunta) {
      case 'A': {
        const input = document.getElementById(targetID) as HTMLElement;
        input?.focus();
        break;
      }
      case 'M': {
        console.log(this.checkboxOptions);
        const optionsArray = this.checkboxOptions.toArray();
        const elementIndex = optionsArray.findIndex(id => id.id === targetID)
        this.checkboxOptions.get(elementIndex)?.focus()
        break;
      }
      case 'C': {
        console.log(this.radioOptions.toArray());
        const optionsArray = this.radioOptions.toArray();
        const elementIndex = optionsArray.findIndex(id => id.id === targetID)
        this.radioOptions.get(elementIndex)?.focus()
        break;
      }
    }
  }
}

