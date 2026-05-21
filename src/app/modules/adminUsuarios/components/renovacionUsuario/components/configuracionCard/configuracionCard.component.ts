import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { PerfilesPantallaTll } from '../../../../interfaces/singleUsuario.inteface';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-configuracion-card',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatSlideToggleModule,
    MatIconModule,
    MatDividerModule,
    MatButtonModule,
    MatButtonToggleModule,
    FormsModule
  ],
  templateUrl: './configuracionCard.component.html',
  styleUrl: './configuracionCard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfiguracionCardComponent {

  public configuracion = input.required<PerfilesPantallaTll>();
 }
