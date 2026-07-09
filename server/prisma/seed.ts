import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // No models yet. Once you've added some to schema.prisma and migrated,
  // seed a bit of demo data here so the frontend has something to show.
  console.log("No models to seed yet.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
