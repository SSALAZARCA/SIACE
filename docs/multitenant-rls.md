# Aislamiento Multi-Tenant en SIACE (IES / IU) y PostgreSQL RLS

SIACE aplica defensa en profundidad para garantizar que las instituciones (**IES**, **IU**, **Instituciones Tecnológicas** y **Técnicas Profesionales**) nunca mezclen sus datos:

1. **Capa de Sesión (JWT):** `src/lib/auth.ts` fija `institucionId`, `unidadId`, `programaId`, `role` y valida `activo = true`.
2. **Capa de Registro por Dominio o Código:** `Institucion` soporta `tipologia`, `codigoSniesIes`, `dominioCorreo` y `codigoInvitacion`, evitando que registros de una IU caigan en una IES diferente.
3. **Capa de Aplicación (`rbac.ts` + `tenant.ts`):** cada Server Action y API Route filtra por `institucionId` y verifica propiedad antes de mutar registros.
4. **Capa de Caché (Redis):** todas las claves llevan sufijo de `institucionId`.
5. **Capa de Base de Datos (PostgreSQL RLS — opcional para producción estricta):**

## Cómo activar Row-Level Security (RLS) en PostgreSQL

1. Asegúrese de usar un usuario de base de datos sin atributo `SUPERUSER` ni `BYPASSRLS` para la aplicación (`DATABASE_URL`).
2. Aplique las migraciones de Prisma:
   ```bash
   npx prisma migrate deploy
   ```
3. Aplique las políticas RLS:
   ```bash
   psql "$DATABASE_URL" -f prisma/rls-policies.sql
   ```
4. En cada transacción de aplicación, establezca el contexto del tenant con `SET LOCAL`:
   ```sql
   SET LOCAL app.current_institucion_id = 'inst_ies_a';
   SET LOCAL app.is_superadmin = 'false';
   ```
