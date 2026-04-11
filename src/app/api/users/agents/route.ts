import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const agents = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "AGENT"] } },
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json(agents);
}
