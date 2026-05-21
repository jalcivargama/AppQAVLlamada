import { Component, ElementRef, inject, Inject, ViewChild } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose} from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatAutocompleteModule, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GoogleMap, GoogleMapsModule, MapInfoWindow, MapMarker } from '@angular/google-maps';
import { disableTabKey } from '../../../../shared/utils';

declare var google: any;

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatIconModule,
    FormsModule,
    GoogleMapsModule,
    MatProgressBarModule,
    MatAutocompleteModule
  ],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss'
})
export class MapComponent {

  @ViewChild(GoogleMap) googleMap: GoogleMap | undefined;
  @ViewChild(MapInfoWindow, { static: false }) ventanaInfo!: MapInfoWindow;
  @ViewChild('marcador') origenMarcador!: MapMarker;
  @ViewChild(MatAutocompleteTrigger) ac!: MatAutocompleteTrigger;
  @ViewChild('lugarEle') lugarElemento!: ElementRef<HTMLInputElement>;
  @ViewChild('aceptarEle') aceptarElemento!: MatButton;
  // @ViewChild('entradaAutocompletar', { static: false }) entradaAutocompletar: any;

  private snackBar = inject(MatSnackBar);
  latitud: number = 19.3906594;
  longitud: number = -99.3084234;
  zoom: number = 12;
  direccion: string = '';
  detallesLugar: any;

  icono = {
    url: 'assets/img/carro.png',
    size: new google.maps.Size(88, 38),
    origin: new google.maps.Point(0, 0),
    anchor: new google.maps.Point(20, 40)
  };
  private autocompletar: any;
  private lugarBusqueda: any;
  esDisponibleAceptar: boolean = true;
  opcionesMarcador: any = {
    draggable: true,
    animation: google.maps.Animation.DROP
  };
  barraProgresoMapa: boolean = false;
  limitesMexico: any = {
    north: 32.718653,
    south: 14.534548,
    west: -118.455486,
    east: -86.709443
  };
  buscar: string = '';
  lugares: any = [];
  idLugar: any;
  sessionToken = new google.maps.places.AutocompleteSessionToken();
  mapReady = false;
  constructor(public mapRef: MatDialogRef<MapComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}

    ngOnInit() {
      console.log(this.data);
      disableTabKey();
    }

    ngAfterViewInit(): void {
      // if (this.googleMap) {
      //   const map = this.googleMap.googleMap;
      //   const marcador = new google.maps.Marker({
      //     position: { lat: this.latitud, lng: this.longitud },
      //     map: map,
      //     icon: this.icon
      //   });

      //   const ventanaInfo = new google.maps.InfoWindow({
      //     content: '<h1>Marker Information</h1><p>This is a custom marker!</p>'
      //   });

      //   marcador.addListener('click', () => {
      //     ventanaInfo.open(marcador);
      //   });
      // }
      requestAnimationFrame(() => {
        this.mapReady = true;
      });
    }

    ngOnDestroy() {
      this.sessionToken = null;
    }

