import { ArrowRight, CheckCircle2, ShieldCheck, GraduationCap, Building2, ChevronRight, BarChart3 } from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth/next";

import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  let planes: any[] = [];
  try {
    planes = await prisma.plan.findMany({
      orderBy: { precio: 'asc' }
    });
  } catch (e) {
    console.error("Error fetching planes", e);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600/20 overflow-x-hidden">
      
      {/* Navbar Corporativa */}
      <header className="fixed top-0 z-50 w-full bg-white/90 border-b border-slate-200 backdrop-blur-md">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-900 text-white shadow-md">
               <Building2 className="h-6 w-6" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-slate-900">
              SIAC<span className="text-blue-600">-ES</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <Link href="#soluciones" className="hover:text-blue-700 transition-colors">Soluciones</Link>
            <Link href="#producto" className="hover:text-blue-700 transition-colors">Plataforma</Link>
            <Link href="#inversion" className="hover:text-blue-700 transition-colors">Inversión</Link>
          </nav>
          <div className="flex items-center gap-4">
            {session ? (
              <Link href="/dashboard">
                <Button className="rounded-md bg-blue-900 hover:bg-blue-800 text-white px-6 font-semibold shadow-sm transition-all">
                  Panel Institucional <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden sm:inline-flex text-sm font-semibold text-slate-600 hover:text-blue-700 transition-colors">
                  Acceso Institucional
                </Link>
                <Link href="/login">
                  <Button className="rounded-md bg-blue-600 hover:bg-blue-700 text-white px-6 shadow-md font-semibold transition-all">
                    Solicitar Demo <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pt-20">
        {/* Hero Section Institucional */}
        <section className="relative bg-white border-b border-slate-200">
          <div className="container mx-auto">
            <div className="flex flex-col lg:flex-row items-center">
              
              {/* Texto Hero */}
              <div className="flex-1 py-20 px-6 lg:pl-12 lg:pr-20 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-semibold mb-6">
                  <ShieldCheck className="h-4 w-4" />
                  Software de Acreditación Universitario
                </div>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-slate-900 leading-[1.1]">
                  Excelencia Académica,<br className="hidden lg:block"/>
                  <span className="text-blue-700">Gestión Inteligente.</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-600 mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  Centralice la autoevaluación, evidencia y reportería normativa de su Institución de Educación Superior en una única plataforma segura y auditable.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                   <Link href="#producto">
                    <Button className="rounded-md bg-blue-700 hover:bg-blue-800 text-white px-8 py-6 text-lg font-semibold shadow-md">
                      Descubrir la Plataforma
                    </Button>
                   </Link>
                   <Link href="#inversion">
                    <Button variant="outline" className="rounded-md px-8 py-6 text-lg font-semibold border-slate-300 text-slate-700 hover:bg-slate-50">
                      Ver Opciones de Inversión
                    </Button>
                   </Link>
                </div>
                
                {/* Trust indicators */}
                <div className="mt-12 pt-8 border-t border-slate-100 flex items-center justify-center lg:justify-start gap-8 opacity-70">
                   <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                     <CheckCircle2 className="h-5 w-5 text-green-600" /> Aislamiento de Datos
                   </div>
                   <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                     <CheckCircle2 className="h-5 w-5 text-green-600" /> Cumplimiento Normativo
                   </div>
                </div>
              </div>

              {/* Imagen Hero Académica */}
              <div className="flex-1 w-full relative min-h-[400px] lg:min-h-[700px]">
                 <img 
                   src="/images/academic_hero.png" 
                   alt="Administradores universitarios usando la plataforma" 
                   className="absolute inset-0 w-full h-full object-cover object-center"
                 />
                 {/* Overlay Gradient for readability if needed, or just edge fading */}
                 <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent hidden lg:block" />
              </div>

            </div>
          </div>
        </section>

        {/* Propuesta de Valor / Beneficios */}
        <section id="soluciones" className="py-24 bg-slate-50">
          <div className="container mx-auto px-6">
             <div className="text-center max-w-3xl mx-auto mb-20">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Diseñado para los retos de la Educación Superior</h2>
                <p className="text-lg text-slate-600">Reemplace las hojas de cálculo dispersas y los repositorios desorganizados con una arquitectura SaaS Multi-Inquilino que garantiza la integridad de la información institucional.</p>
             </div>

             <div className="grid md:grid-cols-3 gap-10">
               {[
                 { title: "Seguridad Multi-Institución", desc: "Su información es estrictamente privada. Nuestra arquitectura asegura que los datos de su universidad jamás interactúen con otros repositorios.", icon: ShieldCheck },
                 { title: "Gestión de Evidencias", desc: "Repositorio centralizado para planes de mejora, evaluación docente y proyectos de investigación, listo para auditorías.", icon: GraduationCap },
                 { title: "Toma de Decisiones", desc: "Tableros de control directivos que procesan la información de cada módulo para mostrar el cumplimiento de objetivos estratégicos.", icon: BarChart3 },
               ].map((feat, idx) => (
                 <div key={idx} className="bg-white p-10 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow">
                   <div className="w-14 h-14 rounded-lg bg-blue-50 flex items-center justify-center mb-6 text-blue-700">
                     <feat.icon className="h-7 w-7" />
                   </div>
                   <h3 className="text-xl font-bold text-slate-900 mb-4">{feat.title}</h3>
                   <p className="text-slate-600 leading-relaxed">{feat.desc}</p>
                 </div>
               ))}
             </div>
          </div>
        </section>

        {/* Showcase de Producto */}
        <section id="producto" className="py-24 bg-white border-y border-slate-200">
          <div className="container mx-auto px-6">
            
            <div className="flex flex-col lg:flex-row items-center gap-16 mb-24">
              <div className="flex-1 lg:pr-10">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Tableros de Mando Gerenciales</h2>
                <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                  Monitoree la salud institucional en tiempo real. Nuestros tableros consolidan la información de todas las facultades y dependencias administrativas para ofrecer una visión panorámica a la Alta Dirección.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3 text-slate-700">
                    <CheckCircle2 className="h-6 w-6 text-blue-600 shrink-0" /> <span className="font-medium">Métricas de cumplimiento de acreditación.</span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-700">
                    <CheckCircle2 className="h-6 w-6 text-blue-600 shrink-0" /> <span className="font-medium">Reportes gerenciales exportables para comités evaluadores.</span>
                  </li>
                </ul>
              </div>
              <div className="flex-1 relative w-full rounded-2xl overflow-hidden border border-slate-200 shadow-2xl bg-slate-100 p-2 lg:p-4">
                 <img src="/images/dashboard.png" alt="Dashboard Gerencial" className="w-full h-auto rounded-xl border border-slate-200 shadow-sm" />
              </div>
            </div>

            <div className="flex flex-col-reverse lg:flex-row items-center gap-16">
              <div className="flex-1 relative w-full rounded-2xl overflow-hidden border border-slate-200 shadow-2xl bg-slate-100 p-2 lg:p-4">
                 <img src="/images/modules.png" alt="Gestión de Módulos Misionales" className="w-full h-auto rounded-xl border border-slate-200 shadow-sm" />
              </div>
              <div className="flex-1 lg:pl-10">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Gestión Misional Centralizada</h2>
                <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                  Administre los ejes fundamentales de la educación superior sin fricción. Organice la estructura departamental, gestione currículos y documente el avance investigativo.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3 text-slate-700">
                    <CheckCircle2 className="h-6 w-6 text-blue-600 shrink-0" /> <span className="font-medium">Módulo de Evaluación y Formación Docente.</span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-700">
                    <CheckCircle2 className="h-6 w-6 text-blue-600 shrink-0" /> <span className="font-medium">Gestión de Proyectos de Investigación e Impacto Social.</span>
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </section>

        {/* Imagen de Estudiantes / Retorno de Inversión */}
        <section className="relative py-24 bg-blue-900 text-white overflow-hidden">
           <img 
             src="/images/academic_students.png" 
             alt="Estudiantes Universitarios" 
             className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay"
           />
           <div className="container mx-auto px-6 relative z-10 text-center max-w-4xl">
              <h2 className="text-4xl md:text-5xl font-bold mb-8">El fin último: El Éxito Estudiantil</h2>
              <p className="text-xl text-blue-100 leading-relaxed mb-10">
                Al reducir el tiempo invertido en burocracia administrativa y recolección de evidencias para acreditación, su institución puede enfocarse en lo que realmente importa: la calidad de la educación y el bienestar de su comunidad estudiantil.
              </p>
              <Button className="rounded-md bg-white text-blue-900 hover:bg-slate-100 px-8 py-6 text-lg font-bold shadow-lg">
                 Solicitar Asesoría Institucional
              </Button>
           </div>
        </section>

        {/* Pricing Section Institucional */}
        <section id="inversion" className="py-24 bg-slate-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-20 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-slate-900">Inversión y Licenciamiento</h2>
              <p className="text-lg text-slate-600">Modelos de suscripción transparentes, adaptados al volumen y la complejidad operativa de su Universidad o Instituto.</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {planes.length === 0 ? (
                <div className="col-span-full p-12 text-center bg-white border border-slate-200 rounded-2xl shadow-sm">
                  <p className="text-slate-500 text-lg">Contacte a nuestro equipo comercial para obtener cotizaciones personalizadas.</p>
                </div>
              ) : (
                planes.map((plan, idx) => {
                  const caracteristicas = Array.isArray(plan.caracteristicas) ? plan.caracteristicas : [];
                  const isPopular = planes.length === 3 ? idx === 1 : idx === planes.length - 1;

                  return (
                    <div key={plan.id} className={`relative flex flex-col bg-white rounded-2xl transition-all duration-300 ${isPopular ? 'border-2 border-blue-600 shadow-xl lg:-translate-y-2 z-20' : 'border border-slate-200 shadow-sm hover:shadow-md z-10'}`}>
                      
                      {isPopular && (
                        <div className="absolute -top-4 left-0 right-0 flex justify-center">
                          <span className="bg-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                            Más Elegido por Universidades
                          </span>
                        </div>
                      )}
                      
                      <div className="p-8 pb-6 border-b border-slate-100 text-center">
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.nombre}</h3>
                        <p className="text-sm text-slate-500 h-10">{plan.descripcion}</p>
                      </div>
                      
                      <div className="p-8">
                        <div className="text-center mb-8 flex items-baseline justify-center gap-1">
                          <span className="text-5xl font-extrabold text-slate-900">${plan.precio}</span>
                          <span className="text-slate-500 font-medium">/mes</span>
                        </div>
                        
                        <ul className="space-y-4 mb-10">
                           <li className="flex items-start gap-3">
                              <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                              <span className="font-semibold text-slate-800">{plan.maxUsuarios ? `Hasta ${plan.maxUsuarios} Cuentas Administrativas` : 'Usuarios Ilimitados'}</span>
                            </li>
                          {caracteristicas.map((car: any, i: number) => (
                            <li key={i} className="flex items-start gap-3">
                              <CheckCircle2 className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                              <span className="text-slate-600 text-sm">{car.toString()}</span>
                            </li>
                          ))}
                        </ul>
                        
                        <Button className={`w-full rounded-md h-12 text-md font-bold transition-all ${isPopular ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300'}`}>
                          Solicitar {plan.nombre}
                        </Button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer Corporativo */}
      <footer className="border-t border-slate-200 bg-white py-16">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-blue-900 flex items-center justify-center text-white">
                 <Building2 className="h-4 w-4" />
              </div>
              <span className="font-bold text-xl text-slate-900">SIAC-ES Corporativo</span>
            </div>
            <div className="flex gap-8">
              <Link href="#" className="text-sm font-medium text-slate-500 hover:text-blue-700 transition-colors">Plataforma</Link>
              <Link href="#" className="text-sm font-medium text-slate-500 hover:text-blue-700 transition-colors">Seguridad de Datos</Link>
              <Link href="#" className="text-sm font-medium text-slate-500 hover:text-blue-700 transition-colors">Casos de Éxito</Link>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              &copy; {new Date().getFullYear()} SIAC-ES. Soluciones de Calidad para la Educación Superior.
            </p>
            <div className="flex gap-6">
              <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Políticas de Privacidad</Link>
              <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Términos Legales</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
