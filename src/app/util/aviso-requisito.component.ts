import { Component, inject, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Aviso que se muestra cuando un formulario necesita un dato que todavía no existe
// (por ejemplo, no se puede registrar una lectura si no hay estaciones).
// Así el sistema enseña el orden del proceso: primero se configura, luego se opera.
@Component({
  selector: 'app-aviso-requisito',
  imports: [MatIconModule, RouterLink],
  template: `
    <div class="aviso-requisito" role="alert">
      <mat-icon>info</mat-icon>
      <span>
        {{ mensaje() }}
        @if (auth.esAdmin()) {
          <a [routerLink]="ruta()">{{ accion() }}</a>
        } @else {
          Pídale al administrador que lo registre.
        }
      </span>
    </div>
  `,
  styles: `
    .aviso-requisito {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      background: #fff3c4;
      color: #6b5300;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 12px;
      font-size: 13px;
    }
    .aviso-requisito mat-icon { flex: none; font-size: 20px; width: 20px; height: 20px; }
    .aviso-requisito a { color: inherit; font-weight: 600; }
  `,
})
export class AvisoRequisitoComponent {
  protected readonly auth = inject(AuthService);
  readonly mensaje = input.required<string>();
  readonly ruta = input.required<string>();
  readonly accion = input<string>('Registrarlo ahora');
}
