import { PrismaClient } from '../app/generated/prisma';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Create manager user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@restaurant.com' },
    update: {},
    create: {
      email: 'manager@restaurant.com',
      password: hashedPassword,
      name: 'Restaurant Manager',
      role: 'MANAGER',
    },
  });

  console.log(`Created manager user: ${manager.email}`);

  // Create menu items
  const menuItems = [
    {
      name: 'Classic Burger',
      description: 'Juicy beef patty with lettuce, tomato, and special sauce',
      price: 12.99,
      category: 'Burgers',
      available: true,
    },
    {
      name: 'Veggie Burger',
      description: 'Plant-based patty with fresh vegetables',
      price: 11.99,
      category: 'Burgers',
      available: true,
    },
    {
      name: 'Margherita Pizza',
      description: 'Fresh mozzarella, tomato sauce, and basil',
      price: 14.99,
      category: 'Pizza',
      available: true,
    },
    {
      name: 'Pepperoni Pizza',
      description: 'Classic pepperoni with mozzarella cheese',
      price: 16.99,
      category: 'Pizza',
      available: true,
    },
    {
      name: 'Caesar Salad',
      description: 'Romaine lettuce with Caesar dressing and croutons',
      price: 9.99,
      category: 'Salads',
      available: true,
    },
    {
      name: 'Greek Salad',
      description: 'Fresh vegetables with feta cheese and olives',
      price: 10.99,
      category: 'Salads',
      available: true,
    },
    {
      name: 'Grilled Salmon',
      description: 'Fresh Atlantic salmon with lemon butter',
      price: 22.99,
      category: 'Seafood',
      available: true,
    },
    {
      name: 'Fish & Chips',
      description: 'Beer-battered cod with crispy fries',
      price: 15.99,
      category: 'Seafood',
      available: true,
    },
    {
      name: 'Chocolate Cake',
      description: 'Rich chocolate layer cake with ganache',
      price: 7.99,
      category: 'Desserts',
      available: true,
    },
    {
      name: 'Cheesecake',
      description: 'Creamy New York style cheesecake',
      price: 8.99,
      category: 'Desserts',
      available: true,
    },
  ];

  for (const item of menuItems) {
    const menuItem = await prisma.menuItem.create({
      data: item,
    });
    console.log(`Created menu item: ${menuItem.name}`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
