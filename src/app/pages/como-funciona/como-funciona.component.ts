import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface Paso {
  actor: string;
  accion: string;
  pantalla: string;
  ruta?: string;
}

interface Proceso {
  id: string;
  icono: string;
  titulo: string;
  objetivo: string;
  pasos: Paso[];
  datos: string;
}

// Página que explica el sistema por procesos: quién hace cada paso, en qué pantalla
// y quién puede ver los datos. El contenido está en arreglos para mantenerlo en un solo lugar.
@Component({
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, RouterLink],
  selector: 'app-como-funciona',
  styleUrl: './como-funciona.component.css',
  templateUrl: './como-funciona.component.html',
})
export class ComoFuncionaComponent {
  protected readonly auth = inject(AuthService);

  protected readonly procesos: Proceso[] = [
    {
      id: 'preparacion',
      icono: 'settings',
      titulo: '1. Preparación del sistema',
      objetivo: 'Dejar listo todo lo que la emergencia va a necesitar. Sin estos datos el resto del proceso no puede avanzar.',
      pasos: [
        { actor: 'Administrador', accion: 'Crea las cuentas de los operadores del centro de operaciones.', pantalla: 'Usuarios', ruta: '/pages/usuario' },
        { actor: 'Administrador', accion: 'Registra las zonas de riesgo y los tipos de riesgo que se pueden alertar.', pantalla: 'Zonas de riesgo / Tipos de riesgo', ruta: '/pages/zonaRiesgo' },
        { actor: 'Administrador', accion: 'Registra las estaciones que vigilan cada zona.', pantalla: 'Estaciones de monitoreo', ruta: '/pages/estacionMonitoreo' },
        { actor: 'Administrador', accion: 'Arma las brigadas de cada zona y registra los albergues y puntos de ayuda.', pantalla: 'Brigadas / Puntos de ayuda', ruta: '/pages/brigada' },
        { actor: 'Sistema', accion: 'El inicio del administrador muestra qué falta configurar, y cada formulario avisa si le falta un dato previo.', pantalla: 'Inicio > Configuración del sistema', ruta: '/pages/inicio' },
      ],
      datos: 'Solo el administrador puede crear o cambiar esta configuración. El operador la usa en las listas desplegables, pero no la modifica.',
    },
    {
      id: 'voluntario',
      icono: 'volunteer_activism',
      titulo: '2. Voluntarios y brigadas',
      objetivo: 'Sumar personas a las brigadas con una revisión previa de Defensa Civil.',
      pasos: [
        { actor: 'Ciudadano', accion: 'Se postula con su especialidad y ubicación y recibe un número de postulación.', pantalla: 'Registrarme como voluntario', ruta: '/postular-voluntario' },
        { actor: 'Administrador', accion: 'Revisa las postulaciones por revisar.', pantalla: 'Voluntarios > Por revisar', ruta: '/pages/voluntario' },
        { actor: 'Administrador', accion: 'Aprueba asignándole una brigada de su zona, o rechaza indicando el motivo. Queda registrado quién decidió y cuándo.', pantalla: 'Voluntarios > Aprobar / Rechazar' },
        { actor: 'Ciudadano', accion: 'Consulta con su número si fue aprobado y a qué brigada pertenece.', pantalla: 'Registrarme como voluntario > Consultar mi postulación', ruta: '/postular-voluntario' },
      ],
      datos: 'Los datos del voluntario (documento, teléfono, ubicación) solo los ve el administrador. La consulta pública solo muestra el estado y la brigada.',
    },
    {
      id: 'deteccion',
      icono: 'monitoring',
      titulo: '3. Detección y alerta',
      objetivo: 'Avisar a la población a tiempo, a partir de una medición o de lo que reporta un vecino.',
      pasos: [
        { actor: 'Operador', accion: 'Registra las lecturas de cada estación e indica si superan el umbral.', pantalla: 'Lecturas de monitoreo', ruta: '/pages/lecturaMonitoreo' },
        { actor: 'Sistema', accion: 'Una lectura que supera el umbral y no tiene alerta aparece como "Crítica - sin alerta" en el inicio y en las notificaciones.', pantalla: 'Inicio / campana' },
        { actor: 'Ciudadano', accion: 'También puede avisar: envía un reporte desde el portal y recibe un número.', pantalla: 'Portal ciudadano > Reportar un incidente', ruta: '/ciudadano' },
        { actor: 'Operador', accion: 'Emite la alerta desde la lectura o desde el reporte, con el nivel que corresponde. La alerta queda vinculada a su origen.', pantalla: 'Lecturas > Emitir alerta / Ver proceso > Emitir alerta' },
        { actor: 'Ciudadano', accion: 'Ve la alerta vigente en el portal, con su nivel, zona y recomendación.', pantalla: 'Portal ciudadano > Alertas vigentes', ruta: '/ciudadano' },
      ],
      datos: 'Las lecturas solo se ven en el panel. El portal muestra las alertas vigentes y el nombre de quien las emitió, nunca el reporte o la lectura de origen.',
    },
    {
      id: 'atencion',
      icono: 'report',
      titulo: '4. Atención del reporte',
      objetivo: 'Que cada reporte se atienda hasta el final, con constancia de quién hizo cada paso.',
      pasos: [
        { actor: 'Operador', accion: 'Abre el reporte e inicia la atención con una observación.', pantalla: 'Reportes de incidente > Ver proceso', ruta: '/pages/reporteIncidente' },
        { actor: 'Operador', accion: 'Despacha una brigada (primero aparecen las de la misma zona) para verificar en campo.', pantalla: 'Ver proceso > Despachar brigada' },
        { actor: 'Operador', accion: 'Cierra el reporte como Atendido indicando el albergue al que se derivó a los afectados, o lo descarta con el motivo.', pantalla: 'Ver proceso > Marcar como atendido' },
        { actor: 'Ciudadano', accion: 'Consulta con su número el estado, la brigada enviada, el albergue y las alertas emitidas.', pantalla: 'Portal ciudadano > Seguimiento de mi reporte', ruta: '/ciudadano' },
        { actor: 'Operador', accion: 'Actualiza los recursos de cada punto de ayuda (agua, víveres, frazadas) según se van entregando.', pantalla: 'Recursos de ayuda', ruta: '/pages/recursoAyuda' },
      ],
      datos: 'El nombre, documento y teléfono de quien reporta solo los ven el operador y el administrador. El seguimiento público no muestra datos personales ni el usuario del operador.',
    },
    {
      id: 'control',
      icono: 'manage_accounts',
      titulo: '5. Control y auditoría',
      objetivo: 'Saber en todo momento quién hizo cada cambio en el sistema.',
      pasos: [
        { actor: 'Sistema', accion: 'Registra en la auditoría cada creación, cambio, aprobación y eliminación con el usuario y la fecha.', pantalla: '(automático)' },
        { actor: 'Administrador', accion: 'Revisa la auditoría cuando necesita saber quién hizo un cambio.', pantalla: 'Auditoría', ruta: '/pages/auditoria' },
      ],
      datos: 'La gestión de usuarios y la auditoría son exclusivas del administrador.',
    },
  ];

  // Quién puede ver cada tipo de dato
  protected readonly accesos = [
    { dato: 'Alertas vigentes y puntos de ayuda', ciudadano: 'Sí', operador: 'Sí', admin: 'Sí' },
    { dato: 'Estado de su reporte o de su postulación (con el número)', ciudadano: 'Sí, sin datos personales', operador: 'Sí (reportes)', admin: 'Sí' },
    { dato: 'Datos personales de quien reporta', ciudadano: 'No', operador: 'Sí', admin: 'Sí' },
    { dato: 'Datos de voluntarios y su evaluación', ciudadano: 'No', operador: 'No', admin: 'Sí' },
    { dato: 'Lecturas, alertas, reportes y recursos', ciudadano: 'No', operador: 'Sí', admin: 'Sí' },
    { dato: 'Zonas, estaciones, brigadas y albergues (cambiar)', ciudadano: 'No', operador: 'No (solo consultar)', admin: 'Sí' },
    { dato: 'Usuarios y auditoría', ciudadano: 'No', operador: 'No', admin: 'Sí' },
  ];

  protected readonly $abierto = signal<string>('preparacion');
}
