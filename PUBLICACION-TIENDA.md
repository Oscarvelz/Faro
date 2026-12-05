# Publicación en tienda: respuestas preparadas desde el inventario real de Faro

Preparado el 2026-12-05 en la rama independiente faro-privacidad, desde el inventario verificado en el código de Faro (informe en ~/workspace/panel-faro-work/PRIVACIDAD-Y-PUBLICACION-FARO.md). Estas respuestas se pegan en los formularios de la tienda el día de publicar; si Faro cambia antes, se revisan contra el inventario de ese día, no contra este papel.

## Declaración de seguridad de datos (Data Safety)

- **¿Se recoge o comparte algún dato?** Se recoge; no se comparte con terceros.
- **Correo electrónico** (información personal): recogido. Finalidad: gestión de la cuenta. Ligado a la identidad del usuario. No se comparte. No es opcional si se usa la cuenta; Faro también funciona en modo local sin cuenta.
- **Datos financieros introducidos por el usuario** (historial de finanzas: sus anotaciones de ingresos, gastos, cuentas, deudas y ahorros): recogidos. Finalidad: funcionalidad de la app. Ligados a su cuenta. No se comparten. El usuario puede pedir su borrado con la cuenta.
- **Nada más.** Sin ubicación, sin contactos, sin fotos, sin identificadores del aparato para rastreo, sin datos de uso para análisis, sin publicidad. Cifrado en tránsito: sí. Borrado de cuenta: sí, dentro de la app y desde la web (public/legal/borrar-cuenta.html).
- **Libros compartidos:** los correos de invitados y sus anotaciones forman parte de los datos de la cuenta del dueño y del invitado; se declaran dentro de las dos categorías de arriba, no como «compartidos con terceros», porque el invitado es un usuario del servicio elegido por el propio dueño.

## Enlaces que pide la consola

- Política de privacidad: la página public/legal/privacidad.html, servida junto a la app (también enlazada desde Ajustes → Cuenta y desde la pantalla de entrada).
- Borrado de cuenta (recurso web): public/legal/borrar-cuenta.html.
- Términos: public/legal/terminos.html.

## Declaración del permiso de acceso a notificaciones (carcasa Android)

- Qué se declara: la app escucha notificaciones de aplicaciones de pago solo si el usuario lo activa, para preparar borradores de anotaciones dentro del aparato. Nada de lo escuchado sale del teléfono. El usuario revisa cada borrador antes de que entre en su libro, y puede apagar la escucha cuando quiera.
- Antes de enviar la declaración: verificar en la carcasa que la explicación visible al activar el oído diga eso mismo en palabras llanas (qué lee, para qué, y que nada sale del teléfono). Ese texto vive en el proyecto de la carcasa, no en esta rama.

## Público y contenido

- Público: adultos. Faro es una herramienta de finanzas personales; no está dirigida a menores. Declararlo así, y no marcar ninguna franja de menores.
- Reseñas: solo las reales de la tienda. Nada de reseñas propias, pagadas o de intercambio.

## Lo que solo Oscar puede llenar

1. El nombre legal del responsable y el correo de contacto, en las tres páginas de public/legal (van marcados con corchetes) y en la consola de la tienda.
2. La fecha de publicación en las páginas.
3. Borrar las notas internas marcadas en las páginas antes de publicar.
