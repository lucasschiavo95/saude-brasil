import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function Indicador({
  titulo,
  valor,
  detalhe,
}: {
  titulo: string;
  valor: string;
  detalhe: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{titulo}</CardDescription>
        <CardTitle className="font-heading text-3xl tracking-tight">{valor}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{detalhe}</p>
      </CardContent>
    </Card>
  );
}
