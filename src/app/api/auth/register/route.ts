import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/schemas";
import { COOKIE_NAME, cookieOptions, signToken } from "@/lib/jwt";

async function handle(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message, fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const { name, email, password, age, whatsapp } = parsed.data;

  if (await prisma.user.findUnique({ where: { email } })) {
    return NextResponse.json({ error: "Email ini sudah terdaftar. Coba masuk saja ya 😊" }, { status: 409 });
  }

  // Role SELALU "USER": role tidak pernah diambil dari input pengguna
  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10), role: "USER", age, whatsapp },
  });

  const res = NextResponse.json({ ok: true, redirectTo: "/dashboard" }, { status: 201 });
  res.cookies.set(COOKIE_NAME, await signToken({ sub: user.id, name: user.name, role: "USER" }), cookieOptions);
  return res;
}

// Pengaman: kesalahan tak terduga (mis. database/JWT_SECRET bermasalah) tetap dijawab JSON yang ramah,
// dan penyebab aslinya dicatat di log server (Vercel > Logs).
export async function POST(req: Request) {
  try {
    return await handle(req);
  } catch (e) {
    console.error("register error:", e);
    return NextResponse.json({ error: "Server sedang bermasalah. Coba lagi sebentar ya." }, { status: 500 });
  }
}