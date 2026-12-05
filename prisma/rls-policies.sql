-- SIACE: PostgreSQL Row-Level Security (RLS) Multi-Tenant Policies
--
-- Propósito:
-- Añade una segunda red de seguridad en el motor de base de datos PostgreSQL
-- para garantizar que ninguna consulta pueda cruzar datos entre distintas IES / IU,
-- incluso ante un error en la capa de aplicación.
--
-- Uso en una transacción de aplicación:
--   SET LOCAL app.current_institucion_id = '<institucion_id>';
--   SET LOCAL app.is_superadmin = 'false'; -- o 'true' solo para operaciones SuperAdmin

DO $$
DECLARE
  tbl TEXT;
  tenant_tables TEXT[] := ARRAY[
    'UnidadOrganizacional',
    'ProgramaEducativo',
    'Asignatura',
    'ResultadoAprendizaje',
    'MatrizTributacionRAP',
    'Cohorte',
    'Estudiante',
    'Docente',
    'Aula',
    'Horario',
    'AsignacionDocente',
    'DisponibilidadDocente',
    'DisponibilidadEspacio',
    'ModeloCalidad',
    'Indicador',
    'CicloEvaluacion',
    'InstrumentoEvaluacion',
    'RespuestaEvaluacion',
    'Evidencia',
    'Hallazgo',
    'PlanMejoramiento',
    'PAPMI',
    'EvaluadorExterno',
    'VisitaEvaluacion',
    'GrupoInvestigacion',
    'ProyectoInvestigacion',
    'ProyectoExtension',
    'ActividadBienestar',
    'ServicioBienestar',
    'ConvenioInternacional',
    'Movilidad',
    'RecursoFisico',
    'RecursoTecnologico',
    'RecursoUnidad',
    'ProcesoAdministrativo',
    'FormularioSnies',
    'DocumentoGestion',
    'Notificacion',
    'AuditLog',
    'Suscripcion'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      $policy$
      CREATE POLICY tenant_isolation_policy ON %I
      USING (
        current_setting('app.is_superadmin', true) = 'true'
        OR "institucionId" = NULLIF(current_setting('app.current_institucion_id', true), '')
      )
      WITH CHECK (
        current_setting('app.is_superadmin', true) = 'true'
        OR "institucionId" = NULLIF(current_setting('app.current_institucion_id', true), '')
      );
      $policy$,
      tbl
    );
  END LOOP;
END $$;
