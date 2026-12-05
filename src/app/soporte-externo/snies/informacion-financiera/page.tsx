
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building, University } from "lucide-react";

const SniesInformacionFinancieraPage = () => {
  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href="/soporte-externo?view=snies" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas SNIES
          </Button>
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Plantillas SNIES: Información Financiera</CardTitle>
          <CardDescription>
            Seleccione la plantilla de información financiera que desea diligenciar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building className="h-5 w-5 text-primary" />
                  Ejecución Presupuestal Establecimientos Públicos
                </CardTitle>
                <CardDescription className="text-xs">
                  Plantillas para reportar la ejecución presupuestal de establecimientos públicos de educación superior.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col space-y-2">
                <Link href="/soporte-externo/snies/informacion-financiera/ingresos-establ-publicos" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Ingresos <ArrowRight className="ml-auto h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/soporte-externo/snies/informacion-financiera/egresos-establ-publicos" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Egresos <ArrowRight className="ml-auto h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/soporte-externo/snies/informacion-financiera/inversiones-otros" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Inversiones y Otros <ArrowRight className="ml-auto h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/soporte-externo/snies/informacion-financiera/responsable-informacion" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Responsable Información <ArrowRight className="ml-auto h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <University className="h-5 w-5 text-primary" />
                  Ejecución Presupuestal Universidades
                </CardTitle>
                 <CardDescription className="text-xs">
                  Plantillas para reportar la ejecución presupuestal de universidades.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col space-y-2">
                 <Link href="/soporte-externo/snies/informacion-financiera/ingresos-universidades" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Ingresos Universidades <ArrowRight className="ml-auto h-4 w-4" />
                  </Button>
                </Link>
                 <Link href="/soporte-externo/snies/informacion-financiera/egresos-universidades" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Egresos Universidades <ArrowRight className="ml-auto h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/soporte-externo/snies/informacion-financiera/inversiones-otros-universidades" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Inversiones y Otros (Universidades) <ArrowRight className="ml-auto h-4 w-4" />
                  </Button>
                </Link>
                 <Link href="/soporte-externo/snies/informacion-financiera/responsable-informacion-universidades" passHref>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    Responsable Información (Universidades) <ArrowRight className="ml-auto h-4 w-4" />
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

export default SniesInformacionFinancieraPage;
