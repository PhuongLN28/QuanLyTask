import { endOfDay, startOfDay } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/request-auth";

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const [total, done, pending] = await Promise.all([
    prisma.task.count(),
    prisma.task.count({ where: { completed: true } }),
    prisma.task.count({ where: { completed: false } }),
  ]);

  const now = new Date();
  const overdue = await prisma.task.count({
    where: { completed: false, dueDate: { lt: now } },
  });

  const todayTasks = await prisma.task.findMany({
    where: {
      dueDate: {
        gte: startOfDay(now),
        lte: endOfDay(now),
      },
    },
    orderBy: { dueDate: "asc" },
  });

  return NextResponse.json({ total, done, pending, overdue, todayTasks });
}
