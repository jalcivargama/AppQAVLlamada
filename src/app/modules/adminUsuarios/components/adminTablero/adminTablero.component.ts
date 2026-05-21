import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, EventEmitter, inject, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabChangeEvent, MatTabGroup, MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AltaUsuarioComponent } from "../altaUsuario/altaUsuario.component";
import { UsuariosTableComponent } from "../usuariosTable/usuariosTable.component";
import { RenovacionUsuarioComponent } from "../renovacionUsuario/renovacionUsuario.component";
import { TabService } from '../../services/tableroUsuario.service';

@Component({
  selector: 'app-admin-tablero',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatCardModule,
    MatDialogModule,
    MatIconModule,
    MatChipsModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatButtonModule,
    AltaUsuarioComponent,
    UsuariosTableComponent,
    RenovacionUsuarioComponent
],
  templateUrl: './adminTablero.component.html',
  styleUrl: './adminTablero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminTableroComponent implements OnInit, AfterViewInit {

  @ViewChild('tabGroup') tabGroup!: MatTabGroup;

  private tabService = inject(TabService);
  public refreshUsersEvent = new EventEmitter<void>();

  ngOnInit(): void {
    this.tabService.tabIndex$.subscribe(index => {
      if (this.tabGroup) {
        if (index !== undefined) {
          this.tabGroup.selectedIndex = index;
          console.log('index:', index);
        } else {
          this.tabGroup.selectedIndex = 0;
        }
      }
    });
  }


  ngAfterViewInit() {
    // Aseguramos que tabGroup esté completamente inicializado
    if (!this.tabGroup) {
      console.error('MatTabGroup no se ha inicializado correctamente');
    }
  }

  onTabChange(event : MatTabChangeEvent){
    if(event.index === 0){
      this.refreshUsersEvent.emit();
    }
  }
}
