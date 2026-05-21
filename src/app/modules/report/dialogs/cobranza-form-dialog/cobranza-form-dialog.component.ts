import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogClose } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-cobranza-form-dialog',
  standalone: true,
  imports: [
    MatSelectModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatRadioModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatInputModule,
    MatCardModule,
    CommonModule,
    MatIconModule,
    MatDialogClose
],
  templateUrl: './cobranza-form-dialog.component.html',
  styleUrl: './cobranza-form-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CobranzaFormDialog implements OnInit{
  private formBuilder = inject(FormBuilder);
  cobranzaForm!: FormGroup
  constructor(
    public dialogRef: MatDialogRef<CobranzaFormDialog>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {

    const cobranzaData = this.data.consulta
    console.log(cobranzaData);
    const correoCabinaHas64 = cobranzaData.gcCorreoCabina
      ? cobranzaData.gcCorreoCabina.includes('@')
      : false;
    const correoComercialHas64 = cobranzaData.gcCorreoComercial
      ? cobranzaData.gcCorreoComercial.includes('@')
      : false;
    const correoGerenteHas64 = cobranzaData.gcCorreoGerente
      ? cobranzaData.gcCorreoGerente.includes('@')
      : false;

    this.cobranzaForm = this.formBuilder.group({
      cobranzaProcede: [cobranzaData?.gcProcede || ''],
      personaAutorizo: [cobranzaData?.gcQuienAutoriza || ''],
      responsableAutorizacion: [cobranzaData?.gcResponsable || ''],
      cuentaCobertura: [cobranzaData?.gcTieneCobertura || ''],
      coberturasAfectadas: [cobranzaData.gcCoberturasAfectadas || 'Asistencia Vial'],
      motivoAutorizacion: [cobranzaData?.gcMotivo || ''],
      costoNA: [cobranzaData?.gcCostoNa || ''],
      motivoNoSiniestro: [cobranzaData?.gcMotivoSiniestro || ''],
      concepto: [cobranzaData?.gcConcepto || ''],
      correoComercial: correoComercialHas64
        ? cobranzaData.gcCorreoComercial.split('@')[0]
        : cobranzaData.gcCorreoComercial,
      correoCabina: correoCabinaHas64
        ? cobranzaData.gcCorreoCabina.split('@')[0]
        : cobranzaData.gcCorreoCabina,
      correoGerente: correoGerenteHas64
        ? cobranzaData.gcCorreoGerente.split('@')[0]
        : cobranzaData.gcCorreoGerente,
      comentarios: [cobranzaData?.gcComentarios || ''],
    });

    this.cobranzaForm.disable();
  }


}
