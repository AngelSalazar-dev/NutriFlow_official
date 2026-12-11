# Entornos, base de datos y respaldos

## Entornos

| | Desarrollo | Producción |
|---|---|---|
| Base de datos | Supabase `mfjakexwxfuazhimxbsy` (ca-central-1) | Segundo proyecto Supabase (por crear) |
| Servidor | `npm run dev` en local | Vercel |
| Variables | `.env.local` | Vercel → Environment Variables |
| PayPal | `PAYPAL_MODE=sandbox` | `PAYPAL_MODE=live` |

Todas las variables están documentadas en `.env.example`. `JWT_SECRET` y `ENCRYPTION_KEY` deben ser distintos en cada entorno.

## Esquema

El esquema vive en `supabase/migrations/`, un archivo `.sql` por cambio, con prefijo de fecha (`YYYYMMDDHHMMSS_descripcion.sql`). Nunca se edita una migración ya aplicada en producción: se crea una nueva.

```bash
npm run db:migrate -- --status          # qué falta en dev
npm run db:migrate                      # aplica lo pendiente en dev
npm run db:migrate -- --env=prod        # luego en producción (lee .env.production.local)
```

Cada migración corre en una transacción; si falla, no se aplica nada de ese archivo. La tabla `schema_migrations` registra lo aplicado.

**Base nueva** (p. ej. el proyecto de producción): `npm run db:migrate -- --env=prod` crea todo desde cero.

## Respaldos

**Manual, cualquier entorno** — datos de todas las tablas a `backups/<env>-<fecha>.json.gz` (carpeta fuera de git):

```bash
npm run db:backup                       # dev
npm run db:backup -- --env=prod         # producción
```

**Restaurar** (borra los datos actuales de ese entorno y carga el respaldo, todo o nada):

```bash
npm run db:restore -- --file=backups/dev-....json.gz --yes
npm run db:restore -- --env=prod --file=... --yes --i-know-this-is-prod
```

**Automático, producción** — `.github/workflows/db-backup.yml` hace un `pg_dump` completo cada día a las 02:00 (México), lo cifra con AES-256 y lo guarda 30 días como artifact de GitHub. El repositorio es público, por eso va cifrado. Necesita dos secrets en GitHub (Settings → Secrets and variables → Actions):

- `PROD_DATABASE_URL`: cadena Session pooler de producción.
- `BACKUP_PASSPHRASE`: frase larga; guárdala también en tu gestor de contraseñas. Sin ella los respaldos no se pueden abrir.

Para recuperar uno: descarga el artifact desde la pestaña Actions y

```bash
gpg --decrypt nutriflow-prod-<fecha>.dump.gpg > prod.dump
pg_restore --clean --if-exists --no-owner -d "<DATABASE_URL>" prod.dump
```

## Seguridad

- Todas las tablas tienen RLS activado sin políticas: la API pública de Supabase (clave `anon`) no puede leer ni escribir nada. Solo el servidor Next.js, que se conecta con `DATABASE_URL`, tiene acceso.
- Las respuestas de la API nunca incluyen errores internos de la base; el detalle va al log del servidor.
