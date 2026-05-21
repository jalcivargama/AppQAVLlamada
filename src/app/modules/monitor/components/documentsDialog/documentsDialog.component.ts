import { Conceptos } from './../../interfaces/conceptoCatalog.interface';
import { CatalogInformationService } from './../../services/catalogInformation.service';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Inject,
  inject,
  model,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { SignalEventsService } from '../../services/SignalEvents.service';
import { dataSortedMonitor } from '../../interfaces/reporteDataSortedMonitor.interface';
import { BodyConceptosCorreo } from '../../interfaces/conceptosCorreo.interface';
import { CorreoRequest } from '../../interfaces/correoData.interface';
import { BodyCar } from '../../interfaces/dataCar.interface';
import { ReporteService } from '../../services/reporte.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EnterNavigationDirective } from '../../directives/EnterNavigationDirective.directive';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-documents-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIcon,
    MatProgressBarModule,
    MatCardModule,
    MatLabel,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatSelect,
    EnterNavigationDirective
  ],
  templateUrl: './documentsDialog.component.html',
  styleUrl: './documentsDialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentsDialogComponent implements OnInit, AfterViewInit {
  @ViewChild('destinatarioRef') destinatarioRef!: ElementRef<HTMLInputElement>;

  private dialogRef = inject(MatDialogRef<DocumentsDialogComponent>);
  private cdr = inject(ChangeDetectorRef);
  private signalEventService = inject(SignalEventsService);
  private CatalogInformationService = inject(CatalogInformationService);
  private fb = inject(FormBuilder);
  private reporteService = inject(ReporteService)
  private _snackBar = inject(MatSnackBar);

  public isLoading = false;
  public isCompleted = false;
  public correoForm!: FormGroup;
  public dataReport: dataSortedMonitor | null =
    this.signalEventService.temporaryDataSignal();
  public dataCar: BodyCar | null =
    this.signalEventService.temporaryCarDataSignal();
  get destinatariosFormArray(): FormArray {
    return this.correoForm.get('destinatariosOpcionales') as FormArray;
  }
  public isUploading = false;
  public uploadedFiles: File[] = [];
  public conceptosCorreo: BodyConceptosCorreo[] = [];
  public viaComunicacion = [
    {
      id: 1,
      name: 'Correo',
    },
    {
      id: 2,
      name: 'Teams',
    },
    {
      id: 3,
      name: 'Telefonica',
    },
    {
      id: 4,
      name: 'WhatsApp',
    },
  ];

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.destinatarioRef.nativeElement.focus();
      this.cdr.detectChanges();
    }, 500);
  }

  ngOnInit(): void {
    const conceptoInfo = this.data.concepto ? this.data.concepto.concepto : 'Desconocido';
    console.log('DocumentsDialogComponent initialized with data:', this.data);
    this.getCatalogoConceptosCorreo();
    this.correoForm = this.fb.group({
      correoComercial: [(this.data.correoComercial).trim() + '@qualitas.com.mx', Validators.required],
      correoCabina: [this.data.correoCabina.trim() + '@qualitas.com.mx', Validators.required],
      correoGerente: [this.data.correoGerente ? this.data.correoGerente.trim() + '@qualitas.com.mx' : ''],
      asunto: [`AVISO DE AUTORIZACION DE REPORTE: ${this.dataReport?.reportesise || this.dataReport?.reportesac}`, Validators.required],
      nombre: ['', Validators.required],
      viaComunicacion: ['', Validators.required],
      conceptoCorreo: [conceptoInfo],
      comentarioAdicional: [''],
      document:[''],
      destinatariosOpcionales: this.fb.array([this.fb.control('')]),
    });

    this.correoForm.statusChanges.subscribe(status => {
      console.log('Status:', status);
      this.signalEventService.updateCorreFormValid(this.correoForm.valid);
      this.cdr.detectChanges();
    })
  }

  getCatalogoConceptosCorreo() {
    this.CatalogInformationService.getConceptoCorreo().subscribe({
      next: (response) => {
        this.conceptosCorreo = response.body;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al obtener los conceptos de correo:', error);
      },
    });
  }

  // onFileDropped(event: DragEvent): void {
  //   event.preventDefault();
  //   if (event.dataTransfer) {
  //     this.isUploading = true;
  //     this.onFilesSelected(event.dataTransfer.files);
  //   }
  // }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.isUploading = true;
      this.onFilesSelected(input.files);
    }
  }

  onFilesSelected(files: FileList): void {
    const selectedFilesArray = Array.from(files);
    this.uploadedFiles = [...this.uploadedFiles, ...selectedFilesArray];

    setTimeout(() => {
      this.isUploading = false;
      this.cdr.detectChanges();
    }, 1500);
  }

  removeFile(fileToRemove: File): void {
    this.uploadedFiles = this.uploadedFiles.filter(
      (file) => file !== fileToRemove
    );
  }

  async convertirArchivos(): Promise<
    { adjuntoB64: string; nombreArchivo: string }[]
  > {
    if (this.uploadedFiles.length === 0) {
      console.warn('No hay archivos para enviar.');
      return [];
    }
    const promises = this.uploadedFiles.map((file) => {
      return new Promise<{ adjuntoB64: string; nombreArchivo: string }>(
        (resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const base64String = (e.target as FileReader).result as string;
            const soloBase64 = base64String.split(',')[1];
            resolve({ adjuntoB64: soloBase64, nombreArchivo: file.name });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        }
      );
    });
    return Promise.all(promises);
  }

  agregarDestinatario() {
    this.destinatariosFormArray.push(this.fb.control(''));
    this.cdr.detectChanges();
  }

  eliminarDestinatario(index: number) {
    if (this.destinatariosFormArray.length > 1) {
      this.destinatariosFormArray.removeAt(index);
      this.cdr.detectChanges();
    }
  }

  async enviarCorreo() {
    this.isLoading = true;
    this.isCompleted = false;
    this.cdr.detectChanges();
    console.log(this.correoForm.value)
    const adjuntos = await this.convertirArchivos();
    const fechaReporte = this.dataReport?.fechaReporte
    const nombreAsegurado = this.dataReport?.asegurado;
    const poliza = this.dataReport?.poliza;
    const inciso = this.dataReport?.inciso;
    const agente = this.dataReport?.agente;
    const gerente = this.dataReport?.gerente;
    const nombre = this.correoForm.value.nombre;
    const via = this.correoForm.value.viaComunicacion;
    const reporte = this.dataReport?.reportesise ?? this.dataReport?.reportesac ?? '';
    const condicion = this.data.concepto ? this.data.concepto.concepto : '';
    // const cobertura = this.correoForm.value.coberturaMonto;
    const adicional = this.correoForm.value.comentarioAdicional;
    const marca = this.dataCar?.marca;
    const modelo = this.dataCar?.modelo;
    const color = this.dataCar?.color;
    const tipoAutorizacion = this.data.concepto ? this.data.concepto.concepto : '';
    const destinatariosOpcionales = this.correoForm.value.destinatariosOpcionales.filter((d: string) => d && d.trim() !== '');



    const correoData: CorreoRequest = {
      destinatarios: [this.correoForm.value.correoComercial.toLowerCase(), this.correoForm.value.correoCabina.toLowerCase(),this.correoForm.value.correoGerente ? this.correoForm.value.correoGerente.toLowerCase() : '', ...destinatariosOpcionales],
      asunto: this.correoForm.value.asunto, // Aquí deberías obtener el valor del formulario
      reporteId: this.dataReport?.reporteId ?? 0,
      asignacionId: this.dataReport!.asignacionId,
      reporteSise: this.dataReport?.reportesise ?? this.dataReport?.reportesac ?? '',
      usucab: this.dataReport?.usuarioGestionCobranza ?? '',
      tipoAutorizacion: this.data.concepto ? this.data.concepto.clave : '', // Aquí deberías obtener el valor del formulario
      datosVariables: `fechaReporte:${fechaReporte}|nombreAsegurado:${nombreAsegurado}|poliza:${poliza}|inciso:${inciso}|agente:${agente}|gerente:${gerente}|nombre:${nombre}|via:${via}|reporte:${reporte}|condicion:${condicion}|cobertura:''|adicional:${adicional}|marca:${marca}|modelo:${modelo}|color:${color}|tipoAutorizacion:${tipoAutorizacion}`,
      adjuntos,
    };

    console.log('Datos del correo:', correoData);

    this.reporteService.sendEmail(correoData).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.isCompleted = true;
        setTimeout(() => {
          this.isCompleted = false;
          this.cdr.detectChanges();
          this.dialogRef.close(true);
        },2000);
        this.cdr.detectChanges();
        this.openSnackBar('Correo enviado exitosamente', 'Cerrar', 'success-snackbar');
        console.log('Correo enviado exitosamente:', response);
        this.signalEventService.updateCorreFormValid(false);
        this.signalEventService.updateFormValid(true);
        this.signalEventService.saveTemporaryCarData(null);
        this.signalEventService.saveTemporaryData(null);
        this.uploadedFiles = [];
      },
      error: (error) => {
        this.openSnackBar('Hubo un error: ' + error, 'Cerrar', 'error-snackbar');
        console.error('Error al enviar el correo:', error);
        this.dialogRef.close(false);
      },
    })
  }

  openSnackBar(msg: string, act: string, style: string) {
    this._snackBar.open(msg, act,{
      horizontalPosition: 'end',
      verticalPosition: 'top',
      duration: 4000,
      panelClass: [style, 'custom-snackbar']
    });
  }

  async onPasteFile(event: ClipboardEvent | MouseEvent) {
  event.preventDefault();
  event.stopPropagation();

  try {
    // Si es un evento de pegado (Ctrl+V), usar clipboardData
    if (event instanceof ClipboardEvent && event.clipboardData) {
      await this.handleClipboardFiles(event.clipboardData);
      return;
    }

    // Si es clic en botón "Pegar", usar navigator.clipboard
    await this.handleNavigatorClipboard();
  } catch (err) {
    console.error('Error al pegar archivo:', err);
    this.openSnackBar('Error al pegar el archivo. Intenta arrastrarlo directamente o usar Ctrl+V.', 'Cerrar', 'info-snackbar');
  }
}

