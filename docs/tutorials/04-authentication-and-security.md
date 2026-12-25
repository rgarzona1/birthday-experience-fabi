# Tutorial 04 — Autenticación y álbum privado

> **Estado:** la Fase 4 está desplegada. El usuario confirmó el acceso al administrador y al álbum en producción. La ejecución automática del cron aún no está verificada.

## 1. Objetivo

Permitir que Faby abra el álbum con una contraseña y que un administrador gestione cartas. Los envíos nuevos se publican automáticamente cuando el álbum está abierto: no hay aprobación manual. La fecha de prueba existente no se modificó.

## 2. Cómo funciona

1. El administrador inicia sesión con correo y contraseña de Supabase Auth. El servidor comprueba su token con Supabase y exige que el identificador de usuario coincida con `ADMIN_USER_ID`.
2. Desde el panel, el administrador establece una contraseña de al menos 12 caracteres para el álbum. El servidor guarda solo un hash scrypt con sal, no la contraseña.
3. Después de la fecha de apertura, Faby introduce esa contraseña. El servidor verifica tanto la contraseña como la fecha antes de permitir el acceso a las cartas visibles.
4. Las sesiones van en cookies cifradas, `HttpOnly`, `SameSite=Strict` y, en producción, `Secure`. Duran como máximo una hora. Al cambiar la contraseña del álbum, las sesiones anteriores de Faby dejan de funcionar.
5. Las cartas se leen en páginas y sus archivos se entregan mediante enlaces firmados de cinco minutos. En el álbum cada carta aparece como un sobre; al abrirlo, se vuelve a consultar la página para obtener enlaces recientes. La carta muestra la textura de papel y conserva los archivos adjuntos. Un enlace emitido puede seguir funcionando hasta vencer incluso si la carta se archiva o elimina.

Los endpoints privados verifican la autorización en el servidor y responden con `no-store`. Las operaciones de escritura comprueban el origen; los intentos de acceso tienen un límite persistente por dirección. La RLS y los permisos impiden que los roles públicos lean las tablas directamente.

## 3. Administración y eliminación

En `/admin/panel`, el administrador puede archivar, restaurar o eliminar definitivamente. Archivar oculta el contenido del álbum; restaurar vuelve a mostrarlo. Eliminar primero marca la carta como `deleting`, luego borra los objetos de Storage y finalmente los metadatos y la carta. Si una operación falla, la carta permanece oculta y el panel permite reintentar.

La migración `supabase/migrations/20261224211300_add_private_access.sql` aplica estos estados y el nuevo valor predeterminado `approved`. Está aplicada al proyecto remoto.

## 4. Preparar la cuenta y Vercel

No compartas contraseñas, claves ni el contenido de variables en el chat ni los guardes en Git.

1. En el proyecto correcto de Supabase, abre **Authentication → Users** y crea un usuario administrador con correo propio y una contraseña fuerte y única. Confirma el correo según las opciones disponibles y guarda las credenciales de forma segura.
2. Copia el **User UID** de esa cuenta. En Vercel, en **Settings → Environment Variables**, configura `ADMIN_USER_ID` con ese UID para Production.
3. Genera un secreto independiente de al menos 32 caracteres para `PRIVATE_SESSION_SECRET`; no reutilices `CRON_SECRET` ni claves de Supabase. Por ejemplo, en PowerShell local, este comando copia 32 bytes aleatorios codificados en Base64 al portapapeles sin imprimirlos:

   ```powershell
   $bytes = New-Object byte[] 32
   $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
   try { $rng.GetBytes($bytes); [Convert]::ToBase64String($bytes) | Set-Clipboard }
   finally { $rng.Dispose() }
   ```

4. Pega el valor en `PRIVATE_SESSION_SECRET` en las variables de Production de Vercel. Protege y limpia el portapapeles después. Conservar este secreto permite mantener sesiones hasta que venzan; cambiarlo invalida las sesiones existentes.
5. Comprueba que las variables existentes de Supabase y `CRON_SECRET` siguen configuradas. No sustituyas esos valores.
6. Cuando se publique el código de Fase 4 en la rama desplegada, realiza un nuevo despliegue para que incluya el código y las variables. Las variables nuevas no actualizan despliegues anteriores.
7. Abre `/admin`, inicia sesión y establece la contraseña de Faby en el panel. Compártela por un canal seguro y prueba `/privado` y `/album`.

El asesor de seguridad de Supabase indicó que la protección contra contraseñas filtradas está desactivada. Actívala si el plan lo permite; consulta la [guía de Supabase](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

## 5. Verificación realizada

- Migración aplicada y permisos/RLS verificados para las dos tablas y funciones nuevas.
- Con cuentas temporales: credenciales incorrectas, cuenta distinta a la autorizada y ausencia de sesión rechazadas; administrador autorizado aceptado.
- Contraseña del álbum, acceso incorrecto/correcto, rotación e invalidación de sesión anterior verificados.
- Carta sintética aprobada por defecto, archivo privado con enlace firmado, archivado, restauración y reintento de eliminación desde estado `deleting` verificados.
- Respuestas privadas `no-store` y rechazo de escritura de origen distinto verificados.
- Panel y álbum autenticados comprobados a 375 y 1440 px, sin desbordamiento horizontal y con foco mediante teclado.
- Usuarios, carta, archivo, configuración y límites sintéticos eliminados después de las pruebas. No se simuló un fallo real de Storage.
- Despliegue de Fase 4 completado. Las rutas privadas devolvieron `401` sin sesión y `no-store`; un inicio con credenciales incorrectas devolvió `401` y un origen distinto `403`.
- El usuario confirmó que pudo entrar al panel, configurar la contraseña y abrir el álbum en producción. El usuario observó que el cron figura como activo con una próxima ejecución, pero no confirmó un resultado de ejecución.
- El usuario confirmó que probó manualmente el archivado, la restauración y la eliminación en producción y que funcionaron correctamente.

## 6. Pendientes

- [x] Crear el administrador real y configurar `ADMIN_USER_ID` y `PRIVATE_SESSION_SECRET` en Vercel, según informó el usuario.
- [x] Publicar la Fase 4 y comprobar los accesos del administrador y del álbum; la comprobación autenticada fue realizada por el usuario.
- [x] Verificar en producción archivado, restauración y borrado: el usuario informó que realizó la prueba manualmente.
- [ ] Confirmar la ejecución programada en **Vercel → Schedules → Cron Jobs → View Logs**. El horario configurado es `0 0 * * *` UTC; en El Salvador corresponde a las 18:00. En Hobby puede ejecutarse durante esa hora.
- [ ] Revisar periódicamente accesos, protección de contraseñas y recuperación operativa. No hay un registro de auditoría de acciones administrativas implementado.
