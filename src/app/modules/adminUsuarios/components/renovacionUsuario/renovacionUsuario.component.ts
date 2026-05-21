import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, inject, OnInit, QueryList, signal, ViewChildren } from '@angular/core';
import { TabService } from '../../services/tableroUsuario.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { UsuariosService } from '../../services/usuarios.service';
import { Body } from '../../interfaces/singleUsuario.inteface';
import { CommonModule } from '@angular/common';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { ConfiguracionCardComponent } from './components/configuracionCard/configuracionCard.component';
import { MatSelectModule } from '@angular/material/select';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { BehaviorSubject, combineLatest, map, Observable, of, startWith } from 'rxjs';
import { CrearUsuario } from '../../interfaces/altaUsuario.interface';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { CatalogosService } from '../../services/catalogos.service';
import { BodyOficina, CatalogoOficina } from '../../interfaces/catalogoOfna.interface';
import { BodyPerfiles } from '../../interfaces/catalogoPerfiles.interface';
import { PermisosPerfilService } from '../../../../services/permisosPerfil.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { validateLetters, validateSpecialsCharacters, validateNumber } from '../../../../shared/utils';



@Component({
  selector: 'app-renovacion-usuario',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatCardModule,
    MatListModule,
    MatGridListModule,
    MatToolbarModule,
    MatTableModule,
    MatChipsModule,
    MatSelectModule,
    ReactiveFormsModule,
    MatIconModule,
    MatInputModule,
    MatAutocompleteModule,


    ConfiguracionCardComponent
  ],
  templateUrl: './renovacionUsuario.component.html',
  styleUrl: './renovacionUsuario.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RenovacionUsuarioComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  usuarioForm!: FormGroup;

  private tabService = inject(TabService);
  private usuarioService = inject(UsuariosService);
  private catalogosService = inject(CatalogosService);
  private permisosService = inject(PermisosPerfilService);
  private snackBar = inject(MatSnackBar);


  public usuario = signal<Body>({} as Body);
  public perfiles = signal([] as BodyPerfiles[]);
  private oficinas = new BehaviorSubject<BodyOficina[]>([]);
  public perfilUsuario = '';

  public actualizarBandera: boolean = false;
  public tengoID: boolean = false;
  public puedeModificar = true;

  ngOnInit(): void {

    this.getOficinas();
    this.usuarioForm = this.fb.group({
      nombre: ['', Validators.required],
      apellidoPaterno: ['', Validators.required],
      apellidoMaterno: ['', Validators.required],
      idPerfil: ['', Validators.required],
      extension: ['', Validators.required],
      estatus: ['', Validators.required]
    });

    // Obtener el usuario y actualizar el formulario con sus valores

    this.getDataUser()
    this.getPerfiles()

    this.puedeModificar = this.permisosService.puedeModificar(this.permisosService.getRutaActual());

    console.log('Permisos de modificar: ', this.puedeModificar);
    if(!this.puedeModificar){
      this.usuarioForm.disable();
      this.idControl.disable();
    }

  }



  getDataUser() {
    this.tabService.idUsuario$.subscribe((id) => {
      if (id) {
        console.log('ID:', id);
        this.tengoID = true
        this.cdr.detectChanges(); //fuerza los cambios en la vista para la asignación de la bandera
        console.log('Estado de la bandera', this.tengoID);
        this.usuarioService.getUserById(id).subscribe((data) => {
          this.usuario.set(data.body);
          this.usuarioForm.patchValue({
            nombre: data.body.nombreUsuario,
            apellidoPaterno: data.body.apellidoPaterno,
            apellidoMaterno: data.body.apellidoMaterno,
            idPerfil: data.body.idPerfil,
            extension: data.body.extension,
            estatus: data.body.estatus
          });
          this.idControl.patchValue({
            idOficina: data.body.oficina,
            oficina: data.body.nombreoficina //Este campo sera traido con la informacion extra que le pedi a VIC
          })
          this.perfilUsuario = data.body.perfilesPantallaTll[0].perfilNombre;
        });
      }
    });
  }

  getPerfiles() {
    this.catalogosService.getPerfiles().subscribe((response) => {
      this.perfiles.set(response.body);
    });
  }

  getOficinas() {
    this.catalogosService.getOficinas().subscribe((response) => {
      this.oficinas.next(response.body);
    });
  }


  idControl = new FormControl<BodyOficina | null>(null);
  selectedDescription: string = '';
  filteredOptions: Observable<BodyOficina[]> = combineLatest([
    this.idControl.valueChanges.pipe(startWith('')),
    this.oficinas.asObservable()
  ]).pipe(
    map(([value, oficinas]) => this.filter(typeof value === 'string' || typeof value === 'number' ? value : '', oficinas))
  );

  filter(value: string | number, options: BodyOficina[]): BodyOficina[] {
    if (!options.length) return [];

    const filterValue = String(value).toLowerCase();
    return options.filter(option =>
      String(option.idOficina).includes(filterValue) ||
      option.oficina.toLowerCase().includes(filterValue)
    );
  }
  onOptionSelected(event: MatAutocompleteSelectedEvent) {
    const selectedItem: BodyOficina = event.option.value; // Obtiene el objeto seleccionado
    this.selectedDescription = selectedItem.oficina; // Muestra el motivo en un label si es necesario
    this.idControl.setValue(selectedItem); // Guarda el objeto en el FormControl
  }

  displayFn(item?: BodyOficina): string {
    return item ? `${item.idOficina} | ${item.oficina}` : '';
  }



  irTabla() {
    this.tabService.cambiarTab(0);
    this.actualizarBandera = false;
  }

  actualizar() {
    this.actualizarBandera = true;
  }

  guardar() {
    this.actualizarBandera = false;

    //Creamos objeto con los datos del formulario
    const data: CrearUsuario = {
      nombreUsuario: this.usuarioForm.get('nombre')?.value,
      apellidoPaterno: this.usuarioForm.get('apellidoPaterno')?.value,
      apellidoMaterno: this.usuarioForm.get('apellidoMaterno')?.value,
      idPerfil: this.usuarioForm.get('idPerfil')?.value,
      extension: this.usuarioForm.get('extension')?.value,
      oficina: this.idControl.value!.idOficina,
      estatus: this.usuarioForm.get('estatus')?.value,

      usuario: this.usuario().usuario,
      secret: null,
      lastConnection: this.usuario().lastConnection?.toString(),
      lastSecretChange: this.usuario().lastSecretChange?.toString(),
      secretChange: this.usuario().secretChange,
      secretPolicy: this.usuario().secretPolicy ?? ''
    };
    // Llamar al servicio para actualizar el usuario
    console.table(data);
    this.usuarioService.updateUserById(this.usuario().id, data).subscribe({
      next:(response) => {
        console.log('Usuario Actualizado:', response)
        console.log('Trayendo la informacion nueva');
        this.getDataUser();
        this.cdr.detectChanges();
        this.snackBar.open('Usuario actualizado correctamente', 'Cerrar', {
          duration: 4000,
          panelClass: ['success-snackbar', 'custom-snackbar'],
          verticalPosition: 'top',
          horizontalPosition: 'end'
        });
      },
      error: (error) => {
        console.error('Error al actualizar el usuario:', error);
        this.snackBar.open(error.msg, 'Cerrar', {
          duration: 4000,
          panelClass: ['error-snackbar', 'custom-snackbar'],
          verticalPosition: 'top',
          horizontalPosition: 'end'
        });
      }
    })
  }

  cancelar() {
    if (this.actualizarBandera) {
      this.actualizarBandera = false;
    }
  }

  validateLetters(event: KeyboardEvent){
      validateLetters(event)
    }

    validateSpecialsCharacters(event : KeyboardEvent) {
      validateSpecialsCharacters(event)
    }

    validateNumber(event: KeyboardEvent) {
      validateNumber(event)
    }
}

