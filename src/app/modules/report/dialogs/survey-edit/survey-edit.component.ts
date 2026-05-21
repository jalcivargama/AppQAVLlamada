import { Component, ElementRef, inject, Inject, ViewChild } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose} from '@angular/material/dialog';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatStepperModule } from '@angular/material/stepper';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReportService } from '../../../../services/report.service';
import { CatalogResponse, QuestionRequest, QuestionResponse } from '../../../../interfaces/report.interface';
import { disableTabKey, validateFloat, validateFloatPaste, validateLetters, validateLettersPaste, validateNumber, validateNumberPaste } from '../../../../shared/utils';

@Component({
  selector: 'app-survey-edit',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatStepperModule,
    MatSelectModule,
    MatIconModule,
    FormsModule,
    MatAutocompleteModule,
    MatProgressBarModule
  ],
  templateUrl: './survey-edit.component.html',
  styleUrl: './survey-edit.component.scss'
})
export class SurveyEditComponent {

  private _formBuilder = inject(FormBuilder);
  firstFormGroup: any;
  private snackBar = inject(MatSnackBar);

  lineal = false;
  respuestas: any = {};
  preguntas: any = {};
  req: boolean = false;

  @ViewChild('respuestaEle', { read: ElementRef }) respuestaElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('otraRespuestaEle', { read: ElementRef }) otraRespuestaElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('cancelarEle') cancelarElemento!: MatButton;
  @ViewChild('finalizarEditarEle') finalizarEditarElemento!: MatButton;
  esDisponibleFinalizarEditar: boolean = false;
  @ViewChild(MatAutocompleteTrigger) autocomplete!: MatAutocompleteTrigger;
  opcionEsSeleccionado: boolean = false;
  barraProgresoCuestionario: boolean = false;
  idEstado: string = '';
  respuestaSeleccionada: any;

  constructor(public surveyEditRef: MatDialogRef<SurveyEditComponent>, @Inject(MAT_DIALOG_DATA) public data: QuestionResponse, private reportService: ReportService) {
    this.preguntas = data;
  }

