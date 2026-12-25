# Tutorial 03 — Base de datos y backend

> **Estado actual:** las migraciones, el backend y las validaciones están implementados. Se verificaron envíos sintéticos en producción; falta verificar la ejecución programada de `CRON_SECRET`. La Fase 4 cambia el estado predeterminado a `approved` y añade acceso privado local, aún sin desplegar. Este tutorial conserva los pasos históricos de la Fase 3.

## 1. Objetivo

Preparar una base de datos y un almacenamiento privados, y conectar el formulario con una API que autoriza cargas, verifica medios y guarda cartas pendientes de moderación. Las migraciones están aplicadas y los flujos sintéticos sin medios y con una imagen ya se verificaron.

## 2. Conceptos

- **Supabase** proporciona una base de datos PostgreSQL y un servicio de almacenamiento de archivos.
- **Migración**: archivo SQL versionado que describe un cambio reproducible de estructura.
- **RLS**: reglas de PostgreSQL que controlan qué filas pueden acceder los distintos roles. Activarlo no sustituye la revisión de permisos y políticas.
- **Bucket privado**: contenedor cuyos archivos no son públicos. Los permisos de escritura y lectura requieren autorización adicional.
- **Variables de entorno**: configuración que el servidor lee fuera del código. Una clave `service_role` tiene privilegios elevados y nunca debe enviarse al navegador ni guardarse en Git.

## 3. Preparación

Se conectó un proyecto Supabase independiente y se configuró `.env.local` a partir de `.env.example`. El archivo local contiene valores privados, está ignorado por Git y no debe compartirse.

Para reproducir las verificaciones de código desde la raíz del proyecto:

```powershell
npm run lint
npm run build
```

El segundo comando compila Next.js y también ejecuta la comprobación de TypeScript. Para trabajar con otro proyecto, primero revisa el valor de `NEXT_PUBLIC_SUPABASE_URL` y adapta el control explícito de proyecto de `src/lib/supabase/admin.ts`; nunca copies claves del proyecto anterior.

## 4. Procedimiento realizado

1. Se verificó el identificador del proyecto mediante la conexión MCP y se comprobó que no existían tablas públicas, migraciones ni buckets.
2. Se creó y aplicó `supabase/migrations/20261224165635_create_letters.sql`.
3. Se comprobaron RLS y los permisos de los roles; los registros de prueba se insertaron dentro de una transacción que terminó con `ROLLBACK`.
4. Se creó `letter-media` como bucket privado mediante la API de Storage con límite de 50.000.000 bytes por objeto y los tipos de imagen y video admitidos.
5. Se instalaron `@supabase/supabase-js`, `zod`, `file-type` y `mediainfo.js`.
6. Se implementó `POST /api/letters/intents`: valida el borrador, limita envíos, crea una intención idempotente y autoriza cargas firmadas.
7. Se implementó `POST /api/letters/intents/[id]/complete`: autentica el token temporal, comprueba los objetos y sus bytes, y solicita una finalización transaccional.
8. Se añadió `/api/cron/cleanup-letter-uploads`, que exige `CRON_SECRET` y elimina intenciones/cargas temporales vencidas.
9. Se probó el lector MediaInfo con videos de prueba de 60 y 61 segundos.
10. Se autenticó el MCP del proyecto `zppvoxyqvdaeqmfwepww`, se confirmó la URL y se aplicó la migración de intenciones como versión `20261224191541`.
11. Se verificaron las migraciones, las cuatro tablas, RLS, privilegios de las tablas y ejecución restringida de las funciones.
12. Se completaron envíos sintéticos sin medios y con un PNG subido mediante URL firmada. El reintento idempotente devolvió el estado completado.
13. Se eliminaron las dos cartas de prueba, el objeto PNG, las intenciones y el rate limit sintético. Se comprobó que las cuatro tablas quedaron vacías y que el bucket seguía privado.
14. Se verificaron `npm run lint` y `npm run build`; ambos finalizaron correctamente.
15. Se verificó la tarea local de limpieza: sin bearer devolvió HTTP 401; con `CRON_SECRET` local respondió HTTP 200 y no encontró cargas expiradas.
16. Se enviaron los cambios al repositorio y, tras un redeploy realizado por el usuario, la portada y `/felicitaciones` respondieron HTTP 200 en Vercel.
17. En producción, el endpoint rechazó datos incompletos con HTTP 400 y el cron rechazó una petición sin autorización con HTTP 401. Una carta sintética sin archivos se guardó con estado pendiente y después se eliminaron únicamente esa carta y su intención; se verificó que ambas desaparecieron.
18. Se probó desde el navegador la selección, vista previa y envío de un PNG sintético en producción. La intención, la carga firmada y la finalización respondieron HTTP 200; se verificó que la carta estaba pendiente de moderación.
19. Se enviaron videos sintéticos a los endpoints de producción: uno de un segundo se aceptó y registró correctamente; uno de 61 segundos se rechazó con HTTP 400. En ambas pruebas se comprobó la eliminación de sus objetos y registros sintéticos.
20. El usuario informó que configuró `CRON_SECRET` en Vercel. El cron rechazó tanto una petición sin autorización como una con un bearer incorrecto con HTTP 401. La ejecución automática aún no se ha verificado.

