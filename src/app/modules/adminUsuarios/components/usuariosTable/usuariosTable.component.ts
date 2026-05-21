import { CommonModule, LowerCasePipe } from '@angular/common';
import { AfterViewChecked, AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, inject, Input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BodyUsuario } from '../../interfaces/usuariosTable.interface';
import { UsuariosService } from '../../services/usuarios.service';
import { Subscription } from 'rxjs';
import { TabService } from '../../services/tableroUsuario.service';
import { ConfirmComponent } from '../../../report/dialogs/confirm/confirm.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PermisosPerfilService } from '../../../../services/permisosPerfil.service';



@Component({
  selector: 'app-usuarios-table',
  standalone: true,
  imports: [
    CommonModule,
        MatFormFieldModule,
        MatInputModule,
        MatTableModule,
        MatCardModule,
        MatDialogModule,
        MatIconModule,
        MatChipsModule,
        MatButtonModule,
        MatTooltipModule,
        MatProgressSpinnerModule
  ],
  templateUrl: './usuariosTable.component.html',
  styleUrl: './usuariosTable.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuariosTableComponent implements OnInit, AfterViewInit{
  private usuarioService = inject(UsuariosService)
  private tabService = inject(TabService);
  private subscriptions = new Subscription();
  private cdr = inject(ChangeDetectorRef);
  private dialogRef = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private permisosService = inject(PermisosPerfilService);

  //Varibales para el manejo de la tabla
  @ViewChildren('rowRef', { read: ElementRef }) rowRefs!: QueryList<ElementRef<HTMLTableRowElement>>;
  selectedRow: BodyUsuario | null = null;
  currentRowIndex: number = -1;
  puedeModificar = true

  public loading: boolean = false;
  dataSource = new MatTableDataSource<BodyUsuario>();
  displayedColumns: string[] = ['usuario','nombre', 'email', 'oficina', 'extension','perfil','actions', 'estatus'];


  @Input() refreshUsersEvent! : EventEmitter<void>;

  ngOnInit(): void {
    this.getUsers();

    this.refreshUsersEvent.subscribe(() => {
      this.getUsers();
    })
    this.puedeModificar = this.permisosService.puedeModificar(this.permisosService.getRutaActual());
  }

  ngAfterViewInit(): void {
    this.focusRow(0);
  }

  getUsers(): void{
    this.loading = true;
    this.subscriptions.add(
      this.usuarioService.getUsuarios().subscribe((data) => {
        this.dataSource.data = data.body;
        setTimeout(() => {
          this.focusRow(0);
          this.loading = false;
          this.cdr.detectChanges();
        }, 0)
      })
    );
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource.filter = filterValue;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  handleKeyDown(event: KeyboardEvent, data: BodyUsuario, index: number): void {
      switch (event.key) {
        case 'ArrowDown':
          this.navigateDown(index);
          break;
        case 'ArrowUp':
          this.navigateUp(index);
          break;
        case 'Enter':
          this.irRenovacion(data.id.toString());
          event.preventDefault();
          break;
      }
    }

     navigateDown(index: number): void {
      if (index + 1 < this.dataSource.data.length) {
        this.focusRow(index + 1);
      }
    }

     navigateUp(index: number): void {
      if (index - 1 >= 0) {
        this.focusRow(index - 1);
      }
    }

     focusRow(index: number): void {
      this.currentRowIndex = index;
      this.selectedRow = this.dataSource.data[index];

      this.rowRefs?.forEach((row, i) => {
        row.nativeElement.classList.toggle('focused-row', i === index);
      });

      this.rowRefs?.toArray()[index]?.nativeElement?.focus();
    }

    irRenovacion(id: string){
      this.tabService.cambiarTab(2, id);
    }

    resetPassword(row: BodyUsuario){
      const dialog = this.dialogRef.open(ConfirmComponent, {
        data: {
          titulo: 'Información',
          descripcion: `¿Estás seguro de que deseas restablecer la contraseña de ${ row.usuario.toLocaleLowerCase() }?`,
          tipo: 'confirm',
          botones: ['Aceptar', 'Cancelar']
        },
        disableClose:true
      });


      dialog.afterClosed().subscribe(result => {
        console.log(result);

        if(result){
          console.log('Informacion de Row: ',row)
          const data = {
            nombreUsuario: row.nombreUsuario,
            apellidoPaterno: row.apellidoPaterno,
            apellidoMaterno: row.apellidoMaterno,
            idPerfil: row.idPerfil,
            extension: row.extension,
            oficina: row.oficina,
            estatus: row.estatus,
            usuario: row.usuario,
            secret: 'qualitas',
            lastConnection: row.lastConnection ? row.lastConnection.toString() : null,
            lastSecretChange: row.lastSecretChange ? row.lastSecretChange.toString() : null,
            secretChange: 0,
            secretPolicy: 90
          }

          this.usuarioService.updateUserById(row.id, data).subscribe({
            next: (response) => {
              console.log(response);
              this.snackBar.open('Contraseña restablecida correctamente', 'Cerrar', {
                duration: 4000,
                panelClass: ['success-snackbar', 'custom-snackbar'],
                verticalPosition: 'top',
                horizontalPosition: 'end'
              });
            },
            error: (error) => {
              console.error(error);
              this.snackBar.open(error.msg, 'Cerrar', {
                duration: 4000,
                panelClass: ['error-snackbar', 'custom-snackbar'],
                verticalPosition: 'top',
                horizontalPosition: 'end'
              });
            }
          })


        } else{
          dialog.close();
        }
      })
    }
}
