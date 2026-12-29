import { db } from "@/server/db";

// Cada foto nueva tiene un id nuevo, así que el navegador puede guardarla para siempre.
export async function GET(_: Request, { params }: RouteContext<"/imagenes/[id]">) {
  const img = await db.productImage.findUnique({ where: { id: (await params).id } });
  if (!img) return new Response("No encontrada", { status: 404 });
  return new Response(img.data, {
    headers: {
      "Content-Type": img.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
