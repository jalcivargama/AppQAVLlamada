import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, input, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { ReportPendiente } from '../../../../interfaces/report-pendiente.interface';
import { CommonModule } from '@angular/common';
import { MatIcon, MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-pendiente-sin-poliza',
  standalone: true,
  imports: [
    MatCardModule,
    MatChipsModule,
    CommonModule,
    MatIconModule
  ],
  templateUrl: './pendiente-sin-poliza.component.html',
  styleUrl: './pendiente-sin-poliza.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PendienteSinPolizaComponent implements OnInit {
  private intervalId!: any;
  private cdr = inject(ChangeDetectorRef);

  public minutes: string = '';
  public isLoading = true;

  // Entrada
  public sinPoliza = input.required<any>();

  ngOnInit(): void {
    // Simulamos un pequeño delay para que se note el skeleton
    setTimeout(() => {
      if (this.sinPoliza()) {
        this.isLoading = false;
        this.startTimer();
      }
    }, 0); // Ajusta este tiempo según tu caso real
  }

  startTimer(): void {
    this.intervalId = setInterval(() => {
      this.minutes = this.calcularTiempoRespuesta(new Date(this.sinPoliza().fechaReporte.split('.')[0]));
      this.cdr.detectChanges();
    }, 1000);
  }

  calcularTiempoRespuesta(tiempoRevision: Date): string {
    const diffMs = Date.now() - new Date(tiempoRevision).getTime();
    // const minutos = Math.floor((diffMs / (1000 * 60)) % 60);
    const minutos = Math.floor(diffMs / (1000 * 60));
    const segundos = Math.floor((diffMs / 1000) % 60);

    return `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
  }
}

