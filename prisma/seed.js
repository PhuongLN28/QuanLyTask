const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin", 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: { passwordHash, fullName: "Administrator" },
    create: {
      username: "admin",
      passwordHash,
      fullName: "Administrator",
      role: "admin",
    },
  });

  console.log("Seeded admin/admin successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