  ngOnInit() {
    console.log(this.data);
    this.firstFormGroup = this._formBuilder.group({
      respuesta: this.preguntas.body[0].tipoPregunta == 'M' ? [[''], Validators.required] : ['', Validators.required],
      otraRespuesta: ''
    });
    this.firstFormGroup.patchValue({
      respuesta: this.preguntas.body[0].tipoPregunta == 'M' ? [''] : '',
      otraRespuesta: ''
    });
    disableTabKey();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      if(this.preguntas.body[0].tipoPregunta == 'C' || this.preguntas.body[0].tipoPregunta == 'M') {
        this.respuestaElemento.nativeElement.click();
      }

      if(this.preguntas.body[0].tipoPregunta == 'M') {
        const descriptionsArray = this.preguntas.body[0].descripcion.split('|');
        const otros = descriptionsArray.find((element: any) => element.includes('OTRO'));
        console.log(this.matchAndConcat());
        this.firstFormGroup.patchValue({
          respuesta: this.matchAndConcat()
        });

        this.selectAnswerSelect();

        this.firstFormGroup.patchValue({
          otraRespuesta: otros != undefined ? otros.split(':')[1] : ''
        });
      }
      else if(this.preguntas.body[0].tipoPregunta == 'C'){
        this.firstFormGroup.patchValue({
          respuesta: this.preguntas.body[0].idCatalogo + '-' + (this.preguntas.body[0].descripcion.includes('OTRO') ? this.preguntas.body[0].descripcion.split(': ')[0] : this.preguntas.body[0].descripcion)
        });

        this.selectAnswerSelect();

        this.firstFormGroup.patchValue({
          otraRespuesta: this.preguntas.body[0].descripcion.includes('OTRO') ? this.preguntas.body[0].descripcion.split(': ')[1] : ''
        });
      }
      else{
        this.firstFormGroup.patchValue({
          respuesta: this.preguntas.body[0].descripcion,
        });
      }
    }, 300);
  }

  matchAndConcat(): any {
    // Limpia :TEXTO antes de pasarlo a un array
    const descriptionsArray = this.preguntas.body[0].descripcion.replace(/(\w+):[^|]+/, '$1').split('|');

    const formattedArray = this.preguntas.body[0].catRespuestas
      .filter((value: any) => descriptionsArray.includes(value.descripcion))
      .map((value: any) => `${value.idCatalogo}-${value.descripcion}`);

    return formattedArray;
  }

  closePanelAutocomplete(): void {
    // if (this.autocomplete.panelOpen) {
    //   this.autocomplete.closePanel();
    // }
  }

  cleanPanelAutocomplete() {
    this.preguntas.body[0].catRespuestas = [];
  }

  selectAnswerAutocomplete() {
    this.opcionEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  selectAnswerSelect() {
    this.respuestaSeleccionada = this.firstFormGroup.get('respuesta')?.value;
    this.respuestaSeleccionada = Array.isArray(this.respuestaSeleccionada) ? this.respuestaSeleccionada.join() : this.respuestaSeleccionada;
    if(this.respuestaSeleccionada) {
      this.esDisponibleFinalizarEditar = true;
    }

    if(this.respuestaSeleccionada?.includes('OTRO')) {
      setTimeout(() => {
        this.otraRespuestaElemento.nativeElement.focus();
      }, 100);
    }
    else{
      setTimeout(() => {
        this.finalizarEditarElemento._elementRef.nativeElement.focus();
      }, 100);
    }
  }

  cancel(): void {
    this.surveyEditRef.close(-1);
  }

  finishEdit() {
    this.respuestaSeleccionada = '';
    let thisElementIsRequired = this.respuestaElemento.nativeElement.hasAttribute('required');
    let respuestaMultiple: any = [];
    let respuesta: any = this.firstFormGroup.get('respuesta')?.value == 'Sí' ? true
    : this.firstFormGroup.get('respuesta')?.value == 'No' ? false
    : (this.firstFormGroup.get('respuesta')?.value == '-1'
      // || this.firstFormGroup.get('respuesta')?.value == '0'
      || this.firstFormGroup.get('respuesta')?.value == '1') ? Number(this.firstFormGroup.get('respuesta')?.value)
    : this.firstFormGroup.get('respuesta')?.value;
    console.log(respuesta);

    // Si NO tiene valor no prosigue
    if(thisElementIsRequired && respuesta == ''){
      this.snackBar.open('La pregunta ' + this.preguntas.body[0].idPregunta + '. ' + this.preguntas.body[0].pregunta + ' es requerida', 'Cerrar', {duration: 4000});
    }
    // Si tiene valor prosigue
    else if((thisElementIsRequired && respuesta.length != '') || thisElementIsRequired == false) {
      this.barraProgresoCuestionario = true;

      if(this.preguntas.body[0].tipoPregunta == 'M'){
        if(respuesta.length != '') {
          respuesta.forEach((element: any) => {
            respuestaMultiple.push({
              idCatalogo: element.split('-')[0],
              descripcion: element.split('-')[1]
            });
          });
        }
      }

      this.firstFormGroup.patchValue({
        respuesta: ''
      });

      this.opcionEsSeleccionado = false;

      this.idEstado = this.preguntas.body[0].tipoPregunta == 'S' ? respuesta.split(' ')[0]: '';

      const request: QuestionRequest = {
        idReporte: this.preguntas.body[0].idReporte,
        idPregunta: this.preguntas.body[0].idPregunta,
        pregunta: this.preguntas.body[0].pregunta,
        tipoPregunta: this.preguntas.body[0].tipoPregunta,
        clasificacion: this.preguntas.body[0].clasificacion,
        idCatalogo: this.preguntas.body[0].tipoPregunta == 'C' ? respuesta.split('-')[0] : this.preguntas.body[0].idCatalogo,
        descripcion:
          this.preguntas.body[0].tipoPregunta == 'M' && respuestaMultiple.filter((a: any) => a.descripcion.includes('OTRO')).length == 0 ? ''
        : this.preguntas.body[0].tipoPregunta == 'M' && respuestaMultiple.filter((a: any) => a.descripcion.includes('OTRO')).length > 0 ? this.firstFormGroup.get('otraRespuesta')?.value?.toUpperCase()
        : this.preguntas.body[0].tipoPregunta == 'S' ? respuesta.replace(/^\d+\s+/, '')
        : this.preguntas.body[0].tipoPregunta == 'C' && !respuesta.includes('OTRO') ? respuesta.split('-')[1]
        : this.preguntas.body[0].tipoPregunta == 'C' && respuesta.includes('OTRO') ? respuesta.split('-')[1] + ': ' + this.firstFormGroup.get('otraRespuesta')?.value?.toUpperCase()
        : respuesta.toUpperCase(),
        requerida: this.preguntas.body[0].requerida,
        respuestas: respuestaMultiple,
        catResp: this.preguntas.body[0].catRespuestas
      };

      this.respuestas = {
        idReporte: request.idReporte,
        idPregunta: request.idPregunta,
        tipo_pregunta: request.tipoPregunta,
        clasificacion: request.clasificacion,
        idCatalogo: request.idCatalogo == null ? '' : request.idCatalogo,
        descripcion: request.descripcion,
        respuestas: request.respuestas
      };

      localStorage.setItem('preguntaEditada', JSON.stringify(this.respuestas));
      this.surveyEditRef.close(this.respuestas);
    }
  }

  setActions(event: any, nextElement: any, min: number, question: string, type: string) {
    event.preventDefault();
    event.stopPropagation();

    let thisTarget = event.target;
    let thisElement = thisTarget.getAttribute('name');
    let thisElementIsRequired = thisTarget.hasAttribute('required');
    let thisElementType = thisTarget as HTMLElement;
    console.log(thisElementType.closest('input'));

    if((thisElement == 'respuesta' || thisElement == 'otraRespuesta') && thisTarget.value != '') {
      if(type == 'autocomplete') {
        this.barraProgresoCuestionario = true;
        if(!this.opcionEsSeleccionado){
          let params: string = '';
          if(this.preguntas.body[0].api.includes("estado")) {
            params = this.preguntas.body[0].api.replace('{param}', thisTarget.value);
          }
          else{
            params = this.preguntas.body[0].api.replace('{param}', this.idEstado).replace('{param2}', thisTarget.value);
          }
          this.reportService.getCatalog(params).subscribe((response: CatalogResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              this.preguntas.body[0].catRespuestas = response.body;

              if(this.preguntas.body[0].catRespuestas.length == 1) {
                if(this.preguntas.body[0].api.includes("estado")) {
                  thisTarget.value = this.preguntas.body[0].catRespuestas[0].claveEstado + ' ' + this.preguntas.body[0].catRespuestas[0].estado;
                  this.firstFormGroup.patchValue({
                    respuesta: [this.preguntas.body[0].catRespuestas[0].claveEstado + ' ' + this.preguntas.body[0].catRespuestas[0].estado]
                  });
                }
                else{
                  thisTarget.value = this.preguntas.body[0].catRespuestas[0].idMunicipio + ' ' + this.preguntas.body[0].catRespuestas[0].municipio;
                  this.firstFormGroup.patchValue({
                    respuesta: [this.preguntas.body[0].catRespuestas[0].idMunicipio + ' ' + this.preguntas.body[0].catRespuestas[0].municipio]
                  });
                }

                this.cleanPanelAutocomplete();
                this.opcionEsSeleccionado = false;
                console.log('Solo 1 elemento');
                this.esDisponibleFinalizarEditar = true;

                setTimeout(() => {
                  nextElement._elementRef.nativeElement.focus();
                });
              }
              }
            else{
              this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000});
            }
            this.barraProgresoCuestionario = false;
          },
          (error) => {
            console.error(error);
            this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000});
            this.barraProgresoCuestionario = false;
          });
        }
        // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
        else{
          this.opcionEsSeleccionado = false;
          this.barraProgresoCuestionario = false;
        }
      }
    }

    // Si es Requerido y NO tiene valor no prosigue
    if(thisElementIsRequired && thisTarget.value == ''){
      this.snackBar.open('La pregunta ' + question + ' es requerida', 'Cerrar', {duration: 4000});
    }
    // Si el valor es menor al límite mínimo no prosigue
    else if(thisTarget.value != '' && thisElementType.closest('input') && thisTarget.value.toString().length < min) {
      this.snackBar.open('El valor de ' + question + ' no debe ser menor a ' + min + ' caracteres', 'Cerrar', {duration: 4000});
    }
    // Si es Requerido y tiene valor o no es Requerido prosigue
    else if((thisElementIsRequired && thisTarget.value != '') || thisElementIsRequired == false) {
      if(thisElement == 'respuesta' || thisElement == 'otraRespuesta') {
        this.esDisponibleFinalizarEditar = true;

        setTimeout(() => {
          nextElement._elementRef.nativeElement.focus();
        });
      }
    }

  }

  characterLimit(event: any, max: number){
    if (event.target.value.toString().length > max) {
      event.target.value = event.target.value.toString().slice(0, max);
      event.preventDefault();
      event.stopPropagation();
    }
  }

  validateNumberLetters(event: KeyboardEvent, pregunta: string): void {
    if(pregunta == '5'){
      validateNumber(event);
    }
    else if(pregunta == '10' || pregunta == '16') {
      validateFloat(event);
    }
    else if(pregunta == '19' || pregunta == '11' || pregunta == '23') {}
    else{
      validateLetters(event);
    }
  }

  validateNumberLettersPaste(event: ClipboardEvent, pregunta: string): void {
    if(pregunta == '5'){
      validateNumberPaste(event);
    }
    else if(pregunta == '10' || pregunta == '16') {
      validateFloatPaste(event);
    }
    else if(pregunta == '19' || pregunta == '11' || pregunta == '23') {}
    else{
      validateLettersPaste(event);
    }
  }

  validateLetters(event: KeyboardEvent): void {
    validateLetters(event);
  }

  validateLettersPaste(event: ClipboardEvent): void {
    validateLettersPaste(event);
  }

}
