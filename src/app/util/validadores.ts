import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Reglas compartidas por los formularios. Son las mismas que valida el backend
// en los DTO, para que el usuario vea el error antes de enviar.

// Marca como obligatorio un texto que solo tiene espacios ("   ").
// Devuelve { required: true } para reutilizar el mensaje "Campo obligatorio".
export const noBlank: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  typeof c.value === 'string' && c.value.length > 0 && c.value.trim().length === 0 ? { required: true } : null;

// Nombres y apellidos: empieza con letra; admite tildes, ñ, espacios, apóstrofo, punto y guion
export const PATRON_NOMBRE = "^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ '.-]*$";

// Teléfono opcional: si se llena, debe tener al menos un dígito
export const PATRON_TELEFONO = '^$|^(?=.*[0-9])[0-9+()\\-\\s]+$';

// Nombre de usuario: sin espacios ni símbolos raros
export const PATRON_USUARIO = '^[A-Za-z0-9._-]+$';

// Números enteros sin signo (capacidad, cantidad, población)
export const PATRON_ENTERO = '^[0-9]+$';

// Debe contener al menos una letra (evita textos como "!!!###" o "....").
// [\s\S] en lugar de "." para que también sirva en descripciones de varias líneas
export const PATRON_CON_LETRA = '^[\\s\\S]*[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][\\s\\S]*$';

// Documento opcional: DNI de 8 dígitos o carné de extranjería de 9 a 12 caracteres
export const PATRON_DOCUMENTO = '^([0-9]{8}|[A-Za-z0-9]{9,12})$';

// Mensaje del backend si lo hay (ej. "nombre: El nombre solo debe contener letras"); si no, uno genérico
export function mensajeError(err: any, porDefecto = 'No se pudo guardar. Revise los datos e intente de nuevo'): string {
  return err?.error?.message ?? err?.error?.detail ?? porDefecto;
}
