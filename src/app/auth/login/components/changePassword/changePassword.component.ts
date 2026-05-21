import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, Inject, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatButtonModule, MatIconButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { SignalEventsService } from '../../../../modules/monitor/services/SignalEvents.service';
import { UserJWT } from '../../interfaces/userJWT.interface';
import { newPassword } from '../../interfaces/newPassword.interface';
import { ChangePasswordService } from '../../services/changePassword.service';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIcon,
    MatButtonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule

  ],
  templateUrl: './changePassword.component.html',
  styleUrl: './changePassword.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePasswordComponent implements OnInit {
  private eventService = inject(SignalEventsService)
  private changePasswordService = inject(ChangePasswordService)
  private router = inject(Router)
  private data: UserJWT
  private snackBar = inject(MatSnackBar);

  usuarioPasswordForm!: FormGroup;
  private fb = inject(FormBuilder);


  constructor(
    private dialogRef: MatDialogRef<ChangePasswordComponent>,
    @Inject(MAT_DIALOG_DATA) public dataUser: UserJWT
  ) {
    this.data = dataUser;
    effect(() => {
      if (this.eventService.cancelarFormularioSignal()) {
        this.dialogRef.close();
      }
    }, { allowSignalWrites: true});
  }


  ngOnInit(): void {
    this.usuarioPasswordForm = this.fb.group({
      password: ['', Validators.required],
      newPassword: ['', [Validators.required, this.passwordValidator]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordsMatchValidator });

    this.usuarioPasswordForm.get('newPassword')?.valueChanges.subscribe(() => {
      this.usuarioPasswordForm.get('confirmPassword')?.updateValueAndValidity();
    });
  }

  passwordValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.value;
    if (!password) return null;

    const requirements = {
      minLength: password.length >= 8,
      maxLength: password.length <= 16,
      hasUpperCase: /[A-Z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecialChar: /[!@#*_?]/.test(password)
    };

    const invalidRequirements = Object.entries(requirements)
      .filter(([_, isValid]) => !isValid)
      .map(([key]) => key);

    return invalidRequirements.length ? { passwordStrength: invalidRequirements } : null;
  }

  passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordsMismatch: true };
  }

  get passwordErrors(): string[] {
    const control = this.usuarioPasswordForm.get('newPassword');
    if (!control || !control.errors?.['passwordStrength']) return [];
    const errorMessages: Record<string, string> = {
      minLength: 'Mínimo 8 caracteres',
      maxLength: 'Máximo 16 caracteres',
      hasUpperCase: 'Debe contener al menos 1 mayúscula',
      hasNumber: 'Debe contener al menos 1 número',
      hasSpecialChar: 'Debe contener al menos 1 carácter especial (!@#*_?)'
    };

    return control.errors['passwordStrength'].map((errorKey: string) => errorMessages[errorKey]);
  }

  get passwordsMismatch(): boolean {
    return this.usuarioPasswordForm.hasError('passwordsMismatch') && !!this.usuarioPasswordForm.get('confirmPassword')?.touched;
  }


  changePassword(){
    const data: newPassword = {
      usuario: this.dataUser.sub,
      contrasenaVieja: this.usuarioPasswordForm.get('password')?.value,
      contrasenaNueva: this.usuarioPasswordForm.get('newPassword')?.value,
      contrasenaVerificada: this.usuarioPasswordForm.get('confirmPassword')?.value
    }

    console.table(data);
    this.changePasswordService.changeFirstPassword(data).subscribe({
      next: (response) => {
        this.snackBar.open('Contraseña cambiada correctamente', 'Cerrar', {
          duration: 4000,
          panelClass: ['success-snackbar', 'custom-snackbar'],
          verticalPosition: 'top',
          horizontalPosition: 'end'
        });
        console.log(response);
        this.dialogRef.close();
        this.router.navigateByUrl('/login');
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
    });


  }

  cancelarFormulario(){
    this.eventService.cancelarFormulario()
  }
}

