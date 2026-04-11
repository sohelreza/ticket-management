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

  try {
    const body = await req.json();
    const { title, description } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required" },
        { status: 400 },
      );
    }

    if (title.length > 200) {
      return NextResponse.json(
        { error: "Title must be under 200 characters" },
        { status: 400 },
      );
    }

    // AI classification
    const { category, priority } = await classifyTicket(title, description);

    const validPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
    const safePriority = validPriorities.includes(priority)
      ? priority
      : "MEDIUM";

    const ticket = await prisma.ticket.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        category,
        priority: safePriority as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
        createdById: session.user.id,
      },
    });

    return NextResponse.json(ticket, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create ticket" },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const view = searchParams.get("view");

  let where = {};

  if (session.user.role === "CUSTOMER") {
    where = { createdById: session.user.id };
  } else if (view === "assigned") {
    where = { assignedToId: session.user.id };
  }
  // if no view param and admin/agent, show all

  const tickets = await prisma.ticket.findMany({
    where,
    include: {
      createdBy: { select: { name: true, email: true } },
      assignedTo: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(tickets);
}
