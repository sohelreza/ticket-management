import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status, assignedToId } = body;

  const isAdminOrAgent =
    session.user.role === "ADMIN" || session.user.role === "AGENT";

  if (!isAdminOrAgent) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updateData: Record<string, string> = {};
  if (status) updateData.status = status;
  if (assignedToId !== undefined) updateData.assignedToId = assignedToId;

  const ticket = await prisma.ticket.update({
    where: { id },
    data: updateData,
    include: {
      createdBy: { select: { name: true, email: true } },
      assignedTo: { select: { name: true, email: true } },
    },
  });

  return NextResponse.json(ticket);
}
