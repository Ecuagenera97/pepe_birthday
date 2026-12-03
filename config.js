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

  /* Confirmación de asistencia (hoja aparte confirmar.html).
     "Confirmar asistencia" abre el formulario; el invitado escribe sus datos y al tocar
     "Enviar confirmación" se abre WhatsApp con todo listo hacia este número.
     La cantidad de recuadros "Invitado" sale de invitados.js (o de &invitados=N en el link).
     - invitados: cuántos recuadros salen si el link no trae invitado. */
  confirmacion: {
    whatsapp: "17602141952",
    invitados: 2,
    maxInvitados: 12,
    encabezado: "Hola ✨ confirmación de asistencia al cumpleaños 60 de Pepe Portilla"
  },

  /* Botón "Reserva" (hospedaje con tarifa especial) */
  hospedaje: {
    whatsapp: "593997034680",
    mensaje: "Hola, soy invitado de Pepe Portilla y deseo usar el código PP60 para mi reserva. ¿Podrían confirmar disponibilidad?"
  },

  /* Obsequio: cada botón abre la hoja con la cuenta (aporte.html?f=...).
     "copiar": lo que se copia al tocar cada dato de la hoja (posición en % de la hoja). */
  aportes: {
    esperanza: {
      titulo: "Fundación Santa María de la Esperanza",
      imagen: "img/x_esperanza.webp",
      copiar: [
        { texto: "2179055", que: "Número de cuenta", left: 37, top: 38.6, width: 26, height: 5 },
        { texto: "0190305252001", que: "RUC", left: 31, top: 46.9, width: 38, height: 3.6 }
      ]
    },
    tadeo: {
      titulo: "Hogar infantil Tadeo Torres",
      imagen: "img/x_tadeo.webp",
      copiar: [
        { texto: "3401463500", que: "Número de cuenta", left: 33.5, top: 38.6, width: 33, height: 5 },
        { texto: "0190118312001", que: "RUC", left: 31, top: 46.9, width: 38, height: 3.6 },
        { texto: "confe2conta@gmail.com", que: "Correo", left: 29, top: 50.4, width: 42, height: 3.6 }
      ]
    }
  },

  /* Música de fondo (opcional): copia un .mp3 a la carpeta "musica" y escribe
     por ejemplo "musica/cancion.mp3". Déjalo vacío "" para no usar música. */
  musica: "musica/con_te_partiro.mp3"
};
