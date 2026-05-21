import { Component, ElementRef, inject, Inject, QueryList, ViewChild, ViewChildren } from '@angular/core';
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
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReportService } from '../../../../services/report.service';
import { VinRequest, VinResponse } from '../../../../interfaces/report.interface';
import { disableTabKey } from '../../../../shared/utils';

interface VinData {
  data: string;
}

export interface datosBusqueda {
  poliza: string;
  inciso: string;
  serie: string;
  marca: string;
  inicioVig: string;
  finVig: string;
}

@Component({
  selector: 'app-vin',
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
    MatChipsModule,
    MatTableModule,
    MatProgressBarModule
  ],
  templateUrl: './vin.component.html',
  styleUrl: './vin.component.scss'
})
export class VinComponent {

  ambiente: string = 'SISE MX';
  serie: string = '';
  tituloFiltro: string = 'Búsqueda por VIN (últimos 6 dígitos o 17 dígitos)';

  DATOS_ELEMENTO: datosBusqueda[] = [];

  columnasMostradas: string[] = ['poliza', 'inciso', 'serie', 'marca', 'vigencia'];
  fuenteDatos = this.DATOS_ELEMENTO;
  esBusqueda: boolean = true;

  @ViewChild('ambienteEle') ambienteElemento!: MatSelect;
  @ViewChild('serieEle') serieElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('buscarEle') buscarElemento!: MatButton;
  @ViewChild('seleccionarEle') seleccionarElemento!: MatButton;

  esDisponibleBuscar: boolean = true;
  esDisponibleSeleccionar: boolean = true;
  private snackBar = inject(MatSnackBar);
  idFilaEnfocada: number = 2;
  barraProgresoVin: boolean = false;
  filaSeleccionada: any;
  indiceFilaActual: number = -1;
  @ViewChildren('rowRef', { read: ElementRef }) rowRefs!: QueryList<ElementRef<HTMLTableRowElement>>;

  constructor(public rcRef: MatDialogRef<VinComponent>, @Inject(MAT_DIALOG_DATA) public data: VinData, private reportService: ReportService) {}

  ngOnInit() {
    console.log(this.data);
    disableTabKey();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.ambienteElemento.open();
    }, 300);
  }

  onRowEnter(row: any) {
    this.filaSeleccionada = row;
    this.indiceFilaActual = this.fuenteDatos.indexOf(row);
    console.log('Fila seleccionada:', row);
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    console.log(index);
    if (event.key === 'Enter') {
      this.selectRow(index);
    } else if (event.key === 'ArrowDown') {
      this.navigateDown(index);
    } else if (event.key === 'ArrowUp') {
      this.navigateUp(index);
    }
  }

  selectRow(index: number) {
    if (index >= 0 && index < this.fuenteDatos.length) {
      this.filaSeleccionada = this.fuenteDatos[index];
      this.indiceFilaActual = index;
      console.log('Fila seleccionada:', this.filaSeleccionada);
      this.esDisponibleSeleccionar = false;
      setTimeout(() => {
        this.seleccionarElemento._elementRef.nativeElement.focus();
      }, 100);
    }
  }

  navigateDown(index: number) {
    const nextIndex = index + 1;
    console.log(nextIndex);
    if (nextIndex < this.fuenteDatos.length) {
      this.focusRow(nextIndex);
    }
  }

  navigateUp(index: number) {
    const prevIndex = index - 1;
    console.log(prevIndex);
    if (prevIndex >= 0) {
      this.focusRow(prevIndex);
    }
  }

  focusRow(index: number) {
    this.indiceFilaActual = index;
    const rowElement = this.rowRefs?.toArray()[index]?.nativeElement;
    if (rowElement) {
      rowElement.focus();
      this.filaSeleccionada = this.fuenteDatos[index];
    }
  }

  cancel() {
    this.rcRef.close(-1);
  }

  select(): void {
    this.rcRef.close({
      datos: this.filaSeleccionada,
      ambiente: this.ambiente,
      serie: this.serie
    });
  }

  isSerieLengthValid(): boolean {
    const length = this.serie.trim().length;
    return length === 6 || length === 17;
  }

  search(): void {

    const request: VinRequest = {
      serie: this.serie
    };

    this.barraProgresoVin = true;
    this.reportService.getInsurancePolicyByVin(request).subscribe((response: VinResponse) => {
      console.log(response);
      if(response.msg == 'OK'){
        this.esBusqueda = false;
        this.DATOS_ELEMENTO = response.body;
        this.fuenteDatos = this.DATOS_ELEMENTO;
        setTimeout(() => {
          this.focusRow(0);
        }, 200);
      }
      else{
        this.snackBar.open('Hubo un error: ' + response.msg, 'Cerrar', {duration: 4000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
      }
      this.barraProgresoVin = false;
    },
    (error) => {
      console.error(error);
      this.snackBar.open('Hubo un error: ' + error.message, 'Cerrar', {duration: 4000,
        horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
      });
      this.barraProgresoVin = false;
    });
  }

  selectEnvironment(event: any) {
    if(this.ambiente == 'sisemx') {
      this.tituloFiltro = 'Búsqueda de póliza por últimos 6 dígitos';
    }
    else{
      this.tituloFiltro = 'Búsqueda de póliza por dígitos intermedios';
    }
    event.source.close();
    this.serieElemento.nativeElement.focus();
  }

  setActions(event: any, nextElement: any, min: number) {
    event.preventDefault();
    event.stopPropagation();

    let thisTarget = event.target;
    let thisElement = thisTarget.getAttribute('name');
    let thisElementIsRequired = thisTarget.hasAttribute('required');
    let thisElementType = thisTarget as HTMLElement;
    let thisElementLabel = thisTarget;
    console.log(thisElementType.closest('input'));

    if(thisElementType.closest('input') || thisElementType.closest('mat-select')) {
      thisElementLabel = thisElementLabel.previousElementSibling.textContent;
    }
    thisElementLabel = (thisElementLabel.indexOf(". ") == -1) ? thisElementLabel : thisElementLabel.replace(/^\d+\.\s/, '');

    // Si es Requerido y NO tiene valor no prosigue
    if(thisElementIsRequired && thisTarget.value == ''){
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
    // Si es Requerido y tiene valor o no es Requerido prosigue
    else if((thisElementIsRequired && thisTarget.value != '') || thisElementIsRequired == false) {
      if(thisElement == 'ambiente') {
        nextElement.nativeElement.focus();
      }
      else if(thisElement == 'serie') {
        this.esDisponibleBuscar = false;

        setTimeout(() => {
          nextElement._elementRef.nativeElement.focus();
        }, 100);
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

  isFocusedRow(row: any): boolean {
    return row.id === this.idFilaEnfocada;
  }

}