// Maneja archivos desde event.clipboardData (más compatible con archivos copiados)
private async handleClipboardFiles(clipboardData: DataTransfer) {
  const files = Array.from(clipboardData.files);

  if (files.length > 0) {
    // Procesar archivos directamente desde clipboardData
    for (const file of files) {
      if (this.isValidFileType(file.type) && this.isValidFileSize(file)) {
        this.uploadedFiles.push(file);
      }
    }
    this.cdr.detectChanges();
    return;
  }

  // Si no hay archivos, intentar con items del clipboard
  const items = Array.from(clipboardData.items);
  for (const item of items) {
    if (item.kind === 'file') {
      const file = item.getAsFile();
      if (file && this.isValidFileType(file.type) && this.isValidFileSize(file)) {
        this.uploadedFiles.push(file);
      }
    }
  }
  this.cdr.detectChanges();
}

// Maneja archivos desde navigator.clipboard (para contenido copiado directamente)
private async handleNavigatorClipboard() {
  const clipboardItems = await navigator.clipboard.read();

  for (const clipboardItem of clipboardItems) {
    for (const type of clipboardItem.types) {
      if (this.isValidMimeType(type)) {
        const blob = await clipboardItem.getType(type);
        const file = new File([blob], `pasted-file-${Date.now()}${this.getFileExtension(type)}`, { type });

        if (this.isValidFileSize(file)) {
          this.uploadedFiles.push(file);
        }
      }
    }
  }
  this.cdr.detectChanges();
}

