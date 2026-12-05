import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth/next";

import { ThemeToggle } from "@/components/theme-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  let planes: any[] = [];
  try {
    planes = await prisma.plan.findMany({
      orderBy: { precio: "asc" },
    });
  } catch (e) {
    console.error("Error fetching planes", e);
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 overflow-x-hidden">
      {/* Navbar Corporativa */}
      <header className="fixed top-0 z-50 w-full bg-background/85 border-b border-border backdrop-blur-md">
        <div className="container mx-auto px-6 h-18 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-primary-foreground shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-foreground">
              SIAC<span className="text-primary">-ES</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <Link href="#soluciones" className="hover:text-foreground transition-colors">
              Soluciones
            </Link>
            <Link href="#producto" className="hover:text-foreground transition-colors">
              Plataforma
            </Link>
            <Link href="#inversion" className="hover:text-foreground transition-colors">
              Planes
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {session ? (
              <Button asChild size="sm" className="rounded-lg font-semibold shadow-sm">
                <Link href={session.user?.role === "SuperAdmin" ? "/superadmin" : "/dashboard"}>
                  Ir al Panel <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2"
                >
                  Iniciar Sesión
                </Link>
                <Button asChild size="sm" className="rounded-lg font-semibold shadow-sm">
                  <Link href="/register">
                    Crear Cuenta <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative border-b border-border bg-card">
          <div className="container mx-auto">
            <div className="flex flex-col lg:flex-row items-center">
              <div className="flex-1 py-16 lg:py-24 px-6 lg:pl-8 lg:pr-16 text-center lg:text-left">
                <Badge
                  variant="secondary"
                  className="mb-6 gap-1.5 px-3 py-1 text-xs font-semibold text-primary bg-primary/10 border border-primary/20"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Plataforma Multi-IES / IU · Decreto 1330 · CNA · SNIES
                </Badge>
                <h1 className="text-4xl md:text-5xl xl:text-6xl font-extrabold tracking-tight mb-6 text-foreground leading-[1.08]">
                  Excelencia Académica,{" "}
                  <span className="text-primary">Gestión Inteligente.</span>
                </h1>
                <p className="text-base md:text-lg text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  Centraliza la autoevaluación, Matriz RAPs (Decreto 1330), evidencias, horarios CSP y reportes XML SNIES de tu Institución de Educación Superior en una plataforma segura y totalmente aislada por universidad.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                  <Button asChild size="lg" className="rounded-lg px-7 h-12 text-base font-semibold shadow-md">
                    <Link href={session ? "/dashboard" : "/login"}>
                      Acceder a la Plataforma <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="rounded-lg px-7 h-12 text-base font-semibold"
                  >
                    <Link href="#producto">Explorar Módulos</Link>
                  </Button>
                </div>

                <div className="mt-10 pt-8 border-t border-border flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-medium text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Aislamiento Multi-Inquilino
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Matriz RAPs Decreto 1330
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Exportación XML SNIES & CNA
                  </div>
                </div>
              </div>

              <div className="flex-1 w-full relative min-h-[360px] lg:min-h-[620px]">
                <img
                  src="/images/academic_hero.png"
                  alt="Administradores universitarios usando la plataforma SIAC-ES"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-card to-transparent hidden lg:block" />
              </div>
            </div>
          </div>
        </section>

        {/* Propuesta de Valor */}
        <section id="soluciones" className="py-20 bg-background">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
                Diseñado para los retos reales de la Educación Superior
              </h2>
              <p className="text-base md:text-lg text-muted-foreground">
                Reemplaza hojas de cálculo dispersas con una arquitectura SaaS Multi-Inquilino donde cada Universidad o Institución Universitaria opera en total privacidad.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: "Aislamiento Multi-IES / IU",
                  desc: "Cada universidad cuenta con su propio código de invitación, dominio oficial, usuarios y almacenamiento S3 aislado.",
                  icon: ShieldCheck,
                },
                {
                  title: "Matriz RAPs (Dec. 1330)",
                  desc: "Define Resultados de Aprendizaje del Programa y mapea su tributación curricular (Inicial, Intermedio, Avanzado).",
                  icon: Target,
                },
                {
                  title: "SNIES, CNA y Registro",
                  desc: "Validador previo, exportación XML para SNIES, cuadros maestros CNA y redacción asistida con IA Gemini.",
                  icon: Award,
                },
                {
                  title: "Tableros y KPIs Reales",
                  desc: "Monitorea docencia, investigación, bienestar, planes de mejora y ciclos de autoevaluación en tiempo real.",
                  icon: BarChart3,
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="bg-card p-7 rounded-2xl border border-border shadow-sm hover:border-primary/40 hover:shadow-md transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 text-primary">
                    <feat.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2.5">{feat.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase de Producto */}
        <section id="producto" className="py-20 bg-card border-y border-border">
          <div className="container mx-auto px-6">
            <div className="flex flex-col lg:flex-row items-center gap-14 mb-20">
              <div className="flex-1 lg:pr-8">
                <Badge variant="outline" className="mb-4 gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Experiencia Moderna y Guiada
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
                  Tableros de Mando Gerenciales y Visita Guiada
                </h2>
                <p className="text-base text-muted-foreground mb-6 leading-relaxed">
                  Monitorea la salud institucional en tiempo real con indicadores consolidados, buscador instantáneo <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs">Ctrl K</kbd>, modo oscuro y recorrido guiado paso a paso para cada rol.
                </p>
                <ul className="space-y-3 mb-8 text-sm">
                  <li className="flex items-start gap-2.5 text-foreground/90">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span>Métricas en vivo por institución y por programa académico.</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-foreground/90">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span>Reportes gerenciales listos para visitas de pares CNA y CONACES.</span>
                  </li>
                </ul>
              </div>
              <div className="flex-1 relative w-full rounded-2xl overflow-hidden border border-border shadow-xl bg-muted/40 p-2 lg:p-3">
                <img
                  src="/images/dashboard.png"
                  alt="Dashboard Gerencial SIAC-ES"
                  className="w-full h-auto rounded-xl border border-border shadow-sm"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse lg:flex-row items-center gap-14">
              <div className="flex-1 relative w-full rounded-2xl overflow-hidden border border-border shadow-xl bg-muted/40 p-2 lg:p-3">
                <img
                  src="/images/modules.png"
                  alt="Gestión de Módulos Misionales SIAC-ES"
                  className="w-full h-auto rounded-xl border border-border shadow-sm"
                />
              </div>
              <div className="flex-1 lg:pl-8">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
                  Gestión Misional y Motor de Horarios CSP
                </h2>
                <p className="text-base text-muted-foreground mb-6 leading-relaxed">
                  Administra los ejes fundamentales de la educación superior sin fricción: docencia, investigación, extensión, bienestar, internacionalización y generación automática de horarios sin cruces.
                </p>
                <ul className="space-y-3 mb-8 text-sm">
                  <li className="flex items-start gap-2.5 text-foreground/90">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span>Evaluación docente, semilleros de investigación e impacto de extensión.</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-foreground/90">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span>Asignación inteligente de aulas según capacidad, laboratorios y prioridad.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="relative py-20 bg-slate-950 text-white overflow-hidden">
          <img
            src="/images/academic_students.png"
            alt="Estudiantes Universitarios"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay"
          />
          <div className="container mx-auto px-6 relative z-10 text-center max-w-3xl">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-6">
              El fin último: El Éxito Estudiantil
            </h2>
            <p className="text-base md:text-lg text-slate-200 leading-relaxed mb-8">
              Al reducir el tiempo invertido en burocracia administrativa y recolección manual de evidencias, tu universidad puede enfocarse en la calidad educativa y el bienestar de su comunidad.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="rounded-lg bg-white text-slate-950 hover:bg-slate-100 px-8 font-bold shadow-lg">
                <Link href="/register">Registrar mi Cuenta</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-lg border-white/30 bg-white/10 text-white hover:bg-white/20 px-8 font-semibold">
                <Link href="/login">Acceso Institucional</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Planes */}
        <section id="inversion" className="py-20 bg-background">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4 text-foreground">
                Inversión y Licenciamiento
              </h2>
              <p className="text-base text-muted-foreground">
                Modelos de suscripción transparentes adaptados al volumen y tipología de tu Universidad o Institución Universitaria.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {planes.length === 0 ? (
                <div className="col-span-full p-10 text-center bg-card border border-border rounded-2xl shadow-sm space-y-4">
                  <Building2 className="h-10 w-10 text-primary mx-auto" />
                  <p className="text-foreground font-semibold text-lg">
                    Licenciamiento adaptable para IES e Instituciones Universitarias
                  </p>
                  <p className="text-muted-foreground text-sm max-w-md mx-auto">
                    El SuperAdmin puede configurar planes dinámicos desde el panel central o puedes iniciar sesión directamente con tu institución.
                  </p>
                  <Button asChild>
                    <Link href="/login">Ingresar a SIAC-ES</Link>
                  </Button>
                </div>
              ) : (
                planes.map((plan, idx) => {
                  const caracteristicas = Array.isArray(plan.caracteristicas) ? plan.caracteristicas : [];
                  const isPopular = planes.length === 3 ? idx === 1 : idx === planes.length - 1;

                  return (
                    <div
                      key={plan.id}
                      className={`relative flex flex-col bg-card rounded-2xl transition-all duration-200 ${
                        isPopular
                          ? "border-2 border-primary shadow-xl lg:-translate-y-2 z-20"
                          : "border border-border shadow-sm hover:shadow-md z-10"
                      }`}
                    >
                      {isPopular && (
                        <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                          <span className="bg-primary text-primary-foreground text-[11px] font-bold px-3.5 py-1 rounded-full uppercase tracking-wider">
                            Más Elegido
                          </span>
                        </div>
                      )}

                      <div className="p-8 pb-6 border-b border-border text-center">
                        <h3 className="text-2xl font-bold text-foreground mb-2">{plan.nombre}</h3>
                        <p className="text-sm text-muted-foreground min-h-[40px]">{plan.descripcion}</p>
                      </div>

                      <div className="p-8 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-center mb-8 flex items-baseline justify-center gap-1">
                            <span className="text-4xl font-extrabold text-foreground">${plan.precio}</span>
                            <span className="text-muted-foreground font-medium text-sm">/mes</span>
                          </div>

                          <ul className="space-y-3.5 mb-8">
                            <li className="flex items-start gap-2.5 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                              <span className="font-semibold text-foreground">
                                {plan.maxUsuarios
                                  ? `Hasta ${plan.maxUsuarios} cuentas institucionales`
                                  : "Usuarios ilimitados"}
                              </span>
                            </li>
                            {caracteristicas.map((car: any, i: number) => (
                              <li key={i} className="flex items-start gap-2.5 text-sm">
                                <CheckCircle2 className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                <span className="text-muted-foreground">{car.toString()}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Button
                          asChild
                          variant={isPopular ? "default" : "outline"}
                          className="w-full rounded-lg h-11 font-semibold"
                        >
                          <Link href="/register">Comenzar con {plan.nombre}</Link>
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="font-bold text-lg text-foreground">SIAC-ES</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <Link href="#soluciones" className="hover:text-foreground transition-colors">
                Soluciones
              </Link>
              <Link href="#producto" className="hover:text-foreground transition-colors">
                Plataforma
              </Link>
              <Link href="#inversion" className="hover:text-foreground transition-colors">
                Planes
              </Link>
              <Link href="/login" className="hover:text-foreground transition-colors">
                Acceso Institucional
              </Link>
            </div>
          </div>
          <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} SIAC-ES. Soluciones de Calidad para la Educación Superior.</p>
            <p>Aislamiento Multi-IES/IU · Decreto 1330 · CNA · SNIES</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
