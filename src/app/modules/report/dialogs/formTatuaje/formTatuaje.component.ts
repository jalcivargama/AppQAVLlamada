import { ChangeDetectionStrategy, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { EnterNavigationDirective } from '../../../monitor/directives/EnterNavigationDirective.directive';
import { MatIconModule } from '@angular/material/icon';
import { Report } from '../../../../interfaces/report.interface';
import { ReportService } from '../../../../services/report.service';
import { BodyOrganismo } from '../../../../interfaces/organismoCFE.interface';
import { MatSelectModule } from '@angular/material/select';
import { BodyOrganismoPemex } from '../../../../interfaces/organismoPEMEX.interface';
import { BodyTUnidad } from '../../../../interfaces/tipoUnidadPemex.interface';
import { BodyClasePemex } from '../../../../interfaces/clasePEMEX.interface';
import { MatChipsModule } from '@angular/material/chips';



@Component({
  selector: 'app-form-tatuaje',
  standalone: true,
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatButtonModule,
    MatDialogModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    MatSelectModule,
    MatChipsModule,
    EnterNavigationDirective

  ],
  templateUrl: './formTatuaje.component.html',
  styleUrl: './formTatuaje.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormTatuajeComponent implements OnInit {
  public tatuajeForm!: FormGroup;
  public formType: 'CFE' | 'PEMEX' | 'DIDI' | 'OTRO' = 'OTRO';
  public organismoCFE: BodyOrganismo[] = [];
  public organismoPEMEX: BodyOrganismoPemex [] = [];
  public tipoUnidadPemex: BodyTUnidad [] = [];
  public clasePEMEX: BodyClasePemex [] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FormTatuajeComponent>,
    private reportServie: ReportService
  ) {
    console.log('FormTatuajeComponent initialized with data:', this.data);
  }

  ngOnInit(): void {

    // Determinar el tipo de formulario según el idDatadicCuenta recibido en el primer elemento del arreglo
    const cuenta =
      Array.isArray(this.data) && this.data.length > 0 ? this.data[0] : null;
    if (cuenta?.idDatadicCuenta === 'CFE') {
      this.getOrganismoCFE();
      this.formType = 'CFE';
      this.tatuajeForm = this.fb.group({
        numeroEconomico: ['', Validators.required],
        numeroEmpleado: ['', Validators.required],
        organismo: ['', Validators.required],
      });
    } else if (cuenta?.idDatadicCuenta === 'PEMEX') {
      this.getOrganismoPEMEX();
      this.getTipoUnidadPEMEX();
      this.getClasePEMEX();
      this.formType = 'PEMEX';
      this.tatuajeForm = this.fb.group({
        numeroEconomico: ['', Validators.required],
        numeroEmpleado: ['', Validators.required],
        tipoUnidad: ['', Validators.required],
        claseVehiculo: ['', Validators.required],
        organismo: ['', Validators.required],
        numeroOrganismo: ['', Validators.required],
        ficha: ['', Validators.required],
      });
    } else if (cuenta?.idDatadicCuenta === 'DIDI') {
      this.formType = 'DIDI';
      this.tatuajeForm = this.fb.group({
        idTicket: ['', Validators.required],
      });
    } else {
      // Preparado para un tercer caso
      this.formType = 'OTRO';
      // Formulario vacío para evitar error de mat-form-field
      this.tatuajeForm = this.fb.group({});
    }
  }
  onGuardar() {
    const tatuajeObj = {
      idDAtAdic: this.data[0]?.idDatadicCuenta || '',
      ...this.tatuajeForm.value,
    };
    if (this.tatuajeForm.valid) {
      this.dialogRef.close(tatuajeObj);
    }
  }

  getOrganismoCFE(){
    this.reportServie.getOrganismosCFE().subscribe({
      next: (reponse) => {
        console.log('Organismos CFE:', reponse);
        this.organismoCFE = reponse.body;
      }
    })
  }
  getOrganismoPEMEX(){
    this.reportServie.getOrganismosPEMEX().subscribe({
      next: (reponse) => {
        console.log('Organismos PEMEX:', reponse);
        this.organismoPEMEX = reponse.body;
      }
    })
  }

  getTipoUnidadPEMEX(){
    this.reportServie.getTipoUnidadPEMEX().subscribe({
      next: (reponse) => {
        console.log('Organismos PEMEX:', reponse);
        this.tipoUnidadPemex = reponse.body;
      }
    })
  }

  getClasePEMEX(){
    this.reportServie.getClasePEMEX().subscribe({
      next: (reponse) => {
        console.log('Organismos PEMEX:', reponse);
        this.clasePEMEX = reponse.body;
      }
    })
  }
}
