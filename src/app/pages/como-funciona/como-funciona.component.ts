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
      id: 'reporte',
      icono: 'report',
      titulo: '1. Reporte ciudadano y atención',
      objetivo: 'Que lo que ve un vecino en su zona llegue a Defensa Civil y se atienda, con constancia de cada paso.',
      pasos: [
        { actor: 'Ciudadano', accion: 'Envía el reporte desde el portal, sin crear cuenta, y recibe un número de reporte.', pantalla: 'Portal ciudadano > Reportar un incidente', ruta: '/ciudadano' },
        { actor: 'Sistema', accion: 'Guarda el reporte como Pendiente, anota el primer paso del recorrido y lo muestra en las notificaciones del panel.', pantalla: 'Panel > campana de notificaciones' },
        { actor: 'Operador', accion: 'Abre el reporte, revisa los datos e inicia la atención con una observación.', pantalla: 'Reportes de incidente > Ver proceso', ruta: '/pages/reporteIncidente' },
        { actor: 'Operador', accion: 'Si hay riesgo para la población, emite una alerta a partir del reporte. La alerta queda vinculada y aparece en el recorrido.', pantalla: 'Ver proceso > Emitir alerta con este reporte' },
        { actor: 'Operador', accion: 'Cierra el reporte como Atendido o lo Descarta indicando el motivo.', pantalla: 'Reportes de incidente > Ver proceso' },
        { actor: 'Ciudadano', accion: 'Consulta con su número en qué estado va el reporte y si se emitió una alerta.', pantalla: 'Portal ciudadano > Seguimiento de mi reporte', ruta: '/ciudadano' },
      ],
      datos: 'El nombre, documento y teléfono del ciudadano solo los ven el operador y el administrador. El seguimiento público muestra el estado y los pasos, sin datos personales ni el usuario del operador.',
    },
    {
      id: 'alerta',
      icono: 'crisis_alert',
      titulo: '2. Monitoreo y emisión de alertas',
      objetivo: 'Avisar a la población a tiempo cuando una zona entra en riesgo.',
      pasos: [
        { actor: 'Operador', accion: 'Registra las zonas de riesgo y las estaciones que las vigilan (pluviómetros, sensores de caudal).', pantalla: 'Zonas de riesgo / Estaciones de monitoreo', ruta: '/pages/zonaRiesgo' },
        { actor: 'Operador', accion: 'Registra las lecturas de cada estación e indica si superan el umbral.', pantalla: 'Lecturas de monitoreo', ruta: '/pages/lecturaMonitoreo' },
        { actor: 'Operador', accion: 'Emite la alerta con el nivel que corresponde: Verde (vigilancia), Amarillo (prealerta), Naranja (alerta) o Rojo (emergencia). El emisor y la fecha los pone el sistema.', pantalla: 'Alertas > Nueva', ruta: '/pages/alerta' },
        { actor: 'Ciudadano', accion: 'Ve la alerta vigente en el portal, con su nivel, zona y recomendación.', pantalla: 'Portal ciudadano > Alertas vigentes', ruta: '/ciudadano' },
        { actor: 'Operador', accion: 'Cuando pasa el peligro, desactiva la alerta y deja de mostrarse en el portal.', pantalla: 'Alertas > Editar > Alerta vigente' },
      ],
      datos: 'Las lecturas y el historial de alertas solo se ven en el panel. El portal muestra solo las alertas vigentes y el nombre de quien las emitió.',
    },
    {
      id: 'voluntario',
      icono: 'volunteer_activism',
      titulo: '3. Postulación de voluntarios y brigadas',
      objetivo: 'Sumar personas a las brigadas con una revisión previa de Defensa Civil.',
      pasos: [
        { actor: 'Ciudadano', accion: 'Se postula con su especialidad y ubicación. Queda como Postulado, sin brigada.', pantalla: 'Registrarme como voluntario', ruta: '/postular-voluntario' },
        { actor: 'Operador', accion: 'Revisa la bandeja de postulaciones por revisar.', pantalla: 'Voluntarios > Por revisar', ruta: '/pages/voluntario' },
        { actor: 'Operador', accion: 'Aprueba la postulación asignando una brigada de la zona, o la rechaza indicando el motivo. Queda registrado quién decidió y cuándo.', pantalla: 'Voluntarios > Aprobar / Rechazar' },
        { actor: 'Operador', accion: 'Contacta al voluntario por teléfono y lo coordina con su brigada.', pantalla: 'Brigadas', ruta: '/pages/brigada' },
      ],
      datos: 'Los datos del voluntario (documento, teléfono, ubicación) solo los ven el operador y el administrador, y se usan para coordinar la atención (Ley N.° 29733).',
    },
    {
      id: 'ayuda',
      icono: 'health_and_safety',
      titulo: '4. Puntos de ayuda y recursos',
      objetivo: 'Que la población sepa a dónde ir y que Defensa Civil sepa con qué cuenta.',
      pasos: [
        { actor: 'Operador', accion: 'Registra albergues, centros de acopio y puntos de evacuación con su capacidad y zona.', pantalla: 'Puntos de ayuda', ruta: '/pages/puntoAyuda' },
        { actor: 'Operador', accion: 'Registra y actualiza los recursos de cada punto (agua, víveres, frazadas) con su cantidad.', pantalla: 'Recursos de ayuda', ruta: '/pages/recursoAyuda' },
        { actor: 'Ciudadano', accion: 'Consulta los puntos de ayuda disponibles y su capacidad.', pantalla: 'Portal ciudadano > Puntos de ayuda', ruta: '/ciudadano' },
      ],
      datos: 'Los puntos de ayuda son públicos. El inventario de recursos solo se ve en el panel.',
    },
    {
      id: 'usuarios',
      icono: 'manage_accounts',
      titulo: '5. Usuarios, roles y auditoría',
      objetivo: 'Controlar quién entra al panel y dejar constancia de lo que hace cada uno.',
      pasos: [
        { actor: 'Administrador', accion: 'Crea los usuarios del panel y les asigna su rol (Administrador u Operador de Defensa Civil).', pantalla: 'Usuarios', ruta: '/pages/usuario' },
        { actor: 'Sistema', accion: 'Registra en la auditoría cada creación, cambio y eliminación con el usuario, la acción y la fecha.', pantalla: '(automático)' },
        { actor: 'Administrador', accion: 'Revisa la auditoría cuando necesita saber quién hizo un cambio.', pantalla: 'Auditoría', ruta: '/pages/auditoria' },
      ],
      datos: 'La gestión de usuarios y la auditoría son exclusivas del administrador.',
    },
  ];

  // Quién puede ver cada tipo de dato
  protected readonly accesos = [
    { dato: 'Alertas vigentes y puntos de ayuda', ciudadano: 'Sí', operador: 'Sí', admin: 'Sí' },
    { dato: 'Estado de su propio reporte (con el número)', ciudadano: 'Sí, sin datos personales', operador: 'Sí', admin: 'Sí' },
    { dato: 'Datos personales de quien reporta', ciudadano: 'No', operador: 'Sí', admin: 'Sí' },
    { dato: 'Datos de voluntarios y su evaluación', ciudadano: 'No', operador: 'Sí', admin: 'Sí' },
    { dato: 'Lecturas, estaciones, recursos y brigadas', ciudadano: 'No', operador: 'Sí', admin: 'Sí' },
    { dato: 'Usuarios y auditoría', ciudadano: 'No', operador: 'No', admin: 'Sí' },
  ];

  protected readonly $abierto = signal<string>('reporte');
}
