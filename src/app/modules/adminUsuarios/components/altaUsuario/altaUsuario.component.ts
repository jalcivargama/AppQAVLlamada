import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { EnterNavigationDirective } from '../../../monitor/directives/EnterNavigationDirective.directive';
import { BehaviorSubject, combineLatest, combineLatestWith, map, Observable, of, startWith } from 'rxjs';
import { CrearUsuario } from '../../interfaces/altaUsuario.interface';
import { UsuariosService } from '../../services/usuarios.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CatalogosService } from '../../services/catalogos.service';
import { BodyOficina, CatalogoOficina } from '../../interfaces/catalogoOfna.interface';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
import { BodyPerfiles } from '../../interfaces/catalogoPerfiles.interface';
import { PermisosPerfilService } from '../../../../services/permisosPerfil.service';
import { validateLetters, validateNumber, validateSpecialsCharacters } from '../../../../shared/utils';



@Component({
  selector: 'app-alta-usuario',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatSlideToggleModule,
    MatRadioModule,
    EnterNavigationDirective,
    MatAutocompleteModule,
    MatSelectModule
  ],
  templateUrl: './altaUsuario.component.html',
  styleUrl: './altaUsuario.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AltaUsuarioComponent implements OnInit {
    @ViewChild('extensionField') extensionField!: ElementRef<HTMLInputElement>;
    @ViewChild('oficinasField') oficinasField!: ElementRef<HTMLInputElement>;
  private _snackBar = inject(MatSnackBar);
  usuarioForm!: FormGroup;
  private fb = inject(FormBuilder)
  private usuarioService = inject(UsuariosService);

  public puedoCrear = true;
  private catalogosService = inject(CatalogosService);
  private permisosService = inject(PermisosPerfilService);

  private oficinas = new BehaviorSubject<BodyOficina[]>([]);
  public perfiles = signal([] as BodyPerfiles[]);


  ngOnInit(): void {

    this.usuarioForm = this.fb.group({
      nombre: ['', Validators.required],
      apellidoPaterno: ['', Validators.required],
      apellidoMaterno: ['', Validators.required],
      usuario: ['', Validators.required],
      perfil: ['', Validators.required],
      password: ['qualitas', Validators.required],
      extension: ['', Validators.required],
      estatus: ['', Validators.required]
    });

    // Escuchar cambios en 'nombre', 'apellidoPaterno' y 'apellidoMaterno' para generar el usuario
    this.usuarioForm.get('nombre')?.valueChanges.subscribe(() => this.generarUsuario());
    this.usuarioForm.get('apellidoPaterno')?.valueChanges.subscribe(() => this.generarUsuario());
    this.usuarioForm.get('apellidoMaterno')?.valueChanges.subscribe(() => this.generarUsuario());


    //obtiene las oficinas
    this.getOficinas();
    this.getPerfiles();


    this.puedoCrear = this.permisosService.puedeCrear(this.permisosService.getRutaActual()); //Se asigna true/false dependiendo de los permisos del perfil
    console.log('Permisos de registrar en Usuarios: ', this.puedoCrear)
    console.log('Formulario invalido:',this.usuarioForm.invalid)

    if(!this.puedoCrear){
      this.usuarioForm.disable();
      this.idControl.disable();
    }
  }


  getOficinas() {
    this.catalogosService.getOficinas().subscribe((response) => {
      this.oficinas.next(response.body);
    });

  }

  getPerfiles(){
    this.catalogosService.getPerfiles().subscribe((response) => {
      this.perfiles.set(response.body);
    });
  }

  generarUsuario() {

    const nombre = this.usuarioForm.get('nombre')?.value || '';
    const apellidoPaterno = this.usuarioForm.get('apellidoPaterno')?.value || '';
    const apellidoMaterno = this.usuarioForm.get('apellidoMaterno')?.value || '';


    if (nombre && apellidoPaterno && apellidoMaterno) {
      const usuarioGenerado = `${nombre.charAt(0).toLowerCase()}${apellidoPaterno.toLowerCase()}_${apellidoMaterno.toLowerCase()}`;
      this.usuarioForm.get('usuario')?.setValue(usuarioGenerado, { emitEvent: false });
    } else {
      this.usuarioForm.get('usuario')?.setValue('', { emitEvent: false });
    }
  }



  guardarUsuario() {
    const data: CrearUsuario = {
      usuario: this.usuarioForm.get('usuario')?.value.toString().toUpperCase(),
      idPerfil: this.usuarioForm.get('perfil')?.value.toString().toUpperCase(),
      nombreUsuario: this.usuarioForm.get('nombre')?.value.toString().toUpperCase(),
      apellidoPaterno: this.usuarioForm.get('apellidoPaterno')?.value.toString().toUpperCase(),
      apellidoMaterno: this.usuarioForm.get('apellidoMaterno')?.value.toString().toUpperCase(),
      extension: this.usuarioForm.get('extension')?.value.toString().toUpperCase(),
      oficina: this.idControl.value!.idOficina,
      secret: this.usuarioForm.get('password')?.value,
      estatus: this.usuarioForm.get('estatus')?.value.toString().toUpperCase(),
      lastConnection: '',
      lastSecretChange: '',
      secretChange: 0,
      secretPolicy: 365
    };

    console.log(data);
    this.usuarioService.createUser(data).subscribe({
      next: (response) => {
        console.log('Usuario creado:', response);
        this.openSnackBar('Usuario creado correctamente', 'Cerrar', 4000, 'success-snackbar');
        this.limpiarFormulario();
      },
      error: (error) => {
        this.openSnackBar('Ocurrio un error inesperado', 'Cerrar', 4000, 'error-snackbar');
      }
    })
}


  openSnackBar(msg: string, act: string, duration: number, info:string) {
    this._snackBar.open(msg, act, {
      horizontalPosition: 'end',
      verticalPosition: 'top',
      duration: duration,
      panelClass: [info, 'custom-snackbar']
    });
  }

  limpiarFormulario() {
    const valorNoLimpiar = this.usuarioForm.get('password')?.value;
    this.usuarioForm.reset();
    this.usuarioForm.patchValue({ password: valorNoLimpiar });
    this.idControl.reset()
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

      setTimeout(() => {
        this.extensionField.nativeElement.focus();
      }, 0);
    }


    onPerfilSeleccionado(event:any){
      event.source.close();
      this.oficinasField.nativeElement.focus();

    }

    displayFn(item?: BodyOficina): string {
      return item ? `${item.idOficina} | ${item.oficina}` : '';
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
