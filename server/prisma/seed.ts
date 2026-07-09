import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: { email: "demo@example.com", name: "Demo User" },
  });

  await prisma.item.createMany({
    data: [
      { title: "Set up project scaffolding", status: "DONE", ownerId: user.id },
      { title: "Agree on core features with interviewers", status: "IN_PROGRESS", ownerId: user.id },
      { title: "Ship something you'd be proud to hand to a customer", status: "TODO", ownerId: user.id },
    ],
  });

  console.log("Seeded database.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
