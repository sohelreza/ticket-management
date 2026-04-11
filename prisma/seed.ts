import { PrismaClient } from "@prisma/client";
import "dotenv/config";
import { hash } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return hash("sha256", password);
}

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@ticketflow.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@ticketflow.com",
      password: hashPassword("admin123"),
      role: "ADMIN",
    },
  });

  const agent = await prisma.user.upsert({
    where: { email: "agent@ticketflow.com" },
    update: {},
    create: {
      name: "Support Agent",
      email: "agent@ticketflow.com",
      password: hashPassword("agent123"),
      role: "AGENT",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@ticketflow.com" },
    update: {},
    create: {
      name: "John Customer",
      email: "customer@ticketflow.com",
      password: hashPassword("customer123"),
      role: "CUSTOMER",
    },
  });

  console.log("Seeded users:", { admin, agent, customer });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
