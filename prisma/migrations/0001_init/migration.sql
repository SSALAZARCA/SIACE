-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "emailVerified" TIMESTAMP(3),
    "image" TEXT,
    "password" TEXT,
    "role" TEXT DEFAULT 'Invitado',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "debeCambiarPassword" BOOLEAN NOT NULL DEFAULT false,
    "nombre" TEXT,
    "apellido" TEXT,
    "descripcion" TEXT,
    "asignaturasCalificadoCsv" TEXT,
    "institucionId" TEXT,
    "unidadId" TEXT,
    "programaId" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnidadOrganizacional" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT,
    "mision" TEXT,
    "vision" TEXT,
    "naturalezaJuridica" TEXT,
    "tipologia" TEXT,
    "institucionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UnidadOrganizacional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramaEducativo" (
    "id" TEXT NOT NULL,
    "codigoSnies" TEXT,
    "nombre" TEXT NOT NULL,
    "nivel" TEXT NOT NULL,
    "descripcion" TEXT,
    "perfilEgreso" TEXT,
    "justificacion" TEXT,
    "normatividad" TEXT,
    "estatus" TEXT DEFAULT 'Activo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "unidadId" TEXT NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "ProgramaEducativo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "ProyectoExtension" (
    "id" TEXT NOT NULL,
    "ano" INTEGER,
    "semestre" INTEGER,
    "codigoUnidadOrganizacional" TEXT,
    "codigoProyecto" TEXT NOT NULL,
    "nombreProyecto" TEXT NOT NULL,
    "descripcionProyecto" TEXT,
    "valorProyecto" DOUBLE PRECISION,
    "idAreaExtension" TEXT,
    "fechaInicio" TIMESTAMP(3),
    "fechaFinal" TIMESTAMP(3),
    "horasDedicacion" INTEGER,
    "horasSemanales" INTEGER,
    "numeroBeneficiarios" INTEGER,
    "estado" TEXT DEFAULT 'Activo',
    "nombreContacto" TEXT,
    "apellidoContacto" TEXT,
    "telefonoContacto" TEXT,
    "emailContacto" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "ProyectoExtension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecursoFisico" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "ubicacion" TEXT,
    "estado" TEXT,
    "capacidad" INTEGER,
    "programaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "RecursoFisico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecursoTecnologico" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT,
    "disponibilidad" TEXT,
    "licencia" TEXT,
    "programaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "RecursoTecnologico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Docente" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "identificacion" TEXT NOT NULL,
    "tipoContrato" TEXT,
    "escalafon" TEXT,
    "categoriaMinciencias" TEXT,
    "cvlacUrl" TEXT,
    "codigoOrcid" TEXT,
    "nivelFormacion" TEXT,
    "unidadId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "Docente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aula" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "capacidad" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "programaId" TEXT,
    "cohorteId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "institucionId" TEXT,

    CONSTRAINT "Aula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cohorte" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "programaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "Cohorte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Estudiante" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "identificacion" TEXT NOT NULL,
    "email" TEXT,
    "estado" TEXT DEFAULT 'Activo',
    "semestre" INTEGER DEFAULT 1,
    "cohorteId" TEXT,
    "programaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "Estudiante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResultadoAprendizaje" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "categoria" TEXT,
    "nivelEsperado" TEXT,
    "programaId" TEXT NOT NULL,
    "institucionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResultadoAprendizaje_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MatrizTributacionRAP" (
    "id" TEXT NOT NULL,
    "rapId" TEXT NOT NULL,
    "asignaturaId" TEXT NOT NULL,
    "nivelAporte" TEXT NOT NULL,
    "ponderacion" DOUBLE PRECISION,
    "actividadEvaluacion" TEXT,
    "criterioEvaluacion" TEXT,
    "institucionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MatrizTributacionRAP_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GrupoInvestigacion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "director" TEXT NOT NULL,
    "categoria" TEXT,
    "codigoMinciencias" TEXT,
    "categoriaMinciencias" TEXT,
    "convocatoriaMinciencias" TEXT,
    "lineaInvestigacion" TEXT,
    "programaId" TEXT,
    "liderDocenteId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "GrupoInvestigacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProyectoInvestigacion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "investigadorPrincipal" TEXT NOT NULL,
    "presupuesto" DOUBLE PRECISION,
    "fechaInicio" TIMESTAMP(3),
    "fechaFin" TIMESTAMP(3),
    "estado" TEXT,
    "unidadId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "ProyectoInvestigacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecursoUnidad" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT,
    "cantidad" INTEGER NOT NULL DEFAULT 1,
    "estado" TEXT NOT NULL DEFAULT 'Disponible',
    "unidadId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "RecursoUnidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActividadBienestar" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "fecha" TIMESTAMP(3),
    "lugar" TEXT,
    "responsable" TEXT,
    "presupuesto" DOUBLE PRECISION,
    "asistentes" INTEGER DEFAULT 0,
    "completada" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "ActividadBienestar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServicioBienestar" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT,
    "horario" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "institucionId" TEXT,

    CONSTRAINT "ServicioBienestar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConvenioInternacional" (
    "id" TEXT NOT NULL,
    "institucion" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3),
    "fechaFin" TIMESTAMP(3),
    "estado" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "ConvenioInternacional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Movilidad" (
    "id" TEXT NOT NULL,
    "participante" TEXT NOT NULL,
    "rol" TEXT NOT NULL,
    "tipoMovilidad" TEXT NOT NULL,
    "institucionDestino" TEXT NOT NULL,
    "paisDestino" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3),
    "fechaFin" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "Movilidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PAPMI" (
    "id" TEXT NOT NULL,
    "cicloId" TEXT NOT NULL,
    "hallazgoId" TEXT,
    "meta" TEXT NOT NULL,
    "tipoMeta" TEXT NOT NULL,
    "accion" TEXT NOT NULL,
    "responsable" TEXT NOT NULL,
    "fuenteRecursos" TEXT,
    "cronograma" TEXT,
    "indicadorSeguimiento" TEXT,
    "periodicidad" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'Pendiente',
    "fechaInicio" TIMESTAMP(3),
    "fechaFin" TIMESTAMP(3),
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PAPMI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvaluadorExterno" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "especialidad" TEXT,
    "institucionOrigen" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'Pendiente',
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvaluadorExterno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VisitaEvaluacion" (
    "id" TEXT NOT NULL,
    "evaluadorId" TEXT NOT NULL,
    "cicloId" TEXT NOT NULL,
    "programaId" TEXT,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "hallazgos" TEXT,
    "recomendaciones" TEXT,
    "informe" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'Programada',
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VisitaEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormularioSnies" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "subtipo" TEXT,
    "datos" JSONB NOT NULL,
    "periodo" TEXT,
    "estado" TEXT DEFAULT 'Borrador',
    "creadoPor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "FormularioSnies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "institucionId" TEXT,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Institucion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nit" TEXT,
    "tipologia" TEXT NOT NULL DEFAULT 'Universidad',
    "codigoSniesIes" TEXT,
    "dominioCorreo" TEXT,
    "codigoInvitacion" TEXT,
    "contacto" TEXT,
    "estado" TEXT DEFAULT 'Activo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Institucion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plan" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "precio" DOUBLE PRECISION NOT NULL,
    "maxUsuarios" INTEGER,
    "caracteristicas" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Suscripcion" (
    "id" TEXT NOT NULL,
    "institucionId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "estado" TEXT NOT NULL DEFAULT 'Activo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Suscripcion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConfiguracionIntegracion" (
    "id" TEXT NOT NULL,
    "proveedor" TEXT NOT NULL,
    "apiKey" TEXT,
    "webhookUrl" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConfiguracionIntegracion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcesoAdministrativo" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'Pendiente',
    "prioridad" TEXT NOT NULL DEFAULT 'Media',
    "tipo" TEXT,
    "fechaLimite" TIMESTAMP(3),
    "responsableId" TEXT,
    "unidadId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "ProcesoAdministrativo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notificacion" (
    "id" TEXT NOT NULL,
    "asunto" TEXT NOT NULL,
    "mensaje" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "urlDestino" TEXT,
    "userId" TEXT NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "Notificacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CicloEvaluacion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3) NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'Programado',
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CicloEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstrumentoEvaluacion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT,
    "factorRef" TEXT,
    "caracteristicaRef" TEXT,
    "funcionSustantiva" TEXT,
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InstrumentoEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RespuestaEvaluacion" (
    "id" TEXT NOT NULL,
    "instrumentoId" TEXT NOT NULL,
    "cicloId" TEXT NOT NULL,
    "respondentId" TEXT NOT NULL,
    "puntaje" DOUBLE PRECISION,
    "comentarios" TEXT,
    "fechaRespuesta" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RespuestaEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evidencia" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipo" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "funcionSustantiva" TEXT,
    "indicadorRef" TEXT,
    "cicloId" TEXT,
    "programaId" TEXT,
    "creadoPor" TEXT NOT NULL,
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Evidencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hallazgo" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipo" TEXT NOT NULL,
    "funcionSustantiva" TEXT,
    "cicloId" TEXT NOT NULL,
    "indicadorRef" TEXT,
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Hallazgo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanMejoramiento" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'Programado',
    "prioridad" TEXT NOT NULL DEFAULT 'Media',
    "fechaInicio" TIMESTAMP(3),
    "fechaFin" TIMESTAMP(3),
    "hallazgoId" TEXT,
    "funcionSustantiva" TEXT,
    "responsableId" TEXT NOT NULL,
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanMejoramiento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TareaMejoramiento" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'Pendiente',
    "fechaLimite" TIMESTAMP(3),
    "planId" TEXT NOT NULL,
    "responsableId" TEXT NOT NULL,
    "evidenciaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TareaMejoramiento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModeloCalidad" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModeloCalidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Factor" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "peso" DOUBLE PRECISION NOT NULL,
    "modeloId" TEXT NOT NULL,
    "funcionSustantiva" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Factor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Caracteristica" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "factorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Caracteristica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Indicador" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "meta" DOUBLE PRECISION NOT NULL,
    "unidad" TEXT,
    "formula" TEXT,
    "caracteristicaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "institucionId" TEXT,

    CONSTRAINT "Indicador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentoGestion" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "categoria" TEXT,
    "funcionSustantiva" TEXT,
    "programaId" TEXT,
    "tipo" TEXT,
    "url" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "institucionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocumentoGestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asignatura" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "creditos" INTEGER NOT NULL DEFAULT 0,
    "semestreNivel" INTEGER NOT NULL DEFAULT 1,
    "intensidadHorariaTeoricaSemanal" INTEGER,
    "intensidadHorariaPracticaSemanal" INTEGER,
    "intensidadHorariaLaboratorioSemanal" INTEGER,
    "estimadoEstudiantesPorGrupo" INTEGER,
    "numeroGrupos" INTEGER NOT NULL DEFAULT 1,
    "requisitosAula" TEXT,
    "prerrequisitos" TEXT,
    "correquisitos" TEXT,
    "bloquesHorariosPreferidos" TEXT,
    "bloquesHorariosNoDisponibles" TEXT,
    "programaIds" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "Asignatura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DisponibilidadDocente" (
    "id" TEXT NOT NULL,
    "docenteId" TEXT NOT NULL,
    "asignaturaId" TEXT,
    "diaSemana" TEXT NOT NULL,
    "horaInicio" TEXT NOT NULL,
    "horaFin" TEXT NOT NULL,
    "tipoDisponibilidad" TEXT NOT NULL DEFAULT 'Disponible',
    "notas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "DisponibilidadDocente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DisponibilidadEspacio" (
    "id" TEXT NOT NULL,
    "espacioId" TEXT NOT NULL,
    "diaSemana" TEXT NOT NULL,
    "horaInicio" TEXT NOT NULL,
    "horaFin" TEXT NOT NULL,
    "tipoDisponibilidad" TEXT NOT NULL DEFAULT 'Disponible',
    "notas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "DisponibilidadEspacio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Horario" (
    "id" TEXT NOT NULL,
    "asignaturaId" TEXT NOT NULL,
    "grupo" TEXT NOT NULL,
    "diaSemana" TEXT NOT NULL,
    "horaInicio" TEXT NOT NULL,
    "horaFin" TEXT NOT NULL,
    "aulaId" TEXT,
    "programaId" TEXT,
    "ano" INTEGER NOT NULL,
    "semestre" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'Pendiente',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "Horario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AsignacionDocente" (
    "id" TEXT NOT NULL,
    "horarioId" TEXT NOT NULL,
    "docenteId" TEXT NOT NULL,
    "fechaAsignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "institucionId" TEXT,

    CONSTRAINT "AsignacionDocente_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UnidadOrganizacional_codigo_key" ON "UnidadOrganizacional"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramaEducativo_codigoSnies_key" ON "ProgramaEducativo"("codigoSnies");

-- CreateIndex
CREATE INDEX "ProgramaEducativo_institucionId_idx" ON "ProgramaEducativo"("institucionId");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");

-- CreateIndex
CREATE INDEX "ProyectoExtension_institucionId_idx" ON "ProyectoExtension"("institucionId");

-- CreateIndex
CREATE INDEX "ProyectoExtension_estado_idx" ON "ProyectoExtension"("estado");

-- CreateIndex
CREATE INDEX "RecursoFisico_institucionId_idx" ON "RecursoFisico"("institucionId");

-- CreateIndex
CREATE INDEX "RecursoTecnologico_institucionId_idx" ON "RecursoTecnologico"("institucionId");

-- CreateIndex
CREATE INDEX "Docente_institucionId_idx" ON "Docente"("institucionId");

-- CreateIndex
CREATE INDEX "Docente_unidadId_idx" ON "Docente"("unidadId");

-- CreateIndex
CREATE INDEX "Docente_categoriaMinciencias_idx" ON "Docente"("categoriaMinciencias");

-- CreateIndex
CREATE INDEX "Aula_institucionId_idx" ON "Aula"("institucionId");

-- CreateIndex
CREATE INDEX "Cohorte_institucionId_idx" ON "Cohorte"("institucionId");

-- CreateIndex
CREATE INDEX "Estudiante_institucionId_idx" ON "Estudiante"("institucionId");

-- CreateIndex
CREATE INDEX "Estudiante_cohorteId_idx" ON "Estudiante"("cohorteId");

-- CreateIndex
CREATE INDEX "Estudiante_programaId_idx" ON "Estudiante"("programaId");

-- CreateIndex
CREATE INDEX "Estudiante_estado_idx" ON "Estudiante"("estado");

-- CreateIndex
CREATE INDEX "ResultadoAprendizaje_institucionId_idx" ON "ResultadoAprendizaje"("institucionId");

-- CreateIndex
CREATE INDEX "ResultadoAprendizaje_programaId_idx" ON "ResultadoAprendizaje"("programaId");

-- CreateIndex
CREATE UNIQUE INDEX "ResultadoAprendizaje_programaId_codigo_key" ON "ResultadoAprendizaje"("programaId", "codigo");

-- CreateIndex
CREATE INDEX "MatrizTributacionRAP_institucionId_idx" ON "MatrizTributacionRAP"("institucionId");

-- CreateIndex
CREATE INDEX "MatrizTributacionRAP_rapId_idx" ON "MatrizTributacionRAP"("rapId");

-- CreateIndex
CREATE INDEX "MatrizTributacionRAP_asignaturaId_idx" ON "MatrizTributacionRAP"("asignaturaId");

-- CreateIndex
CREATE UNIQUE INDEX "MatrizTributacionRAP_rapId_asignaturaId_key" ON "MatrizTributacionRAP"("rapId", "asignaturaId");

-- CreateIndex
CREATE INDEX "GrupoInvestigacion_institucionId_idx" ON "GrupoInvestigacion"("institucionId");

-- CreateIndex
CREATE INDEX "GrupoInvestigacion_programaId_idx" ON "GrupoInvestigacion"("programaId");

-- CreateIndex
CREATE INDEX "GrupoInvestigacion_categoriaMinciencias_idx" ON "GrupoInvestigacion"("categoriaMinciencias");

-- CreateIndex
CREATE INDEX "ProyectoInvestigacion_institucionId_idx" ON "ProyectoInvestigacion"("institucionId");

-- CreateIndex
CREATE INDEX "RecursoUnidad_institucionId_idx" ON "RecursoUnidad"("institucionId");

-- CreateIndex
CREATE INDEX "ActividadBienestar_institucionId_idx" ON "ActividadBienestar"("institucionId");

-- CreateIndex
CREATE INDEX "ServicioBienestar_institucionId_idx" ON "ServicioBienestar"("institucionId");

-- CreateIndex
CREATE INDEX "ConvenioInternacional_institucionId_idx" ON "ConvenioInternacional"("institucionId");

-- CreateIndex
CREATE INDEX "Movilidad_institucionId_idx" ON "Movilidad"("institucionId");

-- CreateIndex
CREATE INDEX "PAPMI_institucionId_idx" ON "PAPMI"("institucionId");

-- CreateIndex
CREATE INDEX "PAPMI_cicloId_idx" ON "PAPMI"("cicloId");

-- CreateIndex
CREATE INDEX "PAPMI_hallazgoId_idx" ON "PAPMI"("hallazgoId");

-- CreateIndex
CREATE INDEX "PAPMI_estado_idx" ON "PAPMI"("estado");

-- CreateIndex
CREATE INDEX "EvaluadorExterno_institucionId_idx" ON "EvaluadorExterno"("institucionId");

-- CreateIndex
CREATE INDEX "EvaluadorExterno_estado_idx" ON "EvaluadorExterno"("estado");

-- CreateIndex
CREATE INDEX "VisitaEvaluacion_institucionId_idx" ON "VisitaEvaluacion"("institucionId");

-- CreateIndex
CREATE INDEX "VisitaEvaluacion_evaluadorId_idx" ON "VisitaEvaluacion"("evaluadorId");

-- CreateIndex
CREATE INDEX "VisitaEvaluacion_cicloId_idx" ON "VisitaEvaluacion"("cicloId");

-- CreateIndex
CREATE INDEX "VisitaEvaluacion_estado_idx" ON "VisitaEvaluacion"("estado");

-- CreateIndex
CREATE INDEX "FormularioSnies_institucionId_idx" ON "FormularioSnies"("institucionId");

-- CreateIndex
CREATE INDEX "AuditLog_institucionId_idx" ON "AuditLog"("institucionId");

-- CreateIndex
CREATE UNIQUE INDEX "Institucion_dominioCorreo_key" ON "Institucion"("dominioCorreo");

-- CreateIndex
CREATE UNIQUE INDEX "Institucion_codigoInvitacion_key" ON "Institucion"("codigoInvitacion");

-- CreateIndex
CREATE INDEX "ProcesoAdministrativo_institucionId_idx" ON "ProcesoAdministrativo"("institucionId");

-- CreateIndex
CREATE INDEX "Notificacion_institucionId_idx" ON "Notificacion"("institucionId");

-- CreateIndex
CREATE INDEX "CicloEvaluacion_institucionId_idx" ON "CicloEvaluacion"("institucionId");

-- CreateIndex
CREATE INDEX "CicloEvaluacion_tipo_idx" ON "CicloEvaluacion"("tipo");

-- CreateIndex
CREATE INDEX "CicloEvaluacion_estado_idx" ON "CicloEvaluacion"("estado");

-- CreateIndex
CREATE INDEX "InstrumentoEvaluacion_institucionId_idx" ON "InstrumentoEvaluacion"("institucionId");

-- CreateIndex
CREATE INDEX "InstrumentoEvaluacion_tipo_idx" ON "InstrumentoEvaluacion"("tipo");

-- CreateIndex
CREATE INDEX "RespuestaEvaluacion_instrumentoId_idx" ON "RespuestaEvaluacion"("instrumentoId");

-- CreateIndex
CREATE INDEX "RespuestaEvaluacion_cicloId_idx" ON "RespuestaEvaluacion"("cicloId");

-- CreateIndex
CREATE INDEX "RespuestaEvaluacion_institucionId_idx" ON "RespuestaEvaluacion"("institucionId");

-- CreateIndex
CREATE INDEX "Evidencia_institucionId_idx" ON "Evidencia"("institucionId");

-- CreateIndex
CREATE INDEX "Evidencia_cicloId_idx" ON "Evidencia"("cicloId");

-- CreateIndex
CREATE INDEX "Evidencia_programaId_idx" ON "Evidencia"("programaId");

-- CreateIndex
CREATE INDEX "Evidencia_creadoPor_idx" ON "Evidencia"("creadoPor");

-- CreateIndex
CREATE INDEX "Evidencia_indicadorRef_idx" ON "Evidencia"("indicadorRef");

-- CreateIndex
CREATE INDEX "Hallazgo_institucionId_idx" ON "Hallazgo"("institucionId");

-- CreateIndex
CREATE INDEX "Hallazgo_cicloId_idx" ON "Hallazgo"("cicloId");

-- CreateIndex
CREATE INDEX "Hallazgo_tipo_idx" ON "Hallazgo"("tipo");

-- CreateIndex
CREATE INDEX "PlanMejoramiento_institucionId_idx" ON "PlanMejoramiento"("institucionId");

-- CreateIndex
CREATE INDEX "PlanMejoramiento_hallazgoId_idx" ON "PlanMejoramiento"("hallazgoId");

-- CreateIndex
CREATE INDEX "PlanMejoramiento_responsableId_idx" ON "PlanMejoramiento"("responsableId");

-- CreateIndex
CREATE INDEX "PlanMejoramiento_estado_idx" ON "PlanMejoramiento"("estado");

-- CreateIndex
CREATE INDEX "TareaMejoramiento_planId_idx" ON "TareaMejoramiento"("planId");

-- CreateIndex
CREATE INDEX "TareaMejoramiento_responsableId_idx" ON "TareaMejoramiento"("responsableId");

-- CreateIndex
CREATE INDEX "TareaMejoramiento_evidenciaId_idx" ON "TareaMejoramiento"("evidenciaId");

-- CreateIndex
CREATE INDEX "TareaMejoramiento_estado_idx" ON "TareaMejoramiento"("estado");

-- CreateIndex
CREATE INDEX "ModeloCalidad_institucionId_idx" ON "ModeloCalidad"("institucionId");

-- CreateIndex
CREATE INDEX "Factor_modeloId_idx" ON "Factor"("modeloId");

-- CreateIndex
CREATE INDEX "Caracteristica_factorId_idx" ON "Caracteristica"("factorId");

-- CreateIndex
CREATE INDEX "Indicador_caracteristicaId_idx" ON "Indicador"("caracteristicaId");

-- CreateIndex
CREATE INDEX "Indicador_institucionId_idx" ON "Indicador"("institucionId");

-- CreateIndex
CREATE INDEX "DocumentoGestion_institucionId_idx" ON "DocumentoGestion"("institucionId");

-- CreateIndex
CREATE INDEX "DocumentoGestion_programaId_idx" ON "DocumentoGestion"("programaId");

-- CreateIndex
CREATE INDEX "DocumentoGestion_autorId_idx" ON "DocumentoGestion"("autorId");

-- CreateIndex
CREATE INDEX "DocumentoGestion_categoria_idx" ON "DocumentoGestion"("categoria");

-- CreateIndex
CREATE UNIQUE INDEX "Asignatura_codigo_key" ON "Asignatura"("codigo");

-- CreateIndex
CREATE INDEX "Asignatura_institucionId_idx" ON "Asignatura"("institucionId");

-- CreateIndex
CREATE INDEX "DisponibilidadDocente_institucionId_idx" ON "DisponibilidadDocente"("institucionId");

-- CreateIndex
CREATE INDEX "DisponibilidadDocente_docenteId_idx" ON "DisponibilidadDocente"("docenteId");

-- CreateIndex
CREATE INDEX "DisponibilidadDocente_asignaturaId_idx" ON "DisponibilidadDocente"("asignaturaId");

-- CreateIndex
CREATE INDEX "DisponibilidadEspacio_institucionId_idx" ON "DisponibilidadEspacio"("institucionId");

-- CreateIndex
CREATE INDEX "DisponibilidadEspacio_espacioId_idx" ON "DisponibilidadEspacio"("espacioId");

-- CreateIndex
CREATE INDEX "Horario_institucionId_idx" ON "Horario"("institucionId");

-- CreateIndex
CREATE INDEX "Horario_asignaturaId_idx" ON "Horario"("asignaturaId");

-- CreateIndex
CREATE INDEX "Horario_diaSemana_idx" ON "Horario"("diaSemana");

-- CreateIndex
CREATE INDEX "Horario_ano_semestre_idx" ON "Horario"("ano", "semestre");

-- CreateIndex
CREATE UNIQUE INDEX "AsignacionDocente_horarioId_key" ON "AsignacionDocente"("horarioId");

-- CreateIndex
CREATE INDEX "AsignacionDocente_institucionId_idx" ON "AsignacionDocente"("institucionId");

-- CreateIndex
CREATE INDEX "AsignacionDocente_docenteId_idx" ON "AsignacionDocente"("docenteId");

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadOrganizacional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnidadOrganizacional" ADD CONSTRAINT "UnidadOrganizacional_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramaEducativo" ADD CONSTRAINT "ProgramaEducativo_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadOrganizacional"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramaEducativo" ADD CONSTRAINT "ProgramaEducativo_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProyectoExtension" ADD CONSTRAINT "ProyectoExtension_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecursoFisico" ADD CONSTRAINT "RecursoFisico_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecursoFisico" ADD CONSTRAINT "RecursoFisico_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecursoTecnologico" ADD CONSTRAINT "RecursoTecnologico_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecursoTecnologico" ADD CONSTRAINT "RecursoTecnologico_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Docente" ADD CONSTRAINT "Docente_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadOrganizacional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Docente" ADD CONSTRAINT "Docente_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aula" ADD CONSTRAINT "Aula_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aula" ADD CONSTRAINT "Aula_cohorteId_fkey" FOREIGN KEY ("cohorteId") REFERENCES "Cohorte"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aula" ADD CONSTRAINT "Aula_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cohorte" ADD CONSTRAINT "Cohorte_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cohorte" ADD CONSTRAINT "Cohorte_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Estudiante" ADD CONSTRAINT "Estudiante_cohorteId_fkey" FOREIGN KEY ("cohorteId") REFERENCES "Cohorte"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Estudiante" ADD CONSTRAINT "Estudiante_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Estudiante" ADD CONSTRAINT "Estudiante_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultadoAprendizaje" ADD CONSTRAINT "ResultadoAprendizaje_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultadoAprendizaje" ADD CONSTRAINT "ResultadoAprendizaje_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatrizTributacionRAP" ADD CONSTRAINT "MatrizTributacionRAP_rapId_fkey" FOREIGN KEY ("rapId") REFERENCES "ResultadoAprendizaje"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatrizTributacionRAP" ADD CONSTRAINT "MatrizTributacionRAP_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatrizTributacionRAP" ADD CONSTRAINT "MatrizTributacionRAP_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GrupoInvestigacion" ADD CONSTRAINT "GrupoInvestigacion_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GrupoInvestigacion" ADD CONSTRAINT "GrupoInvestigacion_liderDocenteId_fkey" FOREIGN KEY ("liderDocenteId") REFERENCES "Docente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GrupoInvestigacion" ADD CONSTRAINT "GrupoInvestigacion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProyectoInvestigacion" ADD CONSTRAINT "ProyectoInvestigacion_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadOrganizacional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProyectoInvestigacion" ADD CONSTRAINT "ProyectoInvestigacion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecursoUnidad" ADD CONSTRAINT "RecursoUnidad_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadOrganizacional"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecursoUnidad" ADD CONSTRAINT "RecursoUnidad_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActividadBienestar" ADD CONSTRAINT "ActividadBienestar_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServicioBienestar" ADD CONSTRAINT "ServicioBienestar_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConvenioInternacional" ADD CONSTRAINT "ConvenioInternacional_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Movilidad" ADD CONSTRAINT "Movilidad_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAPMI" ADD CONSTRAINT "PAPMI_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "CicloEvaluacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAPMI" ADD CONSTRAINT "PAPMI_hallazgoId_fkey" FOREIGN KEY ("hallazgoId") REFERENCES "Hallazgo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAPMI" ADD CONSTRAINT "PAPMI_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvaluadorExterno" ADD CONSTRAINT "EvaluadorExterno_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VisitaEvaluacion" ADD CONSTRAINT "VisitaEvaluacion_evaluadorId_fkey" FOREIGN KEY ("evaluadorId") REFERENCES "EvaluadorExterno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VisitaEvaluacion" ADD CONSTRAINT "VisitaEvaluacion_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "CicloEvaluacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VisitaEvaluacion" ADD CONSTRAINT "VisitaEvaluacion_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VisitaEvaluacion" ADD CONSTRAINT "VisitaEvaluacion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormularioSnies" ADD CONSTRAINT "FormularioSnies_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Suscripcion" ADD CONSTRAINT "Suscripcion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Suscripcion" ADD CONSTRAINT "Suscripcion_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcesoAdministrativo" ADD CONSTRAINT "ProcesoAdministrativo_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcesoAdministrativo" ADD CONSTRAINT "ProcesoAdministrativo_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "UnidadOrganizacional"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcesoAdministrativo" ADD CONSTRAINT "ProcesoAdministrativo_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CicloEvaluacion" ADD CONSTRAINT "CicloEvaluacion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstrumentoEvaluacion" ADD CONSTRAINT "InstrumentoEvaluacion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespuestaEvaluacion" ADD CONSTRAINT "RespuestaEvaluacion_instrumentoId_fkey" FOREIGN KEY ("instrumentoId") REFERENCES "InstrumentoEvaluacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespuestaEvaluacion" ADD CONSTRAINT "RespuestaEvaluacion_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "CicloEvaluacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespuestaEvaluacion" ADD CONSTRAINT "RespuestaEvaluacion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidencia" ADD CONSTRAINT "Evidencia_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "CicloEvaluacion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidencia" ADD CONSTRAINT "Evidencia_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidencia" ADD CONSTRAINT "Evidencia_creadoPor_fkey" FOREIGN KEY ("creadoPor") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidencia" ADD CONSTRAINT "Evidencia_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hallazgo" ADD CONSTRAINT "Hallazgo_cicloId_fkey" FOREIGN KEY ("cicloId") REFERENCES "CicloEvaluacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hallazgo" ADD CONSTRAINT "Hallazgo_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanMejoramiento" ADD CONSTRAINT "PlanMejoramiento_hallazgoId_fkey" FOREIGN KEY ("hallazgoId") REFERENCES "Hallazgo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanMejoramiento" ADD CONSTRAINT "PlanMejoramiento_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanMejoramiento" ADD CONSTRAINT "PlanMejoramiento_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TareaMejoramiento" ADD CONSTRAINT "TareaMejoramiento_planId_fkey" FOREIGN KEY ("planId") REFERENCES "PlanMejoramiento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TareaMejoramiento" ADD CONSTRAINT "TareaMejoramiento_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TareaMejoramiento" ADD CONSTRAINT "TareaMejoramiento_evidenciaId_fkey" FOREIGN KEY ("evidenciaId") REFERENCES "Evidencia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModeloCalidad" ADD CONSTRAINT "ModeloCalidad_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Factor" ADD CONSTRAINT "Factor_modeloId_fkey" FOREIGN KEY ("modeloId") REFERENCES "ModeloCalidad"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Caracteristica" ADD CONSTRAINT "Caracteristica_factorId_fkey" FOREIGN KEY ("factorId") REFERENCES "Factor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Indicador" ADD CONSTRAINT "Indicador_caracteristicaId_fkey" FOREIGN KEY ("caracteristicaId") REFERENCES "Caracteristica"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Indicador" ADD CONSTRAINT "Indicador_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentoGestion" ADD CONSTRAINT "DocumentoGestion_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "ProgramaEducativo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentoGestion" ADD CONSTRAINT "DocumentoGestion_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentoGestion" ADD CONSTRAINT "DocumentoGestion_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asignatura" ADD CONSTRAINT "Asignatura_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisponibilidadDocente" ADD CONSTRAINT "DisponibilidadDocente_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisponibilidadDocente" ADD CONSTRAINT "DisponibilidadDocente_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisponibilidadEspacio" ADD CONSTRAINT "DisponibilidadEspacio_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Horario" ADD CONSTRAINT "Horario_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Horario" ADD CONSTRAINT "Horario_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionDocente" ADD CONSTRAINT "AsignacionDocente_horarioId_fkey" FOREIGN KEY ("horarioId") REFERENCES "Horario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionDocente" ADD CONSTRAINT "AsignacionDocente_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

