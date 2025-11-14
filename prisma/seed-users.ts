import { PrismaClient } from '../app/generated/prisma';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding test users...');

  const users = [
    {
      email: 'chef@restaurant.com',
      password: 'chef123',
      name: 'Chef Mario',
      role: 'CHEF',
      mobileNumber: '+1234567891',
      rank: 'Head Chef',
    },
    {
      email: 'waiter@restaurant.com',
      password: 'waiter123',
      name: 'Waiter John',
      role: 'WAITER',
      mobileNumber: '+1234567892',
      rank: 'Senior Waiter',
    },
    {
      email: 'manager@restaurant.com',
      password: 'manager123',
      name: 'Manager Sarah',
      role: 'MANAGER',
      mobileNumber: '+1234567893',
      rank: 'Restaurant Manager',
    },
  ];

  for (const userData of users) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        password: hashedPassword,
        name: userData.name,
        role: userData.role as any,
        mobileNumber: userData.mobileNumber,
        rank: userData.rank,
      },
      create: {
        email: userData.email,
        password: hashedPassword,
        name: userData.name,
        role: userData.role as any,
        mobileNumber: userData.mobileNumber,
        rank: userData.rank,
      },
    });

    console.log(`✓ ${user.role}: ${user.email} / ${userData.password}`);
  }

  console.log('\n✅ Test users created successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('Lead Manager: lead@restaurant.com / Lead@123456');
  console.log('Manager: manager@restaurant.com / manager123');
  console.log('Chef: chef@restaurant.com / chef123');
  console.log('Waiter: waiter@restaurant.com / waiter123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
