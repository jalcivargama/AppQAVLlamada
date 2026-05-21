import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-modal-tatuajes',
  standalone: true,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatDialogClose
],
  templateUrl: './modal-tatuajes.component.html',
  styleUrl: './modal-tatuajes.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalTatuajes {

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
  ){

  }
}
