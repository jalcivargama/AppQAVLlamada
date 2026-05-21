import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { BodyHistorial } from '../../../../interfaces/historialReporte.interface';

@Component({
  selector: 'app-modal-historial-reporte',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatCardModule,
    MatChipsModule,
    // MatTableModule, // Removed for timeline implementation
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './modal-historial-reporte.html',
  styleUrl: './modal-historial-reporte.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalHistorialReporte {
  // displayedColumns: string[] = ['usuario', 'fecharegistro', 'evento', 'descripcion']; // Removed for timeline implementation

  constructor(
    public dialogRef: MatDialogRef<ModalHistorialReporte>,
    @Inject(MAT_DIALOG_DATA) public data: BodyHistorial[]
  ) {}

  cerrar(): void {
    this.dialogRef.close();
  }

  formatearFecha(fecha: Date | string): string {
    const date = new Date(fecha);
    return date.toLocaleString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  trackByFn(index: number, item: BodyHistorial): any {
    return item.fecharegistro;
  }

  isLastItem(index: number): boolean {
    return index === 0;
  }
}
