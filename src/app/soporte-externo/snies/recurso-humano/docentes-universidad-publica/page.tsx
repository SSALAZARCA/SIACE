
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileSignature, Users2, BookOpen } from "lucide-react"; // Added BookOpen for capacitación

const SniesDocentesUniversidadPublicaMenuPage = () => {
  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href="/soporte-externo/snies/recurso-humano" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas Recurso Humano (SNIES)
          </Button>
        </Link>
      </div>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-xl">Plantillas SNIES: Docentes Universidad Pública</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica que desea diligenciar para el reporte SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3"> {/* Ajustado a lg:grid-cols-3 para 3 tarjetas */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users2 className="h-5 w-5 text-primary" />
                  Información General y Puntos Docentes (DOCENTE_UNIVERSIDAD_PUBLICA)
                </CardTitle>
                <CardDescription className="text-xs">
                  Plantilla de 42 campos para la información general, académica, laboral y de puntos de los docentes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/soporte-externo/snies/recurso-humano/docentes-universidad-publica/detalle-general" passHref>
                  <Button variant="outline" size="sm">
                    Acceder <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileSignature className="h-5 w-5 text-primary" />
                  Información Contractual Docentes (DOCENTE_CONTRATO)
                </CardTitle>
                <CardDescription className="text-xs">
                  Plantilla de 15 campos para el detalle contractual de los docentes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/soporte-externo/snies/recurso-humano/docente-contrato" passHref>
                  <Button variant="outline" size="sm">
                    Acceder <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Capacitación Docentes (DOCENTE_CAPACITACION)
                </CardTitle>
                <CardDescription className="text-xs">
                  Plantilla de 10 campos para el registro de la capacitación docente.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/soporte-externo/snies/recurso-humano/docentes-universidad-publica/docente-capacitacion" passHref>
                  <Button variant="outline" size="sm">
                    Acceder <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesDocentesUniversidadPublicaMenuPage;
