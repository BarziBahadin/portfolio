import { parts } from "../../weave";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(parts).map((part) => ({ part }));

export async function GET(_: Request, { params }: { params: Promise<{ part: string }> }) {
  const draw = parts[(await params).part];
  if (!draw) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(draw()), { headers: { "Content-Type": "image/png" } });
}
