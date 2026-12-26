import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import type { ReactNode } from "react";

export function Indicador({
  titulo,
  valor,
  detalhe,
  fonte,
}: {
  titulo: string;
  valor: string;
  detalhe: string;
  fonte?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{titulo}</CardDescription>
        <CardTitle className="font-heading text-3xl tracking-tight">{valor}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <p className="text-muted-foreground">{detalhe}</p>
        {fonte}
      </CardContent>
    </Card>
  );
}
