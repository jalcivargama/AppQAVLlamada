import { Component, signal, inject, ViewChild, ElementRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject, merge, takeUntil } from 'rxjs';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { MatDialog } from '@angular/material/dialog';
import { ChangePasswordComponent } from './components/changePassword/changePassword.component';
import { UserJWT } from './interfaces/userJWT.interface';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    MatListModule,
    MatProgressBarModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

    private dialog = inject(MatDialog);


  readonly usuario = new FormControl('', [Validators.required]);
  @ViewChild('usuarioEle') usuarioElemento!: ElementRef<HTMLInputElement>;

  errorMessage = signal('');

  ocultar = signal(true);
  nombreUsuario: string = '';
  contrasena: string = '';
  _unsubscribe = new Subject<any>();
  private snackBar = inject(MatSnackBar);
  version: string = environment.version;
  barraProgresoLogin: boolean = false;

  constructor(private auth: AuthService, private router: Router) {
    merge(this.usuario.statusChanges, this.usuario.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updateErrorMessage());
  }

  ngAfterViewInit(): void {
    this.usuarioElemento.nativeElement.focus();
  }

  async login() {
    const passwordEncrypted = this.auth.encrypt(this.contrasena)
    let data = {
      username: this.nombreUsuario.toUpperCase(),
      password: passwordEncrypted
    }
    if(data.username != '' && data.password != '') {
      this.barraProgresoLogin = true;
      this.auth.login(data).pipe(takeUntil(this._unsubscribe))
      .subscribe({
        next: (result) => {
          console.log('Respuesta del backend', result);

          if(result.msg == 'OK') {
            localStorage.setItem('indication', '1');
            this.auth.sendStateAuth(true);
            const userInformation = this.auth.userData();
            if(userInformation.cambiaPassword === 0) {

              console.table(userInformation)
              this.openChangePasswordModal(userInformation)

            }
            else{
              this.router.navigateByUrl('/report');
            }
          }
          else{
            this.auth.sendStateAuth(false);
            this.snackBar.open(result.msg, 'Cerrar', {
              duration: 4000,
              panelClass: ['error-snackbar', 'custom-snackbar'],
              verticalPosition: 'top',
              horizontalPosition: 'end'
            });
          }
          this.barraProgresoLogin = false;
        },
        error: (error: any) => {
          console.log(error);
          this.auth.sendStateAuth(false);
          if(error.status == 401) {
            this.snackBar.open('Usuario y/o contraseña no válidos o Usuario inactivo', 'Cerrar', {duration: 4000});
          }
          else{
            this.snackBar.open(error.message || error.msg, 'Cerrar', {
              duration: 4000,
              panelClass: ['error-snackbar', 'custom-snackbar'],
              verticalPosition: 'top',
              horizontalPosition: 'end'
            });
          }
          this.barraProgresoLogin = false;
          throw error;
        }
      });
    }
    else if(data.username == '') {
      this.snackBar.open('Debes introducir un Usuario', 'Cerrar', {
        duration: 4000,
        panelClass: ['error-snackbar', 'custom-snackbar'],
        verticalPosition: 'top',
        horizontalPosition: 'end'
      });
    }
    else if(data.password == '') {
      this.snackBar.open('Debes introducir una Contraseña', 'Cerrar', {
        duration: 4000,
        panelClass: ['error-snackbar', 'custom-snackbar'],
        verticalPosition: 'top',
        horizontalPosition: 'end'
      });
    }
  }

  openChangePasswordModal(modalData: UserJWT){

    const dialogRef = this.dialog.open(ChangePasswordComponent, {
      width: '420px',
      height: 'auto',
      data: modalData,
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.nombreUsuario = '';
      this.contrasena = '';
    });
  }

  updateErrorMessage() {
    if (this.usuario.hasError('required')) {
      this.errorMessage.set('Debes introducir un Usuario');
    } else if (this.usuario.hasError('email')) {
      this.errorMessage.set('No es un Usuario válido');
    } else {
      this.errorMessage.set('');
    }
  }

  clickEvent(event: MouseEvent) {
    this.ocultar.set(!this.ocultar());
    event.stopPropagation();
  }

  async sha256(message: string) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  }

}
