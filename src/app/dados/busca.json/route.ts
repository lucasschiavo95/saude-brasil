import { indiceBusca } from "@/lib/dados";

export const dynamic = "force-static";

export function GET() {
  return Response.json(indiceBusca);
}
