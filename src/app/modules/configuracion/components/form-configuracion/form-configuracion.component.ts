import { map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { MatTabsModule } from '@angular/material/tabs';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ConfigService } from '../../services/config.service';
import { BodyEstados, EstadosConfig } from '../../interfaces/estados.interface';
import { BodyConfiguracion } from '../../interfaces/configuracion.interface';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RequestForm } from '../../interfaces/request.interface';
import { BodyEdoUber, BodyMunUber } from '../../interfaces/estados-uber.interface';

@Component({
  selector: 'app-form-configuracion',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCheckboxModule,
    MatInputModule,
    MatTableModule,
    MatIconModule,
    MatTabsModule,
    MatButtonModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    FormsModule
],
  templateUrl: './form-configuracion.component.html',
  styleUrl: './form-configuracion.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormConfiguracionComponent implements OnInit{
  private cdr = inject(ChangeDetectorRef)
  public allSelected: boolean = false;
  private formBuilder = inject(FormBuilder);
  private configService = inject(ConfigService)
  private snackBar = inject(MatSnackBar);
  public estadosData: BodyEstados[] = [];
  public configPrincipal: BodyConfiguracion[] = [];
  public origenesVal: string[] = [];
  public estatusVal: string[] = [];
  public beneficiosVal: string[] = [];
  public equipoVal: string[] = [];
  public conexionSISE: string = '';
  public tiempoValCues: string = '';
  public tiempoValLlama: string = '';
  public tiempoValCuesUser: string = '';
  public tiempoSemaforoRevision: any
  public tiempoSemaforoRespuesta: any
  public estadoSeleccionado: string = '';
  public estadoSeleccionadoControl = new FormControl<BodyEdoUber | string>('');
  public estadosUber: BodyEdoUber[] = [];
  public filteredEstadosUber!: Observable<BodyEdoUber[]>;
  public municipiosUber = new MatTableDataSource<BodyMunUber>();
  configForm!: FormGroup
  configSist!: FormGroup;
  semaforoForm!: FormGroup;
  dataSource = new MatTableDataSource<BodyEstados>();
  displayedColumns: string[] = ['clave', 'entidad', 'aplica'];
  displayedColumnsUber: string[] = ['idMunicipio', 'municipio', 'coberturaUber'];
  origenes = [
    {
      id: 1,
      descripcion:'AMELIA'
    },
    {
      id: 2,
      descripcion:'QUALIBOT'
    },
    {
      id: 3,
      descripcion:'QMOVIL'
    },
    {
      id: 4,
      descripcion:'CABINAESP'
    }
  ]
  estatus = [
    {
      id: 1,
      descripcion:'PROCEDE'
    },
    {
      id: 2,
      descripcion:'NO PROCEDE'
    },
    {
      id: 3,
      descripcion:'REVISAR'
    },
    {
      id: 4,
      descripcion:'SIN POLIZA'
    }
  ]
  beneficios = [
    {
      id: 1,
      descripcion:'001 : GRUA'
    }
  ]
  conexiones = [
    {
      id: 0,
      descripcion:'0 : PROD'
    },
     {
      id: 1,
      descripcion:'1 : MTY'
    },
     {
      id: 2,
      descripcion:'2 : FRANKIE'
    }
  ]

  ngOnInit(): void {
    this.getEstados();
    this.getEstadosUber();
    this.getConfiguracion();
    this.configForm = this.formBuilder.group({
      origen: ['', [Validators.required]],
      status: ['', [Validators.required]],
      beneficio: ['', [Validators.required]],
      pesado: [],
      ligero: [],
      tiempoMaximoCues: [''],
      tiempoMaximoLlama:[''],
      tiempoMaximoCuesUser: [''],
    })
    this.configSist = this.formBuilder.group({
      conexiones: ['', [Validators.required]]
    });

    this.semaforoForm = this.formBuilder.group({
      tiempoRevisionVerde: ['', [Validators.required, Validators.min(1)]],
      tiempoRevisionAmarillo: ['', [Validators.required, Validators.min(1)]],
      tiempoRevisionRojo: ['', [Validators.required, Validators.min(1)]],
      tiempoRespuestaVerde: ['', [Validators.required, Validators.min(1)]],
      tiempoRespuestaAmarillo: ['', [Validators.required, Validators.min(1)]],
      tiempoRespuestaRojo: ['', [Validators.required, Validators.min(1)]]
    })
  }

  onCheckboxChange(checked: boolean, row: any): void {
    row.cuestionario = checked ? '1' : '0';
  }


  getEstados(){
    this.configService.getEstados().subscribe({
      next:(response) =>{
        console.log('Estados obtenidos:', response.body);
        this.estadosData = response.body
        this.dataSource.data = this.estadosData;
      },
      error:(error) =>{
        console.error('Error al obtener los estados:', error);
      }
    })
  }


  getConfiguracion(){
    this.configService.getConfiguracion().subscribe({
      next:(response) =>{
        this.configPrincipal = response.body
        console.log('Configuración obtenida:', response.body);
        this.setConfiguracion();
      },
      error:(error) =>{
        console.error('Error al obtener la configuración:', error);
        this.openSnackBar('Error al obtener la configuración', 'Cerrar', 4000, 'error-snackbar');
      }
    })
  }

  setConfiguracion() {
    this.origenesVal = this.obtnerValores('FILTRO ORIGEN CUESTIONARIO');
    this.tiempoSemaforoRevision = this.obtnerValores('SEMAFORO REVISION');
    this.tiempoSemaforoRespuesta = this.obtnerValores('SEMAFORO RESPUESTA');
    this.estatusVal = this.obtnerValores('FILTRO ESTUTUS POLIZA');
    this.beneficiosVal = this.obtnerValores('FILTRO BENEFICIOS');
    this.equipoVal = this.obtnerValores('FILTRO EQUIPO');
    this.tiempoValCues = this.configPrincipal.find(item => item.descripcion === 'MINUTOS MAXIMOS MONITOR CUESTIONARIO')?.valor || '';
    this.tiempoValLlama = this.configPrincipal.find(item => item.descripcion === 'MINUTOS MAXIMOS MONITOR LLAMADA')?.valor || '';
    this.tiempoValCuesUser = this.configPrincipal.find(item => item.descripcion === 'MINUTOS MAXIMOS MONITOR CUESTIONARIO CON USUARIO')?.valor || '';
    this.conexionSISE = this.configPrincipal.find(item => item.configuracion === 'CONEXION SISE')?.valor || '';

    console.log('Valores de tiempo:',  this.tiempoValCues, this.tiempoValLlama, this.conexionSISE, this.tiempoSemaforoRespuesta, this.tiempoSemaforoRevision);
    const origenIds = this.mapearStringsAIds(this.origenes, this.origenesVal);
    const estatusIds = this.mapearStringsAIds(this.estatus, this.estatusVal);
    const beneficioIds = this.mapearBeneficios(this.beneficios, this.beneficiosVal);
    const contieneLigero = this.equipoVal.includes('LIGERO');
    const contienePesado = this.equipoVal.includes('PESADO');

    const tiempoRevisionVerde = this.tiempoSemaforoRevision[0];
    const tiempoRevisionAmarillo = this.tiempoSemaforoRevision[1];
    const tiempoRevisionRojo = this.tiempoSemaforoRevision[2];
    const tiempoRespuestaVerde = this.tiempoSemaforoRespuesta[0];
    const tiempoRespuestaAmarillo = this.tiempoSemaforoRespuesta[1];
    const tiempoRespuestaRojo = this.tiempoSemaforoRespuesta[2];

    this.configForm.patchValue({
      origen: origenIds,
      status: estatusIds,
      beneficio: beneficioIds,
      ligero: contieneLigero,
      pesado: contienePesado,
      tiempoMaximoCues: this.tiempoValCues,
      tiempoMaximoLlama: this.tiempoValLlama,
      tiempoMaximoCuesUser: this.tiempoValCuesUser
    });
    this.configSist.patchValue({
      conexiones: Number(this.conexionSISE)
    });

    this.semaforoForm.patchValue({
      tiempoRevisionVerde: tiempoRevisionVerde,
      tiempoRevisionAmarillo: tiempoRevisionAmarillo,
      tiempoRevisionRojo: tiempoRevisionRojo,
      tiempoRespuestaVerde: tiempoRespuestaVerde,
      tiempoRespuestaAmarillo: tiempoRespuestaAmarillo,
      tiempoRespuestaRojo: tiempoRespuestaRojo
    })
  }

  guardarTodo(){
    this.guardarDataTable();
    this.guardarConfiguracionForm();
  }

  guardarDataTable(){
    const request = this.dataSource.data
    this.configService.actualizarDataTable(request).subscribe({
      next:(response) =>{
        console.log('Datos actualizados correctamente:', response);
        this.getEstados();
      }
    })
  }
  guardarConfiguracionForm(){
    const configuracionCuestionario = this.configForm.value;
    const configuracionSistema = this.configSist.value;
    const configuracionSemaforo = this.semaforoForm.value;
    const requestBody = this.crearRequestDesdeFormulario(configuracionCuestionario, configuracionSistema, configuracionSemaforo);
    console.log('Request final:', requestBody);

    this.configService.actuaizarConfiguracionForm(requestBody).subscribe({
      next:(response) =>{
        console.log('Configuración actualizada correctamente:', response.msg);
        this.getConfiguracion();
        this.openSnackBar('Configuración actualizada correctamente', 'Cerrar', 4000, 'success-snackbar');
      },
      error:(error) =>{
        console.error('Error al actualizar la configuración:', error);
        this.openSnackBar(error, 'Cerrar', 4000, 'error-snackbar');
      }
    })
  }
  handleSemaforoRespuesta(value: any){

    this.tiempoSemaforoRespuesta = Object.values(value).join(',');
    console.log('Datos mapeados de semaforo respuesta:',this.tiempoSemaforoRespuesta)

  }
  handleSemaforoRevision(value: any){
    this.tiempoSemaforoRevision = Object.values(value).join(',');
    console.log('Datos mapeados de semaforo revision:',this.tiempoSemaforoRevision)

  }
  crearRequestDesdeFormulario(configuracionCuestionario: any, configuracionSistema: any, configuracionSemaforo: any ): RequestForm[] {
    const origenesTexto = this.idsADescripciones(this.origenes, configuracionCuestionario.origen);
    const estatusTexto = this.idsADescripciones(this.estatus, configuracionCuestionario.status);
    const beneficiosTexto = this.idsABeneficios(this.beneficios, configuracionCuestionario.beneficio);

    const valoresRevision = this.obtenerValoresPorClave(configuracionSemaforo, 'Revision');
    const valoresRespuesta = this.obtenerValoresPorClave(configuracionSemaforo, 'Respuesta');

    const equipoTexto: string[] = [];
    if (configuracionCuestionario.ligero) equipoTexto.push('LIGERO');
    if (configuracionCuestionario.pesado) equipoTexto.push('PESADO');

    const request = [
      {
        idConfig: 7,
        configuracion: 'CONEXION SISE',
        valor: configuracionSistema.conexiones,
        operador: '=',
        descripcion: '0 = PROD  :  1 = MTY :  2 = FRANKI ',
        enable: '1'
      },
      {
        idConfig: 2,
        configuracion: 'MONITORPREGUNTAS',
        valor: origenesTexto.join(','),
        operador: '=',
        descripcion: 'FILTRO ORIGEN CUESTIONARIO',
        enable: '1'
      },
      {
        idConfig: 6,
        configuracion: 'MONITORPREGUNTAS',
        valor: configuracionCuestionario.tiempoMaximoLlama,
        operador: '>',
        descripcion: 'MINUTOS MAXIMOS MONITOR LLAMADA',
        enable: '1'
      },
      {
        idConfig: 1,
        configuracion: 'MONITORPREGUNTAS',
        valor: configuracionCuestionario.tiempoMaximoCues,
        operador: '>',
        descripcion: 'MINUTOS MAXIMOS MONITOR CUESTIONARIO',
        enable: '1'
      },
      {
        idConfig: 14,
        configuracion: 'MONITORPREGUNTAS',
        valor: configuracionCuestionario.tiempoMaximoCuesUser,
        operador: '>',
        descripcion: 'MINUTOS MAXIMOS MONITOR CUESTIONARIO CON USUARIO',
        enable: '1'
      },
      {
        idConfig: 3,
        configuracion: 'MONITORPREGUNTAS',
        valor: equipoTexto.join(','),
        operador: '=',
        descripcion: 'FILTRO EQUIPO',
        enable: '1'
      },
      {
        idConfig: 4,
        configuracion: 'MONITORPREGUNTAS',
        valor: beneficiosTexto.join(','),
        operador: null,
        descripcion: 'FILTRO BENEFICIOS',
        enable: '1'
      },
      {
        idConfig: 5,
        configuracion: 'MONITORPREGUNTAS',
        valor: estatusTexto.join(','),
        operador: '=',
        descripcion: 'FILTRO ESTUTUS POLIZA',
        enable: '1'
      },
      {
        idConfig: 10,
        configuracion: 'SEMAFORO REVISION',
        valor: valoresRevision,
        operador: '=',
        descripcion: 'SEMAFORO REVISION',
        enable: '1'
      },
      {
        idConfig: 11,
        configuracion: 'SEMAFORO RESPUESTA',
        valor: valoresRespuesta,
        operador: '=',
        descripcion: 'SEMAFORO RESPUESTA',
        enable: '1'
      },
    ];

    return request;
  }

  idsADescripciones(catalogo: { id: number, descripcion: string }[], ids: number[]): string[] {
    return catalogo
      .filter(item => ids.includes(item.id))
      .map(item => item.descripcion);
  }
  idsABeneficios(catalogo: { id: number, descripcion: string }[], ids: number[]): string[] {
    return catalogo
      .filter(item => ids.includes(item.id))
      .map(item => item.descripcion.slice(0, 3));
  }


  openSnackBar(msg: string, act: string, duration: number, style:string) {
    this.snackBar.open(msg, act, {
      horizontalPosition: 'end',
      verticalPosition: 'top',
      duration: duration,
      panelClass: [style, 'custom-snackbar']
    });
  }

  obtnerValores(descripcion: string): string[]{
    const config = this.configPrincipal.find(item => item.descripcion === descripcion);
    return config?.valor ? config.valor.split(',') : [];
  }

  obtenerValoresPorClave(objeto: Record<string, string>, textoFiltro: string): string {
  return Object.keys(objeto)
    .filter(key => key.includes(textoFiltro))
    .map(key => objeto[key])
    .join(',');
}

  mapearStringsAIds(catalogo: { id: number, descripcion: string }[], valores: string[]): number[] {
    return catalogo
      .filter(item => valores.includes(item.descripcion))
      .map(item => item.id);
  }
  mapearBeneficios(catalogo: { id: number, descripcion: string }[], valores: string[]): number[] {
    return catalogo
      .filter(item => valores.includes(item.descripcion.slice(0, 3)))
      .map(item => item.id);
  }
  getEstadosUber(){
    this.configService.getEstadosUber().subscribe({
      next: (response) => {
        this.estadosUber = response.body;
        this.filteredEstadosUber = this.estadoSeleccionadoControl.valueChanges.pipe(
          startWith(''),
          map(value => {
            const filterValue = typeof value === 'string' ? value : value?.estado || '';
            return this._filterEstados(filterValue);
          })
        );
        // Set initial value if estadoSeleccionado is set
        if (this.estadoSeleccionado) {
          const selectedEstado = this.estadosUber.find(e => e.claveEstado === this.estadoSeleccionado);
          if (selectedEstado) {
            this.estadoSeleccionadoControl.setValue(selectedEstado);
          }
        }
      },
      error: (error) => {
        this.openSnackBar(error, 'Cerrar', 4000, 'error-snackbar');
      }
    })
  }

  private _filterEstados(value: string): BodyEdoUber[] {
    const filterValue = value.toLowerCase();
    return this.estadosUber.filter(estado => estado.estado.toLowerCase().includes(filterValue));
  }

  onEstadoSelected(event: any) {
    this.estadoSeleccionado = event.option.value.claveEstado;
    this.cargarMunicipios(this.estadoSeleccionado);
  }

  displayEstado(estado: BodyEdoUber | string): string {
    return typeof estado === 'string' ? estado : estado?.estado || '';
  }

  cargarMunicipios(estadoId: string) {
    this.configService.getMunicipio(estadoId).subscribe({
      next: (response) => {
        this.municipiosUber.data = response.body
        if (this.municipiosUber.data.length > 0) {
          this.allSelected = this.municipiosUber.data.every(item => item.coberturaUber === '1');
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.openSnackBar(error, 'Cerrar', 4000, 'error-snackbar');
      }
    })

  }
  onCheckboxChangeMunicipio(checked: boolean, row: any): void {
    row.coberturaUber = checked ? '1' : '0';
  }

  guardarEstados(){
    const request = this.municipiosUber.data
    this.configService.putMunicipio(request).subscribe({
      next: (response) => {
        this.openSnackBar('Configuración actualizada correctamente', 'Cerrar', 4000, 'success-snackbar');
        this.cargarMunicipios(this.estadoSeleccionado)
      },
      error: (error) => {
        this.openSnackBar(error, 'Cerrar', 4000, 'error-snackbar');
      }
    })
  }

  selectAll() {
    this.municipiosUber.data.forEach(item => {
      item.coberturaUber = this.allSelected ? '1' : '0';
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.municipiosUber.filter = filterValue.trim().toLowerCase();
  }
}