    setActions() {
      if(this.buscar != '') {
        this.barraProgresoMapa = true;
        const query = this.buscar.trim();
        if (query) {
          // Si son coordenadas
          if(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(query.replace(/\s+/g, ''))){
            let coordinates = new google.maps.LatLng(query.split(',')[0].trim(), query.split(',')[1].trim());
            this.onMarkerDragEnd({latLng: coordinates});
          }
          // Si es un lugar
          else{
            const service = new google.maps.places.AutocompleteService();
            if(this.sessionToken == null){
              this.sessionToken = new google.maps.places.AutocompleteSessionToken();
            }
            service.getPlacePredictions({ input: query, componentRestrictions: { country: 'MX' }, sessionToken: this.sessionToken }, (predictions: any, status: any) => {
              if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
                console.log(predictions);
                this.lugares = predictions;
                this.barraProgresoMapa = false;
              }
              else{
                this.lugares = [];
                this.barraProgresoMapa = false;
                this.snackBar.open('No se encuentra ningún resultado de la búsqueda, intente nuevamente', 'Cerrar', {duration: 6000,
                  horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']});
              }
            });
          }
        }
      }
      else{
        this.snackBar.open('Escribe algún lugar para iniciar la búsqueda', 'Cerrar', {duration: 6000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['info-snackbar', 'custom-snackbar']
        });
      }
    }

    selectPlace(event: any) {
      console.log('Lugar seleccionado', event);

      this.buscar = event.option.value.split('|')[1];
      const placeId = event.option.value.split('|')[0];
      this.cleanPanelAutocomplete();
      const servicio = new google.maps.places.PlacesService(document.createElement('div'));
      servicio.getDetails({ placeId, sessionToken: this.sessionToken }, (placeResult: any, status: any) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
          this.latitud = placeResult.geometry.location.lat();
          this.longitud = placeResult.geometry.location.lng();
          this.direccion = placeResult.formatted_address;
          this.openInfoWindow(this.origenMarcador);
          this.detallesLugar = placeResult;
          this.zoom = 15;
          this.esDisponibleAceptar = false;
          this.barraProgresoMapa = false;
          this.sessionToken = null;
          setTimeout(() => {
            this.aceptarElemento._elementRef.nativeElement.focus();
          }, 100);
          console.log(this.latitud, this.longitud, this.direccion, this.detallesLugar);
        } else {
          this.snackBar.open('No se pudo encontrar los detalles del lugar, intente nuevamente', 'Cerrar', {duration: 6000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
          this.barraProgresoMapa = false;
        }
      });
    }

    onMarkerDragEnd(event: any) {
      console.log(event.latLng.toJSON());
      if(!this.isWithinBounds(event.latLng, this.limitesMexico)) {
        const nearestValidPosition = this.getNearestValidPosition(event.latLng, this.limitesMexico);
        this.latitud = nearestValidPosition.lat();
        this.longitud = nearestValidPosition.lng();
        this.snackBar.open('El marcador debe permanecer dentro de los límites de México', 'Cerrar', {duration: 6000,
          horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
        });
        return;
      }
      this.barraProgresoMapa = true;
      const latLng = new google.maps.LatLng(event.latLng.toJSON().lat, event.latLng.toJSON().lng);
      this.latitud = latLng.lat();
      this.longitud = latLng.lng();

      new google.maps.Geocoder()?.geocode({ location: latLng }, (results: any, status: any) => {
        if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
          console.log(results[0]);

          const placeId = results[0].place_id;
          const service = new google.maps.places.PlacesService(document.createElement('div'));
          service.getDetails({ placeId }, (placeResult: any, status: any) => {
            if (status === google.maps.places.PlacesServiceStatus.OK) {
              this.direccion = placeResult.formatted_address;
              this.openInfoWindow(this.origenMarcador);
              this.detallesLugar = placeResult;
              this.esDisponibleAceptar = false;
              this.barraProgresoMapa = false;
              setTimeout(() => {
                this.aceptarElemento._elementRef.nativeElement.focus();
              }, 100);
            } else {
              this.snackBar.open('No se pudo encontrar los detalles del lugar, intente nuevamente', 'Cerrar', {duration: 6000,
                horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
              });
              this.barraProgresoMapa = false;
            }
          });

        } else {
          this.snackBar.open('No se pudo encontrar la dirección, intente nuevamente', 'Cerrar', {duration: 6000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar', 'custom-snackbar']
          });
          this.barraProgresoMapa = false;
        }
      });
    }

    isWithinBounds(position: google.maps.LatLng, bounds: any): boolean {
      return position.lat() <= bounds.north &&
             position.lat() >= bounds.south &&
             position.lng() <= bounds.east &&
             position.lng() >= bounds.west;
    }

    getNearestValidPosition(position: google.maps.LatLng, bounds: any): google.maps.LatLng {
      const lat = Math.max(bounds.south, Math.min(bounds.north, position.lat()));
      const lng = Math.max(bounds.west, Math.min(bounds.east, position.lng()));
      return new google.maps.LatLng(lat, lng);
    }

    openInfoWindow(marcador: any) {
      this.ventanaInfo.open(marcador);
    }

    cleanPanelAutocomplete() {
      this.lugares = [];
    }

    cancel() {
      this.mapRef.close(-1);
    }

    accept(): void {
      this.mapRef.close({
        detallesLugar: this.detallesLugar,
        tipoUbicacion: this.data
      });
    }

}
