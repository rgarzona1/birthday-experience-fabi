# Tutorial 02 - Desarrollo del frontend

## 1. Objetivo

Construir un prototipo visual adaptable de la portada, el formulario de felicitaciones, el acceso privado y el álbum. En esta fase no hay envíos reales, base de datos ni autenticación: las pantallas sirven para revisar diseño y navegación.

## 2. Conceptos relevantes

**React y componentes.** Un componente es una función que devuelve interfaz. Por ejemplo, `SiteHeader` reutiliza la misma navegación en todas las páginas y `CardEntrance` presenta la tarjeta.

**App Router.** Next.js convierte cada archivo `page.tsx` dentro de `src/app/` en una ruta. Así, `src/app/felicitaciones/page.tsx` corresponde a `/felicitaciones`.

**Componentes de servidor y cliente.** Los componentes son de servidor por defecto. Un archivo con `"use client"` puede utilizar estado y eventos del navegador, como el formulario de `WishForm`.

**Estado local.** `useState` conserva temporalmente un valor mientras el componente está montado. No envía ni guarda datos en una base de datos.

**Diseño responsive.** Las reglas CSS adaptan las columnas, tamaños y espacios a distintos anchos de pantalla. Se comprueba que no aparezca desplazamiento horizontal ni contenido superpuesto.

**Movimiento reducido.** `prefers-reduced-motion` comunica una preferencia del sistema para reducir animaciones. Se oculta el confeti y se evita la transición de entrada de la tarjeta cuando esta preferencia está activada.

## 3. Preparación

Completa primero el [tutorial de configuración](01-project-setup.md), instala las dependencias del proyecto y ejecuta:

```bash
npm run dev
```

La aplicación de desarrollo queda disponible normalmente en `http://localhost:3000`. Durante esta fase se instalaron las bibliotecas de animación e iconos:

```bash
npm install framer-motion lucide-react
```

`public/images/` contiene los recursos que el navegador puede solicitar. La tarjeta actual es `tarjeta-hbd-schnauzer.png`; también se utilizan los globos transparentes, `wine.png` y los stickers facilitados para esta experiencia.

## 4. Procedimiento

### 4.1 Configurar los datos comunes

`src/config/birthday.ts` reúne la edad, la fecha de prueba y la ruta de la tarjeta:

```ts
export const birthdayConfig = {
  celebrantName: "Fabiola",
  age: 22,
  revealTimezone: "America/El_Salvador",
  revealAt: "2026-12-23T00:00:00-06:00",
  cardImage: "/images/tarjeta-hbd-schnauzer.png",
};
```

El desplazamiento `-06:00` corresponde a la fecha de prueba en El Salvador. Este valor es configuración visual: **todavía no restringe el acceso**.

### 4.2 Construir la portada

`src/app/page.tsx` combina el encabezado, el hero con la tarjeta, la postal de nostalgia con los dos globos, el brindis y la invitación a escribir. Los enlaces llevan al formulario de prueba.

`src/components/card-entrance.tsx` obtiene la imagen desde la configuración compartida y usa `next/image`. La tarjeta conserva su composición; el schnauzer ya forma parte del archivo suministrado. `globals.css` reúne la paleta, los tamaños y las reglas responsive.

`CelebrationConfetti` crea piezas decorativas con CSS al montar la portada. Las piezas utilizan colores del sistema de diseño, terminan automáticamente y no interceptan clics. La media query de movimiento reducido las oculta.

### 4.3 Crear el formulario

`src/app/felicitaciones/page.tsx` presenta `WishForm`. El diseño toma como referencia un formulario con datos personales, mensaje, archivos opcionales y vista previa, adaptado a los colores y tipografías de este proyecto.

En `src/components/wish-form.tsx` se solicita el nombre, una relación opcional y un mensaje de entre 10 y 2.000 caracteres. Se pueden seleccionar hasta cinco imágenes JPG, PNG o WebP y videos MP4, WebM o MOV para la demostración. Una selección nueva reemplaza la anterior; también se pueden quitar archivos individualmente.

Al pulsar «Ver mi carta», `handleSubmit` evita el envío normal, comprueba los datos y abre un diálogo con `showModal()`. El diálogo permite seguir editando o terminar la demostración; en este último caso se confirma que no se guardó ni envió contenido.