// Valida tipos de archivo por MIME type
private isValidMimeType(type: string): boolean {
  const validTypes = [
    'image/',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv',
    'application/json',
    'application/zip',
    'application/x-zip-compressed'
  ];

  return validTypes.some(validType => type.startsWith(validType) || type === validType);
}

// Valida tipos de archivo por extensión (más permisivo)
private isValidFileType(type: string): boolean {
  if (this.isValidMimeType(type)) return true;

  // Permitir archivos sin MIME type específico pero con extensiones válidas
  return type === '' || type === 'application/octet-stream';
}

// Valida el tamaño del archivo
private isValidFileSize(file: File): boolean {
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    this.openSnackBar('El archivo es demasiado grande. El tamaño máximo permitido es 10MB', 'Cerrar', 'info-snackbar');
    return false;
  }
  return true;
}

// Función para manejar el evento paste del teclado (Ctrl+V)
@HostListener('paste', ['$event'])
onKeyboardPaste(event: ClipboardEvent) {
  this.onPasteFile(event);
}

// Opcional: Agregar soporte para drag & drop como alternativa
@HostListener('drop', ['$event'])
onDrop(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();

  const files = Array.from(event.dataTransfer?.files || []);
  for (const file of files) {
    if (this.isValidFileType(file.type) && this.isValidFileSize(file)) {
      this.uploadedFiles.push(file);
    }
  }
  this.cdr.detectChanges();
}

@HostListener('dragover', ['$event'])
onDragOver(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
}

@HostListener('dragenter', ['$event'])
onDragEnter(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
}

  private getFileExtension(mimeType: string): string {
    const extensions: { [key: string]: string } = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'application/pdf': '.pdf',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
      'application/vnd.ms-excel': '.xls',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
      'application/vnd.ms-powerpoint': '.ppt',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
      'text/plain': '.txt'
    };
    return extensions[mimeType] || '';
  }

  closeDialog(){
    this.dialogRef.close(false);
  }
}
