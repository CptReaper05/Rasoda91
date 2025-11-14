import { PrismaClient } from '../app/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding default settings...');

  // Check if settings already exist
  const existingSettings = await prisma.settings.findFirst();

  if (existingSettings) {
    console.log('Settings already exist, skipping...');
    return;
  }

  // Create default settings
  const settings = await prisma.settings.create({
    data: {
      taxPercentage: 5,         // 5% GST
      serviceCharge: 10,        // 10% service charge
      restaurantName: 'Rasoda 91',
      currency: 'INR',
      currencySymbol: '₹',
    },
  });

  console.log('✅ Default settings created:', settings);
}

main()
  .catch((e) => {
    console.error('Error seeding settings:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