Las imágenes y videos se muestran con URL temporales creadas mediante `URL.createObjectURL`. Estas URL se liberan al reemplazar o quitar archivos, terminar la demostración o salir de la página. Todo permanece en el navegador; seleccionar archivos no los sube. Los límites de tamaño y duración, la validación del contenido real y el almacenamiento seguro se definirán e implementarán en fases posteriores.

### 4.4 Preparar el acceso de prueba

`src/app/privado/page.tsx` muestra la fecha configurada y permite abrir la vista del álbum después de escribir cualquier valor. Esto solo demuestra una interacción visual: no comprueba contraseñas ni fecha y no protege la ruta.

### 4.5 Preparar el álbum de muestra

`src/app/album/page.tsx` muestra la tarjeta y mensajes de ejemplo. La pantalla indica que es una vista de prueba sin protección. No contiene recuerdos reales; tampoco se debe subir contenido privado hasta implementar la autorización del servidor.

### 4.6 Aplicar movimiento accesible

La tarjeta anima su entrada únicamente cuando el sistema no solicita reducir el movimiento:

```css
@media (prefers-reduced-motion: no-preference) {
  .card-stage {
    animation: card-entrance 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
}
```

Si se solicita movimiento reducido, la tarjeta aparece directamente visible, incluso antes de la hidratación de React. El confeti, implementado por separado en CSS, también se oculta. Framer Motion se instaló durante la fase, pero la entrada actual usa CSS para respetar la preferencia desde la primera representación.

## 5. Decisiones técnicas

- **Helvetica y caligrafía:** el texto común usa Helvetica con alternativas del sistema; los títulos decorativos usan una aproximación de caligrafía.
- **Tarjeta suministrada:** se usa el archivo actualizado, sin crear una ilustración alternativa ni modificar su composición.
- **Componentes separados:** encabezado, tarjeta, confeti y formulario tienen responsabilidades independientes.
- **Sin servicios remotos:** el formulario y el acceso son prototipos locales. Supabase y la validación del servidor corresponden a fases posteriores.
- **Sin dependencia adicional para confeti:** la animación breve se realiza con CSS y se desactiva para movimiento reducido.

## 6. Errores encontrados y soluciones

- **Tarjeta anterior en caché:** se utilizó el nombre `tarjeta-hbd-schnauzer.png` para la imagen actualizada y se centralizó su ruta en la configuración.
- **Apariencia de guardado real:** el formulario ahora indica antes y después de la prueba que no envía ni almacena el contenido.
- **Posible confusión sobre privacidad:** las pantallas de acceso y álbum indican que son prototipos sin protección; la seguridad real queda pendiente.
- **Movimiento reducido:** la entrada anterior de Framer Motion podía comenzar antes de aplicar la preferencia; se sustituyó por una animación CSS condicionada desde el primer renderizado.

## 7. Ejercicio

1. Inicia el servidor y abre `/`, `/felicitaciones`, `/privado` y `/album`.
2. Escribe un mensaje, selecciona una imagen y pulsa «Ver mi carta». Vuelve a editar, termina la demostración y verifica que el resultado advierte que no se guardó.
3. En `/privado`, escribe cualquier valor y abre la vista de prueba del álbum.
4. Cambia el ancho de la ventana a 320 px y después a escritorio; comprueba que no se corte contenido.
5. Activa movimiento reducido en el navegador o sistema y recarga la portada. Confirma que no aparece el confeti y que la tarjeta está visible.

## 8. Checklist

- [x] Portada, formulario, acceso de prueba y álbum de muestra implementados.
- [x] Tarjeta actual y recursos proporcionados integrados.
- [x] Navegación y estado local del formulario.
- [x] Diseño adaptable y opciones de movimiento reducido.
- [x] Mensajes explícitos de que no hay guardado ni protección real.
- [ ] Envío, almacenamiento multimedia y validación de servidor: fase 3.
- [ ] Autenticación, autorización y protección del álbum: fase 4.
- [ ] Aprobación visual final del cliente.

## 9. Resultado y comprobación

Hay un prototipo navegable que permite revisar la experiencia sin credenciales ni servicios externos. Ejecuta `npm run lint` y `npm run build` para revisar el código y la compilación. Antes de recibir contenido real deben implementarse y probarse el backend y los controles de seguridad.
