import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/request-auth";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  project: z.string().min(1).optional(),
  startDate: z.string().optional(),
  dueDate: z.string().optional(),
  progress: z.number().min(0).max(100).optional(),
  projectDescription: z.string().min(1).optional(),
  resultDescription: z.string().optional(),
  assigneeName: z.string().min(1).optional(),
  completed: z.boolean().optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const taskId = Number(id);
  if (Number.isNaN(taskId)) {
    return NextResponse.json({ message: "Task id không hợp lệ." }, { status: 400 });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Dữ liệu cập nhật không hợp lệ." }, { status: 400 });
  }

  const data = parsed.data;
  const computedStatus = data.status ?? (data.completed === true ? "done" : data.completed === false ? "todo" : undefined);

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      title: data.title,
      project: data.project,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      progress: data.progress,
      projectDescription: data.projectDescription,
      resultDescription: data.resultDescription,
      assigneeName: data.assigneeName,
      completed: data.completed,
      status: computedStatus,
    },
  });

  return NextResponse.json(task);
}
