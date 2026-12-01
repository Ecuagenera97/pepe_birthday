/* =====================================================================
   DATOS DE LA INVITACIÓN  ·  Pepe Portilla, 60 años
   ---------------------------------------------------------------------
   Aquí se cambia todo lo "editable": fecha, enlaces, teléfonos y mensajes.
   - Teléfonos de WhatsApp: con código de país, sin "+" ni espacios.
   - En los mensajes, {nombre} se reemplaza por el nombre del invitado
     que viene en el link (?nombre=...).
   - Si cambias el texto que aparece DENTRO de las imágenes (fechas, horas,
     agenda), hay que reemplazar la imagen de la carpeta img/.
   ===================================================================== */

window.INVITACION = {

  festejado: "Pepe Portilla",
  tituloPestana: "Pepe Portilla · 60 años – ¡Te esperamos!",

  /* Fecha y hora EXACTAS (zona horaria de Ecuador, -05:00).
     Formato: AAAA-MM-DDTHH:MM:SS-05:00  ->  9 de enero de 2027, 4:00 pm */
  evento: {
    inicio: "2027-01-09T16:00:00-05:00",
    duracionHoras: 6,
    titulo: "Cumpleaños 60 de Pepe Portilla",
    lugar: "Uzhupud Garden, Paute - Ecuador"
  },

  /* Botón "Ubicación" (página de fecha y lugar) */
  mapa: "https://maps.app.goo.gl/GHNQRRa73KQDbo7X6",

  /* Confirmación de asistencia.
     El botón "Asistencia" lleva a la última hoja (formulario). Ahí el invitado escribe
     sus datos y al tocar "Enviar confirmación" se abre WhatsApp con todo listo hacia este número.
     - invitados: cuántos recuadros "Invitado" aparecen si el link no dice otra cosa.
       Para un invitado en especial se agrega al link  &invitados=3  (lo hace generador.html). */
  confirmacion: {
    whatsapp: "17602141952",
    invitados: 2,
    maxInvitados: 8,
    encabezado: "Hola ✨ confirmación de asistencia al cumpleaños 60 de Pepe Portilla",
    mensaje: "Hola, muchas gracias por la invitación ✨ confirmo la asistencia de {nombre}",
    sinNombre: "(Nombres)"            // si el link no trae ?nombre=
  },

  /* Botón "Reserva" (hospedaje con tarifa especial) */
  hospedaje: {
    whatsapp: "593997034680",
    mensaje: "Hola, soy invitado de Pepe Portilla y deseo usar el código PP60 para mi reserva. ¿Podrían confirmar disponibilidad?"
  },

  /* Botón de la fundación (obsequio) */
  obsequio: "https://sites.google.com/view/santamariadelaesperanza/inicio?authuser=1",

  /* Segundo botón del obsequio: Conferencia San Vicente de Paúl.
     Pega aquí su link (página, Instagram o WhatsApp). Vacío = el botón no abre nada. */
  obsequio2: "",

  /* Texto de la portada cuando el link no trae nombre */
  sinNombre: "Te esperamos",

  /* Música de fondo (opcional): copia un .mp3 a la carpeta "musica" y escribe
     por ejemplo "musica/cancion.mp3". Déjalo vacío "" para no usar música. */
  musica: "musica/con_te_partiro.mp3"
};
