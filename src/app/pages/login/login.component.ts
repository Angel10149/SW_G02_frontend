import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { noBlank } from '../../util/validadores';

@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected $form = signal(new FormGroup({
    userName: new FormControl<string>('', [ Validators.required, noBlank ]),
    password: new FormControl<string>('', [ Validators.required, noBlank ]),
  }));

  protected $error = signal('');
  protected $cargando = signal(false);
  protected $ocultar = signal(true);

  constructor() {
    // Si ya hay sesión, no se muestra el login
    if (this.auth.$isLogged()) {
      this.router.navigate([this.auth.homeUrl()]);
    }
  }

  operate() {
    const form = this.$form();
    if (form.invalid) return;

    this.$error.set('');
    this.$cargando.set(true);

    this.auth.login(form.getRawValue() as any).subscribe({
      next: () => this.router.navigate([this.auth.homeUrl()]),
      error: (e) => {
        this.$cargando.set(false);
        this.$error.set(e.status === 401
          ? 'Usuario o contraseña incorrectos'
          : 'No se pudo conectar con el servidor');
      },
    });
  }
}