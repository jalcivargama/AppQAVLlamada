import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Inject,
  inject,
  OnInit,
  ViewChild,
  AfterViewChecked,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ReporteService } from '../../services/reporte.service';
import { BodyBitacora } from '../../interfaces/bitacoraGet.interface';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-bitacora-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatDialogModule,
    ReactiveFormsModule,
  ],
  templateUrl: './bitacoraModal.component.html',
  styleUrl: './bitacoraModal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BitacoraModalComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer', { static: false })
  messagesContainer!: ElementRef;
  private formBuilder = inject(FormBuilder);
  private reportSevice = inject(ReporteService);
  public dataMessages: BodyBitacora[] = [];
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);
  public userSession: string = '';
  private shouldScrollToBottom = false;
  public BitacoraMessageForm!: FormGroup;

  constructor(@Inject(MAT_DIALOG_DATA) public bitacoraData: any) {}

  ngOnInit(): void {
    this.getUsuario();
    this.getBitacora();
    this.BitacoraMessageForm = this.formBuilder.group({
      mensajeBitacora: ['', Validators.required],
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }
  private scrollToBottom(): void {
    try {
      if (this.messagesContainer?.nativeElement) {
        const element = this.messagesContainer.nativeElement;
        element.scrollTop = element.scrollHeight;
      }
    } catch (err) {
      console.error('Error al hacer scroll:', err);
    }
  }

  getUsuario() {
    this.userSession = this.authService.userData().sub;
    console.log(this.userSession);
  }

  getBitacora() {
    const idReporte = this.bitacoraData.reporteID;
    const idBeneficio = this.bitacoraData.beneficioID;

    this.reportSevice.getBitacora(idReporte, idBeneficio).subscribe({
      next: (response) => {
        if (response.body && Array.isArray(response.body)) {
          this.dataMessages = response.body
            .filter((msg) => msg && msg.fechaRegistro)
            .sort((a, b) => {
              // Ordenar de más antiguo a más reciente
              return (
                new Date(a.fechaRegistro).getTime() -
                new Date(b.fechaRegistro).getTime()
              );
            });
        } else {
          this.dataMessages = [];
        }

        console.log('Mensajes ordenados:', this.dataMessages);
        this.shouldScrollToBottom = true;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error al obtener bitácora:', error);
        this.dataMessages = [];
        this.cdr.markForCheck();
      },
    });
  }

  enviarMensaje() {
    const request = {
      idReporte: this.bitacoraData.reporteID.toString(),
      idServicio: this.bitacoraData.beneficioID,
      bitacora: this.BitacoraMessageForm.value.mensajeBitacora,
      idUsuario: this.userSession,
      fechaRegistro: new Date().toISOString(),
      fechaVisto: null,
      origen: 'NOTAS',
      claveProveedor: null,
    };

    this.reportSevice.postBitacora(request).subscribe({
      next: (response) => {
        this.getBitacora();
        this.shouldScrollToBottom = true;
        this.cdr.markForCheck();
        this.BitacoraMessageForm.reset();
      },
    });
  }
}
