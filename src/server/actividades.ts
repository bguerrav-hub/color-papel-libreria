import { db } from "./db";
import { ErrorPedido } from "./pedidos";

export async function inscribir(activityId: string, userId: string) {
  await db.$transaction(async (tx) => {
    // Bloquea la fila: las inscripciones a la misma actividad pasan de a una.
    await tx.$queryRaw`SELECT id FROM "Activity" WHERE id = ${activityId} FOR UPDATE`;
    const a = await tx.activity.findUnique({
      where: { id: activityId },
      include: { _count: { select: { enrollments: true } }, enrollments: { where: { userId } } },
    });
    if (!a || !a.published) throw new ErrorPedido("Esta actividad ya no está disponible.");
    if (a.enrollments.length > 0) return;
    if (a.startsAt <= new Date()) throw new ErrorPedido("Esta actividad ya empezó.");
    if (a.capacity !== null && a._count.enrollments >= a.capacity) throw new ErrorPedido("Se acabaron los cupos.");
    await tx.enrollment.create({ data: { activityId, userId } });
  });
}

export async function cancelarInscripcion(activityId: string, userId: string) {
  await db.enrollment.deleteMany({ where: { activityId, userId, activity: { startsAt: { gt: new Date() } } } });
}
