import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ message: "Dữ liệu đăng nhập không hợp lệ." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { username: parsed.data.username } });
    if (!user) {
      return NextResponse.json({ message: "Sai tài khoản hoặc mật khẩu." }, { status: 401 });
    }

    const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ message: "Sai tài khoản hoặc mật khẩu." }, { status: 401 });
    }

    const token = signToken({
      userId: user.id,
      username: user.username,
      fullName: user.fullName,
    });

    return NextResponse.json({
      token,
      user: { id: user.id, username: user.username, fullName: user.fullName },
    });
  } catch {
    return NextResponse.json({ message: "Lỗi hệ thống." }, { status: 500 });
  }
}
