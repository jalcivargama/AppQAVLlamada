import { Component, ElementRef, inject, Inject, ViewChild } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose} from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReportService } from '../../../../services/report.service';
import { ColorResponse } from '../../../../interfaces/report.interface';
import moment from 'moment';
import { disableTabKey, validateNumber, validateNumberPaste } from '../../../../shared/utils';

interface RcData {
  marca: string;
  modelo: string;
  serie: string;
  color: string;
  placas: string;
}

@Component({
  selector: 'app-rc',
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
    MatSelectModule,
    MatIconModule,
    FormsModule,
    MatAutocompleteModule
  ],
  templateUrl: './rc.component.html',
  styleUrl: './rc.component.scss'
})
export class RcComponent {

  @ViewChild('marcaEle') marcaElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('modeloEle') modeloElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('serieEle') serieElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('colorEle') colorElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('placaEle') placaElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('aceptarEle') aceptarElemento!: MatButton;

  private snackBar = inject(MatSnackBar);
  @ViewChild(MatAutocompleteTrigger) autocomplete!: MatAutocompleteTrigger;
  marca: string = '';
  modelo: string = '';
  serie: string = '';
  color: string = '';
  placas: string = '';
  barraProgresoExtensionRC: boolean = false;
  colores: any[] = [];
  colorEsSeleccionado: boolean = false;

  constructor(public rcRef: MatDialogRef<RcComponent>, @Inject(MAT_DIALOG_DATA) public data: RcData, private reportService: ReportService) {}

  ngOnInit() {
    console.log(this.data);
    disableTabKey();
    if(Object.keys(this.data).length > 0) {
      this.marca = this.data.marca;
      this.modelo = this.data.modelo;
      this.serie = this.data.serie;
      this.color = this.data.color;
      this.placas = this.data.placas;
    }
  }

  cancel() {
    this.rcRef.close(-1);
  }

  accept(): void {
    this.rcRef.close({
      marca: this.marca != '' && this.marca != null ? this.marca.toUpperCase() : this.marca,
      modelo: this.modelo,
      serie: this.serie != '' && this.serie != null ? this.serie.toUpperCase() : this.serie,
      color: this.color != '' && this.color != null ? this.color.replace(/^\d+\s+/, '') : this.color,
      placas: this.placas != '' && this.placas != null ? this.placas.toUpperCase() : this.placas
    });
  }

  closePanelAutocomplete(): void {
    // if (this.autocomplete.panelOpen) {
    //   this.autocomplete.closePanel();
    // }
  }

  cleanPanelAutocomplete() {
    this.colores = [];
  }

  selectColor() {
    console.log('Color seleccionado');
    this.colorEsSeleccionado = true;
    this.cleanPanelAutocomplete();
  }

  setActions(event: any, nextElement: any, min: number) {
    event.preventDefault();
    event.stopPropagation();

    let thisTarget = event.target;
    let thisElement = thisTarget.getAttribute('name');
    let thisElementIsRequired = thisTarget.hasAttribute('required');
    let thisElementType = thisTarget as HTMLElement;
    let thisElementLabel = thisTarget;
    console.log(thisTarget);

    if(thisElementType.closest('input') || thisElementType.closest('mat-select') || thisElementType.closest('mat-datepicker')) {
      thisElementLabel = thisElementLabel.previousElementSibling.textContent;
    }
    else if(thisElementType.closest('mat-checkbox')) {
      thisElementLabel = thisElementLabel.textContent;
    }

    if(thisElement == 'color' && thisTarget.value != '') {
      this.barraProgresoExtensionRC = true;
      // En el Enter Si no ha sido seleccionado ninguna opción en el autocompletado, quiere decir que es la primera búsqueda y muestra las opciones o 1 opción (y pasa al siguiente campo)
      if(!this.colorEsSeleccionado){
        // Si el texto tiene esta estructura (numero texto), es que ya buscó y se brinca la búsqueda
        if(/^\d+ .+$/.test(this.color) == false){
          this.reportService.getColor(this.color).subscribe((response: ColorResponse) => {
            console.log(response);
            if(response.msg == 'OK'){
              if(response.body == null || response.body.length == 0){
                this.color = '';
                this.snackBar.open('No se encontró coincidencias de su búsqueda', 'Cerrar', {duration: 4000,
                  horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
                });
              }
              else {
                this.colores = response.body;

                // Si solo viene 1 elemento, se selecciona directamente
                if(this.colores.length == 1) {
                  thisTarget.value = this.colores[0].idColor + ' ' + this.colores[0].color;
                  this.color = this.colores[0].idColor + ' ' + this.colores[0].color;
                  this.cleanPanelAutocomplete();
                  this.colorEsSeleccionado = false;
                  console.log('Solo 1 elemento');
                  this.placaElemento.nativeElement.focus();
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
            this.barraProgresoExtensionRC = false;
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
            this.barraProgresoExtensionRC = false;
          });
        }
        else{
          this.placaElemento.nativeElement.focus();
          this.colorEsSeleccionado = false;
          this.barraProgresoExtensionRC = false;
        }
      }
      // En el Enter Si se presentó opciones y ya se seleccionó alguno, ya no hace búsqueda y pasa al siguiente campo
      else{
        this.placaElemento.nativeElement.focus();
        this.colorEsSeleccionado = false;
        this.barraProgresoExtensionRC = false;
      }
    }

    // Si es Requerido y NO tiene valor no prosigue
    else if(thisElementIsRequired && thisTarget.value == ''){
      this.snackBar.open('El campo ' + thisElementLabel + ' es requerido', 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
      });
    }
    // Si el valor es menor al límite mínimo no prosigue
    else if(thisTarget.value != '' && thisElementType.closest('input') && thisTarget.value.toString().length < min) {
      this.snackBar.open('El valor de ' + thisElementLabel + ' no debe ser menor a ' + min + ' caracteres', 'Cerrar', {duration: 4000,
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

      // Si el siguiente elemento es de Solo lectura, se salta y se va al siguiente elemento
      while(nextElement.hasAttribute('readonly')) {
        nextElement = document.querySelector('[tabindex="' + (nextTabIndex + 1) + '"]') as HTMLElement;
        nextTabIndex = Number(nextElement.getAttribute('tabindex'));
      }
      // Enfoca el siguiente elemento
      nextElement.focus();

      console.log(thisTabIndex, nextElement, nextTabIndex);

      console.log(thisTarget, thisTarget.value, thisTarget.getAttribute('name'), nextElement);
    }
  }

  characterLimit(event: any, max: number){
    if (event.target.value.toString().length > max) {
      event.target.value = event.target.value.toString().slice(0, max);
      event.preventDefault();
      event.stopPropagation();
    }
  }

  validateNumber(event: KeyboardEvent): void {
    validateNumber(event);
  }

  validateNumberPaste(event: ClipboardEvent): void {
    validateNumberPaste(event);
  }

}
