import { format } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/request-auth";

const taskSchema = z.object({
  title: z.string().min(1),
  project: z.string().min(1),
  startDate: z.string(),
  dueDate: z.string(),
  progress: z.number().min(0).max(100),
  projectDescription: z.string().min(1),
  resultDescription: z.string().optional(),
  assigneeName: z.string().min(1),
  status: z.enum(["todo", "in_progress", "done"]).default("todo"),
});

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const status = request.nextUrl.searchParams.get("status");
  const whereClause = status && status !== "all" ? { status } : {};

  const tasks = await prisma.task.findMany({
    where: whereClause,
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(
    tasks.map((task) => ({
      ...task,
      startDateText: format(task.startDate, "yyyy-MM-dd"),
      dueDateText: format(task.dueDate, "yyyy-MM-dd"),
    }))
  );
}

export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = taskSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Dữ liệu task không hợp lệ." }, { status: 400 });
  }

  const data = parsed.data;
  const completed = data.status === "done";

  const task = await prisma.task.create({
    data: {
      title: data.title,
      project: data.project,
      startDate: new Date(data.startDate),
      dueDate: new Date(data.dueDate),
      progress: data.progress,
      projectDescription: data.projectDescription,
      resultDescription: data.resultDescription,
      assigneeName: data.assigneeName,
      status: data.status,
      completed,
    },
  });

  return NextResponse.json(task, { status: 201 });
}
