import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, Injectable } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MAT_DIALOG_DATA, MatDialogClose, MatDialogRef } from "@angular/material/dialog";
import { MAT_DATE_FORMATS, DateAdapter, NativeDateAdapter } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DatosAseguradoCitas } from '../../../../interfaces/datos-asegurado-citas.interface';
import { EnterNavigationDirective } from "../../../monitor/directives/EnterNavigationDirective.directive";
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';

@Injectable()
export class CustomDateAdapter extends NativeDateAdapter {
  override parse(value: any): Date | null {
    if (typeof value === 'string') {
      const parts = value.split('/');
      if (parts.length === 3) {
        const day = Number(parts[0]);
        const month = Number(parts[1]) - 1;
        const year = Number(parts[2]);
        return new Date(year, month, day);
      }
    }
    return super.parse(value);
  }

  override format(date: Date, displayFormat: Object): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }
}

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};
@Component({
  selector: 'app-citas-modal',
  standalone: true,
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatIconModule,
    ReactiveFormsModule,
    MatButtonModule,
    CommonModule,
    MatCheckboxModule,
    MatDialogClose,
    MatSelectModule,
    EnterNavigationDirective
],
providers: [
    { provide: DateAdapter, useClass: CustomDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
  templateUrl: './citas-modal.component.html',
  styleUrl: './citas-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CitasModalComponent {
  public formulario: FormGroup;
  public ckbCapturaPost: boolean = false;
  public ckbFillData: boolean = false;
  public ckbReembolso: boolean = false;

  horasCatalogo: string[] = [];
  constructor(private fb: FormBuilder,
    public dialogRef: MatDialogRef<CitasModalComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data:DatosAseguradoCitas
  ) {
    this.generarCatalogoHoras()
    if(data.citaDatos.fechaCita && data.citaDatos.horaCita){
      this.formulario = this.fb.group({
      fecha: [data.citaDatos.fechaCita, Validators.required],
      horaCita: [data.citaDatos.horaCita, Validators.required],
      asegurado: [data.citaDatos.asegurado],
      estadoOrigen: [data.citaDatos.estadoOrigen],
      municipioOrigen: [data.citaDatos.municipioOrigen],
      referenciasOrigen: [data.citaDatos.referenciasOrigen],
      coordenadasOrigen: [data.citaDatos.coordenadasOrigen],
      estadoDestino: [data.citaDatos.estadoDestino],
      municipioDestino: [data.citaDatos.municipioDestino],
      referenciasDestino: [data.citaDatos.referenciasDestino],
      coordenadasDestino: [data.citaDatos.coordenadasDestino],
    });

    this.ckbFillData = data.citaDatos.checkRellenarDatos || false;
    this.ckbCapturaPost = data.citaDatos.checkCapturaPost || false;
    this.ckbReembolso = data.citaDatos.checkReembolso || false;
    }else{

      this.formulario = this.fb.group({
        fecha: ['', Validators.required],
        horaCita: ['', Validators.required],
        asegurado: [''],
        estadoOrigen: [''],
        municipioOrigen: [''],
        referenciasOrigen: [''],
        coordenadasOrigen: [''],
        estadoDestino: [''],
        municipioDestino: [''],
        referenciasDestino: [''],
        coordenadasDestino: [''],
      });

    }
    console.log('Datos del asegurado recibidos: ', data)
  }

  onCapturaPostChange(event: any) {
    this.ckbCapturaPost = event.checked;

    if (this.ckbCapturaPost) {
      this.resetAseguradoData();
      // Deshabilitar campos del formulario
      this.formulario.get('asegurado')?.disable();
      this.formulario.get('estadoOrigen')?.disable();
      this.formulario.get('municipioOrigen')?.disable();
      this.formulario.get('referenciasOrigen')?.disable();
      this.formulario.get('coordenadasOrigen')?.disable();

      this.formulario.get('estadoDestino')?.disable();
      this.formulario.get('municipioDestino')?.disable();
      this.formulario.get('referenciasDestino')?.disable();
      this.formulario.get('coordenadasDestino')?.disable();

      this.ckbFillData = false;
    } else {
      // Habilitar campos del formulario
      this.enableInputs();
    }
  }

  generarCatalogoHoras(): void {
    for (let hora = 0; hora < 24; hora++) {
      for (let minuto = 0; minuto < 60; minuto += 15) {
        const horaStr = hora.toString().padStart(2, '0');
        const minutoStr = minuto.toString().padStart(2, '0');
        this.horasCatalogo.push(`${horaStr}:${minutoStr}`);
      }
    }
  }

  closeMenu(event: any) {
    event.source.close();
  }
  resetAseguradoData(){
    this.formulario.get('asegurado')?.reset();
    this.formulario.get('estadoOrigen')?.reset();
    this.formulario.get('municipioOrigen')?.reset();
    this.formulario.get('referenciasOrigen')?.reset();
    this.formulario.get('coordenadasOrigen')?.reset();

    this.formulario.get('estadoDestino')?.reset();
    this.formulario.get('municipioDestino')?.reset();
    this.formulario.get('referenciasDestino')?.reset();
    this.formulario.get('coordenadasDestino')?.reset();
  }

  enableInputs(){
    this.formulario.get('asegurado')?.enable();
    this.formulario.get('estadoOrigen')?.enable();
    this.formulario.get('municipioOrigen')?.enable();
    this.formulario.get('referenciasOrigen')?.enable();
    this.formulario.get('coordenadasOrigen')?.enable();

    this.formulario.get('estadoDestino')?.enable();
    this.formulario.get('municipioDestino')?.enable();
    this.formulario.get('referenciasDestino')?.enable();
    this.formulario.get('coordenadasDestino')?.enable();
  }

  onFillDataChange(event: any) {
    this.ckbFillData = event.checked;
    this.ckbCapturaPost = false;
    if (this.ckbFillData && this.data) {
      // Llenar los campos con los datos recibidos
      this.formulario.patchValue({
        asegurado: this.data.asegurado || '',
        estadoOrigen: this.data.estadoOrigen || '',
        municipioOrigen: this.data.municipioOrigen || '',
        referenciasOrigen: this.data.refOrigen || '',
        coordenadasOrigen: this.data.coordenadasOrigen || '',

        estadoDestino: this.data.estadoDestino || '',
        municipioDestino: this.data.municipioDestino || '',
        referenciasDestino: this.data.refDestino || '',
        coordenadasDestino: this.data.coordenadasDestino || '',
      });
    } else {
      // Limpiar los campos
      this.formulario.patchValue({
        asegurado: '',
        estadoOrigen: '',
        municipioOrigen: '',
        referenciasOrigen: '',
        coordenadasOrigen: '',
        estadoDestino: '',
        municipioDestino: '',
        referenciasDestino: '',
        coordenadasDestino: '',
      });
    }
  }

  onReembolsoChange(event: any) {
    this.ckbReembolso = event.checked;
  }

  guardarCita() {
    if (this.formulario.valid) {
      console.log('Cita guardada:', this.formulario.value);
      const valoresRespuesta = {
        fechaCita: this.formulario.value.fecha,
        horaCita: this.formulario.value.horaCita,
        coordenadasOrigen: this.formulario.value.coordenadasOrigen || '',
        estadoOrigen: this.formulario.value.estadoOrigen || '',
        municipioOrigen: this.formulario.value.municipioOrigen || '',
        referenciasOrigen: this.formulario.value.referenciasOrigen || '',

        coordenadasDestino: this.formulario.value.coordenadasDestino || '',
        estadoDestino: this.formulario.value.estadoDestino || '',
        municipioDestino: this.formulario.value.municipioDestino || '',
        referenciasDestino: this.formulario.value.referenciasDestino || '',

        asegurado: this.formulario.value.asegurado || '',

        atendida: 0,
        reembolso: this.ckbReembolso ? 'SI' : 'NO',

        checkRellenarDatos: this.ckbFillData,
        checkCapturaPost: this.ckbCapturaPost,
        checkReembolso: this.ckbReembolso
      }
      this.dialogRef.close(valoresRespuesta);
    }else{
      this.snackBar.open('Datos incompletos', 'Cerrar', {
        duration: 4000,
        panelClass: ['info-snackbar', 'custom-snackbar'],
        verticalPosition: 'top',
        horizontalPosition: 'end'
      });
    }
  }

onDateInputChange(event: any): void {
  const inputValue = event.target.value;
  const inputElement = event.target as HTMLElement;
  const formControlName = inputElement.getAttribute('formControlName');

  // Si el input está vacío, no hacer nada
  if (!inputValue || inputValue.trim() === '') {
    return;
  }

  const parsedDate = this.convertToDate(inputValue);

  if (parsedDate && !isNaN(parsedDate.getTime())) {
    // Si la fecha es válida, actualiza el control
    this.formulario.get(`${formControlName}`)?.setValue(parsedDate, { emitEvent: false });
  } else {
    // Si la fecha no es válida, marca error
    this.formulario.get(`${formControlName}`)?.setErrors({ invalidDate: true });
  }
}

convertToDate(rawDate: string): Date | null {
  // Intentar parsear en formato dd/mm/yyyy o dd/mm/yy
  const parts = rawDate.split('/');

  if (parts.length !== 3) {
    return null;
  }

  const [day, month, year] = parts.map(Number);

  // Validar que sean números válidos
  if (isNaN(day) || isNaN(month) || isNaN(year)) {
    return null;
  }

  // Convertir año de 2 dígitos a 4 dígitos
  const fullYear = year < 100 ? 2000 + year : year;

  // Validar rangos básicos
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  // Crear la fecha (mes -1 porque en JS los meses van de 0-11)
  const date = new Date(fullYear, month - 1, day);

  // Verificar que la fecha sea válida (por ejemplo, 31/02 no es válido)
  if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== fullYear) {
    return null;
  }

  return date;
}
}
