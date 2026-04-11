import { classifyTicket } from "@/lib/ai";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, description } = body;

  if (!title || !description) {
    return NextResponse.json(
      { error: "Title and description are required" },
      { status: 400 },
    );
  }

  // AI classification
  const { category, priority } = await classifyTicket(title, description);

  const ticket = await prisma.ticket.create({
    data: {
      title,
      description,
      category,
      priority: priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
      createdById: session.user.id,
    },
  });

  return NextResponse.json(ticket, { status: 201 });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isAdminOrAgent =
    session.user.role === "ADMIN" || session.user.role === "AGENT";

  const tickets = await prisma.ticket.findMany({
    where: isAdminOrAgent ? {} : { createdById: session.user.id },
    include: {
      createdBy: { select: { name: true, email: true } },
      assignedTo: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(tickets);
}
