import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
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

interface ThirdPhoneData {
  exercise: string;
}

@Component({
  selector: 'app-third-phone',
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
    MatIconModule,
    FormsModule
  ],
  templateUrl: './third-phone.component.html',
  styleUrl: './third-phone.component.scss'
})
export class ThirdPhoneComponent {

  phoneThree: string = '';

  constructor(public thirdPhoneRef: MatDialogRef<ThirdPhoneComponent>, @Inject(MAT_DIALOG_DATA) public data: ThirdPhoneData) {}

  ngOnInit() {
    console.log(this.data);
  }

  cancel() {
    this.thirdPhoneRef.close(-1);
  }

  accept(): void {
    this.thirdPhoneRef.close(this.phoneThree);
  }
}
