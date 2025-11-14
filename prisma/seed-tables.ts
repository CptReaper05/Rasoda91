import { PrismaClient } from '../app/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding tables...');

  // Define table numbers (customize as needed)
  const tables = [
    { tableNumber: 'T1', capacity: 2 },
    { tableNumber: 'T2', capacity: 2 },
    { tableNumber: 'T3', capacity: 4 },
    { tableNumber: 'T4', capacity: 4 },
    { tableNumber: 'T5', capacity: 4 },
    { tableNumber: 'T6', capacity: 6 },
    { tableNumber: 'T7', capacity: 6 },
    { tableNumber: 'T8', capacity: 8 },
    { tableNumber: 'T9', capacity: 4 },
    { tableNumber: 'T10', capacity: 4 },
  ];

  for (const table of tables) {
    await prisma.table.upsert({
      where: { tableNumber: table.tableNumber },
      update: {},
      create: table,
    });
    console.log(`Created table: ${table.tableNumber} (${table.capacity} seats)`);
  }

  console.log('Tables seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
