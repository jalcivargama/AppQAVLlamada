
import { map } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Inject, inject, OnInit, QueryList, signal, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatCheckbox, MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioButton, MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { BodyCuestionario } from '../../../../interfaces/cuestionario.interface';
import { EditSurvey } from '../../../../interfaces/edit-survey.interface';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CheckboxNavigationDirective } from '../survey-modal/directives/CheckboxNavigation.directive';


@Component({
  selector: 'app-edit-survey-modal',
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
    MatInputModule,
    ReactiveFormsModule,
    CheckboxNavigationDirective,
  ],
  templateUrl: './edit-survey-modal.component.html',
  styleUrl: './edit-survey-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditSurveyModalComponent implements OnInit, AfterViewInit {
  public preguntaLista = signal<boolean>(false);
  public ultimaPregunta: boolean = false;
  public selectedTabIndex = 0;
  public visiblePreguntas: EditSurvey[] = [];
  public allPreguntas: EditSurvey[] = [];
  public allPreguntasParsed: EditSurvey[] = [];

  private formBuilder = inject(FormBuilder);
  public formCuestionario = this.formBuilder.group({});
  private _snackBar = inject(MatSnackBar);
  private surveEditModalRef = inject(MatDialogRef<EditSurveyModalComponent>);

  @ViewChildren('optionField') optionField!: QueryList<ElementRef>;
  @ViewChildren('checkboxOptions') checkboxOptions!: QueryList<MatCheckbox>;
  @ViewChildren('radiosOptions') radioOptions!: QueryList<MatRadioButton>;
  @ViewChild('buttonTerminar') buttonTerminar!: MatButton;
  accionInvalida: boolean = false;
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
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef
  ) {
    this.allPreguntas = this.data;
    this.allPreguntasParsed = this.allPreguntas ? this.mapValuesToString(this.allPreguntas) : [];
  }
  ngAfterViewInit(): void {
    if(this.allPreguntas.length > 0){
    const currentPregunta = this.visiblePreguntas[this.selectedTabIndex];
    const indiceRespuesta =
      this.visiblePreguntas[this.selectedTabIndex].respuestas[0]?.id;
    const targetID = `${currentPregunta.idPregunta}-option-${indiceRespuesta}`;
    setTimeout(() => {
      this.focusFirstOption(targetID);
    }, 500);
  } else{
    this.openSnackBar(
      'No se encontraron preguntas para editar.',
      'Error',
      4000,
      'error-snackbar'
    );
  }
  }
  ngOnInit(): void {
    if(this.allPreguntas.length > 0){
      this.filterPreguntas();
      this.setPreguntas();
      console.log(
        'Todas las preguntas:',
        this.allPreguntas,
        'Preguntas parseadas:',
        this.allPreguntasParsed
      );
      setTimeout(() => {
        this.patchValue();
      }, 0);
    }else{
      this.openSnackBar(
        'No se encontraron preguntas para editar.',
        'Error',
        4000,
        'error-snackbar'
      );
    }
  }
  onTabChange(index: number) {
    const currentPregunta = this.visiblePreguntas[this.selectedTabIndex];
    const indiceRespuesta =
      this.visiblePreguntas[this.selectedTabIndex].idCatalogo;
    const targetID = `${currentPregunta.idPregunta}-option-${indiceRespuesta}`;
    const isMultiple = this.visiblePreguntas[this.selectedTabIndex].tipoPregunta === 'M'
    this.selectedTabIndex = index;
    setTimeout(() => {
      if(isMultiple){
        const id = this.visiblePreguntas[this.selectedTabIndex].respuestas[0]?.id;
        const targetID2 = `${currentPregunta.idPregunta}-option-${id}`;
        this.focusFirstOption(targetID2);
      }else{
        this.focusFirstOption(targetID);
      }
    }, 1000);
  }

  filterPreguntas() {
    this.allPreguntasParsed.forEach((pregunta: EditSurvey) => {
      if (
        pregunta.idCatalogo ||
        pregunta.respuestas?.length > 0 ||
        pregunta.descripcion
      ) {
        this.visiblePreguntas.push(pregunta);
      }
    });
  }
  setPreguntas() {
    //revisar este caso de allPreguntas y allPreguntasParsed
    for (const pregunta of this.allPreguntas) {
      if (pregunta.tipoPregunta === 'M') {
        // Pregunta múltiple: inicializa con arreglo vacío
        this.formCuestionario.addControl(
          pregunta.idPregunta,
          this.formBuilder.control([])
        );
        // Si tiene opción "OTRO", agregar también el campo de texto
        if (pregunta.catRespuestas?.some((op) => op.descripcion === 'OTRO')) {
          this.formCuestionario.addControl(
            pregunta.idPregunta + '_otro',
            this.formBuilder.control('')
          );
        }
      } else if(pregunta.tipoPregunta === 'C'){
        // Pregunta cerrada o abierta: inicializa con string vacío
        this.formCuestionario.addControl(
          pregunta.idPregunta,
          this.formBuilder.control('')
        );
        // Si tiene opción "OTRO", agregar también el campo de texto
        if (pregunta.catRespuestas?.some((op) => op.descripcion === 'OTRO')) {
          this.formCuestionario.addControl(
            pregunta.idPregunta + '_otro',
            this.formBuilder.control('')
          );
        }
      } else {
        this.formCuestionario.addControl(
          pregunta.idPregunta,
          this.formBuilder.control('')
        );
      }
    }
    this.preguntaLista.set(true);
  }

  patchValue() {
    console.log(this.visiblePreguntas);

    for (const pregunta of this.visiblePreguntas) {
      const control = this.formCuestionario.get(pregunta.idPregunta);
      const otroControl = this.formCuestionario.get(
        pregunta.idPregunta + '_otro'
      );
      const respuesta = pregunta;

      console.log(typeof pregunta.idPregunta);

      // Casos con respuestas explícitas (tipo 'M' y posiblemente también 'C')
      if (respuesta && respuesta.respuestas?.length > 0) {
        if (pregunta.tipoPregunta === 'M') {
          //Pregunta de opción múltiple
          const idsSeleccionados = respuesta.respuestas.map((r: any) => r.id);
          control?.patchValue(idsSeleccionados);
        } else {
          // Pregunta cerrada (tipo 'C') con respuesta única
          const valorUnico =
            respuesta.respuestas[0]?.id ||
            respuesta.respuestas[0]?.descripcion ||
            '';
          control?.patchValue(valorUnico);
        }

        //Si hay "OTRO", cargar el texto
        const respuestaOtro = respuesta.respuestas.find(
          (r: any) => r.descripcion === 'OTRO'
        );
        if (respuestaOtro && otroControl) {
          //Aqui debo manejar la destructuracion de lo que viene en descripcion para obtener la respuesta de 'OTRO'
          const match = respuesta.descripcion.match(/:(.*?)(\||$)/);
          const splitRespuestaOtro = match ? match[1].trim() : '';
          if (splitRespuestaOtro) {
            otroControl.patchValue(splitRespuestaOtro);
          } else {
            otroControl.patchValue(respuesta.descripcion);
          }
        }
      } else {
        //Casos con `respuestas` vacío

        if (pregunta.tipoPregunta === 'C') {
          // Pregunta cerrada, pero respuesta viene en `idCatalogo`
          if (pregunta.idCatalogo) {
            control?.patchValue(pregunta.idCatalogo);
            const respuestaOtro = pregunta.descripcion;
            otroControl?.patchValue(respuestaOtro);
          } else if (pregunta.descripcion) {
            // Por si solo tenemos descripción (menos común)
            control?.patchValue(pregunta.descripcion);
          }
        } else if (pregunta.tipoPregunta === 'A') {
          // Pregunta abierta: solo descripción como texto
          if (pregunta.descripcion) {
            control?.patchValue(pregunta.descripcion);
          }
        }
      }
    }
  }
  actualizarVisibilidad(idPregunta: string) {
    this.preguntaLista.set(false);
    const todas = this.allPreguntasParsed;
    const respuesta = this.formCuestionario.get(idPregunta)?.value;
    const preguntaActual = todas.find((p) => p.idPregunta === idPregunta);
    const isRequired = preguntaActual?.requerida === 'S';
    // const isOtroSeleccionado = this.isOpcionOtroSeleccionada(idPregunta);

    const respuestaOtro = this.formCuestionario.get(`${idPregunta}_otro`)?.value as unknown as string || '';
    const respuestaLength = preguntaActual?.tipoPregunta === 'A' ? respuesta.length : respuestaOtro.length > 0 ? respuestaOtro.length : 0;
    const maxCaracteres = this.maxCaracteresPorPregunta.get(preguntaActual?.textoPregunta.trim() ?? '') ?? this.DEFAULT_MAX;


    const noTieneRespuesta =
    respuesta === null || respuesta === '' || respuesta.length === 0;
    this.accionInvalida = isRequired && noTieneRespuesta;
    if (isRequired && noTieneRespuesta) {
      this.preguntaLista.set(true);
      this.openSnackBar(
        'Pregunta requerida sin respuesta, no se puede avanzar.',
        'Error',
        4000,
        'error-snackbar'
      );
      return;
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
      }, 0);
      return;
    }

    if (!preguntaActual) return;

    const siguienteId = respuesta === '0' || respuesta <= '0'
      ? preguntaActual.idSiguenteNulaCero
      : preguntaActual.idSiguenteNonulaMayorCero;

    const siguientePregunta = todas.find((p) => p.idPregunta === siguienteId);

    const indexActual = this.visiblePreguntas.findIndex(
      (p) => p.idPregunta === idPregunta
    );
    const indexSiguiente = this.visiblePreguntas.findIndex(
      (p) => p.idPregunta === siguienteId
    );

    // Eliminar preguntas entre la actual y la siguiente (si la siguiente ya existe)
    if (indexSiguiente > -1 && indexSiguiente > indexActual + 1) {
      const preguntasAEliminar = this.visiblePreguntas.slice(
        indexActual + 1,
        indexSiguiente
      );

      preguntasAEliminar.forEach((p) => {
        const idx = this.visiblePreguntas.findIndex(
          (vp) => vp.idPregunta === p.idPregunta
        );
        if (idx !== -1) {
          this.visiblePreguntas.splice(idx, 1);
          if (this.formCuestionario.contains(p.idPregunta)) {
            this.formCuestionario.get(p.idPregunta)?.patchValue('');
          }
        }
      });
      this.visiblePreguntas[indexActual].idCatalogo = respuesta;
      this.patchValue();
      this.cdr.detectChanges();
      console.log('Preguntas visibles', this.visiblePreguntas);
      console.log('Valores del form', this.formCuestionario.value);
    }

    // Eliminar cualquier pregunta después de la actual que no sea la siguiente (si aún no está)
    if (!siguientePregunta) return;
    if (indexSiguiente === -1) {
      // Insertar la siguiente pregunta
      setTimeout(() => {
        this.visiblePreguntas.splice(indexActual + 1, 0, siguientePregunta);
        this.cdr.detectChanges();

        setTimeout(() => {
          this.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
          this.preguntaLista.set(true);
          setTimeout(() => {
            this.focusFirstOption(`${siguientePregunta.idPregunta}-option-0`);
          }, 50);
        }, 150);
      }, 500);
    } else {
      this.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      this.preguntaLista.set(true);
    }
  }

  openSnackBar(msg: string, act: string, duration: number,style: string) {
    this._snackBar.open(msg, act, {
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      duration: duration,
      panelClass: [style, 'custom-snackbar']
    });
  }
  getCheckboxControl(idPregunta: string, cat: any): FormControl {
    const respuestas = this.formCuestionario.get(idPregunta)?.value || [];
    const isChecked = respuestas.includes(`${cat.id}`);
    return new FormControl(isChecked);
  }
  onCheckboxChange(idPregunta: string, cat: any, checked: boolean) {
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
  isOpcionOtroSeleccionada(idPregunta: string): boolean {
    const pregunta = this.visiblePreguntas.find(
      (p) => p.idPregunta === idPregunta
    );
    const valor = this.formCuestionario.get(idPregunta)?.value;

    if (!pregunta || !valor) return false;

    if (Array.isArray(valor)) {
      // múltiple
      return valor.some((id: string) => {
        const opcion = pregunta.catRespuestas.find((c) => c.id === id);
        return opcion?.descripcion === 'OTRO';
      });
    } else {
      // cerrada
      const opcion = pregunta.catRespuestas.find((c) => c.id === valor);
      return opcion?.descripcion === 'OTRO';
    }
  }
  onKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowRight':
        if (this.selectedTabIndex < this.visiblePreguntas.length - 1) {
          this.selectedTabIndex++;
        }
        event.preventDefault();
        break;

      case 'ArrowLeft':
        if (this.selectedTabIndex > 0) {
          this.selectedTabIndex--;
        }
        event.preventDefault();
        break;
    }
  }
  focusFirstOption(targetID: string): void {
    // const currentPregunta = this.preguntas()[idPregunta + 1];
    const currentPregunta = this.visiblePreguntas[this.selectedTabIndex];
    // console.log('Pregunta actual:', currentPregunta, 'Indice del tab actual:', this.selectedTabIndex)
    const targetID2 = `${currentPregunta.idPregunta}-option-0`;
    if (!currentPregunta) return;

    switch (currentPregunta.tipoPregunta) {
      case 'A': {
        const input = document.getElementById(targetID2) as HTMLElement;
        input?.focus();
        break;
      }
      case 'M': {
        // console.log(this.checkboxOptions);
        const optionsArray = this.checkboxOptions.toArray();
        let elementIndex = optionsArray.findIndex((id) => id.id === targetID);
        elementIndex === -1
          ? (elementIndex = 0)
          : (elementIndex = elementIndex);
        this.checkboxOptions.get(elementIndex)?.focus();
        break;
      }
      case 'C': {
        // console.log(this.radioOptions.toArray());
        const optionsArray = this.radioOptions.toArray();
        let elementIndex = optionsArray.findIndex((id) => id.id === targetID);
        if (elementIndex === -1) {
          const newTarget = `${currentPregunta.idPregunta}-option-1`;
          let newElementIndex = optionsArray.findIndex(
            (id) => id.id === newTarget
          );
          this.radioOptions.get(newElementIndex)?.focus();
        } else {
          this.radioOptions.get(elementIndex)?.focus();
        }
        break;
      }
    }
  }

  guardarCuestionario(): void {
    const todasPreguntas = this.allPreguntasParsed;
    const respuestasFormulario: { [key: string]: any } =
      this.formCuestionario.value;
    const ultimaPregunta = todasPreguntas.find(p => p.idPregunta === this.visiblePreguntas[this.visiblePreguntas.length - 1].idPregunta);
    const ultimaRespuesta = respuestasFormulario[ultimaPregunta?.idPregunta || ''];

    if(ultimaRespuesta.length > 250){
      this.openSnackBar('Limite de caracteres excedido en la última pregunta ( ' + ultimaRespuesta.length + ' actuales / 250 permitidos )', 'Cerrar', 4000, 'info-snackbar');
      return;
    }
    const payload = Object.entries(respuestasFormulario).reduce(
      (acc, [idPregunta, valor]) => {
        if (idPregunta.endsWith('_otro')) return acc;

        const pregunta = todasPreguntas.find(
          (p) => p.idPregunta === idPregunta
        );
        if (!pregunta) return acc;

        const payloadItem: any = {
          idPregunta,
          textoPregunta: pregunta.textoPregunta,
          tipo: pregunta.tipo,
          tipoPregunta: pregunta.tipoPregunta,
          clasificacion: pregunta.clasificacion,
          catRespuestas: pregunta.catRespuestas,
          alias: pregunta.alias,
          requerida: pregunta.requerida,
          idSiguenteNonulaMayorCero: pregunta.idSiguenteNonulaMayorCero,
          idSiguenteNulaCero: pregunta.idSiguenteNulaCero,
          idCatalogo: '',
          descripcion: '',
          respuestas: [],
        };

        const textoOtro = respuestasFormulario[`${idPregunta}_otro`] || '';

        if (pregunta.tipoPregunta === 'M' && Array.isArray(valor)) {
          const seleccion = valor
            .map((id: string) => {
              const opcion = pregunta.catRespuestas.find((c) => c.id === id);
              return opcion
                ? { id: opcion.id, descripcion: opcion.descripcion }
                : null;
            })
            .filter((r) => r !== null); // Elimina nulos
          // Revisamos si una de las opciones es OTRO
          const opcionOtro = seleccion.find((op) => op.descripcion === 'OTRO');
          if (opcionOtro && seleccion.length === 1 && textoOtro.trim() !== '') {
            // Si solo se seleccionó OTRO y hay texto, lo ponemos en `descripcion`
            payloadItem.descripcion = textoOtro.trim().toUpperCase();
            payloadItem.respuestas = [opcionOtro]; // Solo OTRO en respuestas
          } else {
            payloadItem.respuestas = seleccion;
            // Y dejamos descripcion vacío si no aplica
            payloadItem.descripcion =
              textoOtro !== '' ? textoOtro.trim().toUpperCase() : '';
          }
        } else if (pregunta.tipoPregunta === 'C') {
          // Pregunta cerrada (única)
          const opcion = pregunta.catRespuestas.find((c) => c.id === valor);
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
      },
      [] as any[]
    );
    this.surveEditModalRef.close(payload);

    localStorage.setItem('preguntas', JSON.stringify(payload));
    console.log('CuestionarioEditado:', payload);
  }
  mapValuesToString(obj: any): any {
    if (Array.isArray(obj)) {
      // Si es un arreglo, aplicamos la función a cada elemento
      return obj.map((item) => this.mapValuesToString(item));
    } else if (obj !== null && typeof obj === 'object') {
      // Si es un objeto, aplicamos recursivamente a cada valor
      const result: { [key: string]: any } = {};
      for (const [key, value] of Object.entries(obj)) {
        result[key] = this.mapValuesToString(value);
      }
      return result;
    } else if (obj === null) {
      // Si el valor es null, lo convertimos a cadena vacía
      return '';
    } else {
      // Cualquier otro tipo se convierte a string
      return String(obj);
    }
  }
}
