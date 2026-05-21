import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

interface ConfirmData {
  titulo: string;
  descripcion: string;
  tipo: string;
  botones: any;
}

@Component({
  selector: 'app-confirm',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatIconModule
  ],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss'
})
export class ConfirmComponent {

  constructor(public confirmRef: MatDialogRef<ConfirmComponent>, @Inject(MAT_DIALOG_DATA) public data: ConfirmData) {}

  ngOnInit() {
    console.log(this.data);
  }

  cancel() {
    this.confirmRef.close(false);
  }

  accept(): void {
    this.confirmRef.close(true);
  }

}
