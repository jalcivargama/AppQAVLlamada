import { Injectable, Signal, signal } from '@angular/core';
import { dataSortedMonitor } from '../interfaces/reporteDataSortedMonitor.interface';
import { BodyCar } from '../interfaces/dataCar.interface';

@Injectable({
  providedIn: 'root'
})
export class SignalEventsService {

  resetFormSignal = signal<boolean>(false)
  abrirModalDocumentosSignal = signal<boolean>(false)
  abrirModalBitacoraSignal = signal<boolean>(false)
  abrirModalCambioPolizaSignal = signal<boolean>(false)
  enviarlFormularioSignal = signal<boolean>(false)
  cancelarFormularioSignal = signal<boolean>(false)

  private formValid = signal<boolean>(false);
  private correoFormValid = signal<boolean>(false);
  private uploadedFiles = signal<File[]>([]);
  private temporaryData = signal<dataSortedMonitor | null>(null);
  private temporaryCarData = signal< BodyCar| null>(null);
  private temporaryInfoPoliza = signal<any | null>(null);

  triggerReset(){
    this.resetFormSignal.set(true);

    setTimeout(() => this.resetFormSignal.set(false), 0);
  }

  abrirModalDocumentos(){
    this.abrirModalDocumentosSignal.set(true);

    setTimeout(() => this.abrirModalDocumentosSignal.set(false), 0);
  }

  abrirModalBitacora(){
    this.abrirModalBitacoraSignal.set(true);

    setTimeout(() => this.abrirModalBitacoraSignal.set(false), 0);
  }
  abrirModalCambioPoliza(){
    this.abrirModalCambioPolizaSignal.set(true);

    setTimeout(() => this.abrirModalCambioPolizaSignal.set(false), 0);
  }

  enviarFormulario(){
    this.enviarlFormularioSignal.set(true);

    setTimeout(() => this.enviarlFormularioSignal.set(false), 0);
  }

  cancelarFormulario(){
    this.cancelarFormularioSignal.set(true);
    this.updateCorreFormValid(false)
    this.updateFormValid(false)

    setTimeout(() => this.cancelarFormularioSignal.set(false), 0);
  }

  updateFormValid(isValid:boolean){
    this.formValid.set(isValid);
  }

  get isFormValid(): Signal<boolean>{
    return this.formValid;
  }

  updateCorreFormValid(isValid:boolean){
    this.correoFormValid.set(isValid);
  }

  get isCorreoFormValid(): Signal<boolean>{
    return this.correoFormValid;
  }
  setUploadedFiles(files: File[]) {
    this.uploadedFiles.set(files);
  }

  get uploadedFilesSignal(): Signal<File[]> {
    return this.uploadedFiles;
  }

  saveTemporaryData(data: dataSortedMonitor | null){
    this.temporaryData.set(data);
  }

  get temporaryDataSignal(): Signal<dataSortedMonitor | null> {
    return this.temporaryData;
  }

  saveTemporaryCarData(data: BodyCar | null){
    this.temporaryCarData.set(data);
  }

  get temporaryCarDataSignal(): Signal<BodyCar | null> {
    return this.temporaryCarData;
  }
  saveTemporaryPolizaInfo(data: any | null){
    this.temporaryInfoPoliza.set(data);
  }

  get temporaryPolizaInfoSignal(): Signal<Body | null> {
    return this.temporaryInfoPoliza;
  }
}