## 5. Código y decisiones

La migración inicial creó cartas con estado pendiente:

```sql
moderation_status text not null default 'pending'
  check (moderation_status in ('pending', 'approved', 'rejected'))
```

La migración de Fase 4 sustituyó ese valor predeterminado por `approved`: ya no hay aprobación manual. Consulta [Tutorial 04](04-authentication-and-security.md).

La tabla de medios relaciona cada archivo con una carta, impide posiciones duplicadas y limita tamaños y duración registrados. Los roles públicos no reciben privilegios sobre las tablas. La eliminación de una carta con medios relacionados se bloquea, porque borrar una fila no elimina automáticamente un objeto de Storage.

El navegador usa 1 MB = 1.000.000 bytes para dar respuesta inmediata. El servidor descarga cada archivo desde el bucket privado, verifica la firma binaria con `file-type` y el video con MediaInfo. Los datos confirmados se escriben en una transacción para que la carta, sus metadatos y el cambio de estado queden juntos.

Los tokens de carga son credenciales temporales. Las direcciones usadas para el límite de envíos se guardan como HMAC, no como IP directa. La ruta programada elimina cargas expiradas; el despliegue requiere configurar `CRON_SECRET`.

### Responsabilidad de los archivos

- `src/components/wish-form.tsx`: mantiene el formulario, vista previa, validación para feedback inmediato y secuencia cliente → intención → carga firmada → finalización.
- `src/app/api/letters/intents/route.ts`: valida el origen y JSON, vuelve a validar el borrador, genera nombres aleatorios de objetos y entrega autorizaciones temporales. Nunca envía la clave de servicio al navegador.
- `src/app/api/letters/intents/[id]/complete/route.ts`: comprueba la autorización, descarga archivos privados para inspeccionarlos y llama a la función SQL de finalización.
- `src/lib/submission-validation.ts`: define límites y esquemas compartidos con Zod para cartas, IDs y tokens.
- `src/lib/submission-security.ts`: limita el tamaño del JSON, exige mismo origen, crea hashes HMAC, compara tokens de forma segura y consulta el límite persistente.
- `src/lib/media-validation.ts`: verifica el contenido binario con `file-type`; para videos, consulta MediaInfo desde WASM y exige una pista de video de hasta 60 segundos.
- `src/lib/supabase/admin.ts`: crea un cliente Supabase solo de servidor y falla si la URL no coincide con el proyecto configurado. La directiva `server-only` ayuda a evitar que este módulo se importe en el cliente.
- `supabase/migrations/20261224165635_create_letters.sql`: define cartas, medios, restricciones y permisos iniciales. Ya fue aplicada y verificada.
- `supabase/migrations/20261224191541_add_letter_submission_intents.sql`: define intenciones, rate limit, permisos y funciones SQL transaccionales. Se aplicó al proyecto remoto con el mismo identificador de versión.
- `src/app/api/cron/cleanup-letter-uploads/route.ts` y `vercel.json`: implementan y programan la limpieza diaria; la ruta no funcionará en despliegue sin `CRON_SECRET`.

## 6. Errores y limitaciones

La conexión MCP inicial apuntaba a otro proyecto; se registró y autenticó una conexión independiente para el proyecto objetivo. Se confirmó que la URL remota coincide con la configuración esperada antes de aplicar la migración. El acceso protegido de Fase 4 aún no está desplegado.

## 7. Ejercicio

Inspecciona la migración y explica por qué una clave foránea con `on delete restrict` no elimina archivos de Storage. Propón cómo informar y recuperar un fallo al borrar la fila y el archivo en operaciones separadas.

## 8. Checklist

- [x] Proyecto correcto confirmado.
- [x] Tablas y RLS creados; permisos públicos verificados.
- [x] Bucket privado creado y configuración comprobada.
- [x] Límites básicos comprobados en el navegador.
- [x] Aplicar y verificar `supabase/migrations/20261224191541_add_letter_submission_intents.sql` en el proyecto remoto.
- [x] Completar pruebas sintéticas de carta, carga de imagen firmada e idempotencia con el proyecto conectado; eliminar los datos temporales.
- [x] Configurar `CRON_SECRET` en Vercel, según informó el usuario.
- [x] Verificar en producción un PNG, un video válido y el rechazo de un video de 61 segundos; retirar sus datos sintéticos.
- [ ] Verificar la ejecución programada de limpieza en Vercel.
- [x] Código local de envío idempotente, validación de medios y límites contra abuso implementado.

## 9. Resultado

Existe una base de datos con acceso público bloqueado, un bucket privado y un flujo de envío que pasó pruebas sintéticas con y sin medios en producción. La limpieza programada sigue pendiente de verificación. El acceso privado de Fase 4 está implementado localmente, pero aún no está desplegado.
