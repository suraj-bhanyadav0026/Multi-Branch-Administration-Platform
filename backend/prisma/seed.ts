import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'dev.db');
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting database seeding...');

  // 1. Clean existing data
  await prisma.activityLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.expiryLog.deleteMany({});
  await prisma.wasteLog.deleteMany({});
  await prisma.productionPlanItem.deleteMany({});
  await prisma.productionPlan.deleteMany({});
  await prisma.salaryPayment.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.customerPayment.deleteMany({});
  await prisma.customerCredit.deleteMany({});
  await prisma.customer.deleteMany({});
  await prisma.vendorPayment.deleteMany({});
  await prisma.expense.deleteMany({});
  await prisma.salesOrderItem.deleteMany({});
  await prisma.salesOrder.deleteMany({});
  await prisma.recipeIngredient.deleteMany({});
  await prisma.recipe.deleteMany({});
  await prisma.inventoryTransaction.deleteMany({});
  await prisma.inventory.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.branch.deleteMany({});

  console.log('Database cleaned.');

  // 2. Create Branches
  const branchMain = await prisma.branch.create({
    data: {
      name: 'Main Sweet Shop & Restaurant',
      address: 'Main Market, Road No. 4, Patna, Bihar',
      phone: '+91 9876543210',
    },
  });

  const branchBranch = await prisma.branch.create({
    data: {
      name: 'GogaTrack Bakery & Sweets (Branch B)',
      address: 'Station Road, Patna, Bihar',
      phone: '+91 9876543211',
    },
  });

  console.log('Branches created.');

  // 3. Create Users with Role-based access
  const passwordHash = await bcrypt.hash('password123', 10);
  
  await prisma.user.create({
    data: {
      username: 'owner',
      email: 'owner@gogatrack.com',
      passwordHash,
      role: 'OWNER',
      branchId: branchMain.id,
    },
  });

  await prisma.user.create({
    data: {
      username: 'manager',
      email: 'manager@gogatrack.com',
      passwordHash,
      role: 'MANAGER',
      branchId: branchMain.id,
    },
  });

  await prisma.user.create({
    data: {
      username: 'cashier',
      email: 'cashier@gogatrack.com',
      passwordHash,
      role: 'CASHIER',
      branchId: branchMain.id,
    },
  });

  await prisma.user.create({
    data: {
      username: 'worker',
      email: 'worker@gogatrack.com',
      passwordHash,
      role: 'WORKER',
      branchId: branchMain.id,
    },
  });

  console.log('Users created.');

  // 4. Create Categories
  const catSweets = await prisma.category.create({ data: { name: 'Sweets' } });
  const catFastFood = await prisma.category.create({ data: { name: 'Fast Food' } });
  const catBeverages = await prisma.category.create({ data: { name: 'Beverages' } });
  const catRaw = await prisma.category.create({ data: { name: 'Ingredients' } });

  console.log('Categories created.');

  // 5. Create Products for Main Branch
  const rasgulla = await prisma.product.create({
    data: {
      name: 'Rasgulla',
      categoryId: catSweets.id,
      branchId: branchMain.id,
      sellingPrice: 30.0,
    },
  });

  const jalebi = await prisma.product.create({
    data: {
      name: 'Jalebi',
      categoryId: catSweets.id,
      branchId: branchMain.id,
      sellingPrice: 160.0, // Per Kg
    },
  });

  const samosa = await prisma.product.create({
    data: {
      name: 'Samosa',
      categoryId: catFastFood.id,
      branchId: branchMain.id,
      sellingPrice: 15.0,
    },
  });

  const choleBhature = await prisma.product.create({
    data: {
      name: 'Chole Bhature',
      categoryId: catFastFood.id,
      branchId: branchMain.id,
      sellingPrice: 80.0,
    },
  });

  const tea = await prisma.product.create({
    data: {
      name: 'Tea',
      categoryId: catBeverages.id,
      branchId: branchMain.id,
      sellingPrice: 10.0,
    },
  });

  console.log('Products created.');

  // 6. Create Raw Inventory Items
  const invMilk = await prisma.inventory.create({
    data: {
      name: 'Milk',
      branchId: branchMain.id,
      categoryId: catRaw.id,
      unit: 'Liters',
      currentStock: 120.0,
      minStockLevel: 20.0,
      unitCost: 60.0,
      expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Expirable in 2 days
    },
  });

  const invSugar = await prisma.inventory.create({
    data: {
      name: 'Sugar',
      branchId: branchMain.id,
      categoryId: catRaw.id,
      unit: 'Kg',
      currentStock: 150.0,
      minStockLevel: 30.0,
      unitCost: 45.0,
    },
  });

  const invFlour = await prisma.inventory.create({
    data: {
      name: 'Flour (Maida)',
      branchId: branchMain.id,
      categoryId: catRaw.id,
      unit: 'Kg',
      currentStock: 200.0,
      minStockLevel: 40.0,
      unitCost: 35.0,
    },
  });

  const invOil = await prisma.inventory.create({
    data: {
      name: 'Cooking Oil',
      branchId: branchMain.id,
      categoryId: catRaw.id,
      unit: 'Liters',
      currentStock: 80.0,
      minStockLevel: 15.0,
      unitCost: 140.0,
    },
  });

  const invPaneer = await prisma.inventory.create({
    data: {
      name: 'Paneer',
      branchId: branchMain.id,
      categoryId: catRaw.id,
      unit: 'Kg',
      currentStock: 5.0, // Trigger low stock alert!
      minStockLevel: 10.0,
      unitCost: 360.0,
      expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });

  const invPotatoes = await prisma.inventory.create({
    data: {
      name: 'Potatoes & Vegetables',
      branchId: branchMain.id,
      categoryId: catRaw.id,
      unit: 'Kg',
      currentStock: 90.0,
      minStockLevel: 20.0,
      unitCost: 25.0,
    },
  });

  const invGas = await prisma.inventory.create({
    data: {
      name: 'Gas Cylinder',
      branchId: branchMain.id,
      categoryId: catRaw.id,
      unit: 'Pcs',
      currentStock: 4.0,
      minStockLevel: 2.0,
      unitCost: 1050.0,
    },
  });

  console.log('Inventory created.');

  // 7. Create Recipes (with raw ingredient composition)
  // Rasgulla Recipe: 1 piece needs 0.1L Milk, 0.02Kg Sugar, 0.001 Gas Cylinder
  const recRasgulla = await prisma.recipe.create({
    data: {
      productId: rasgulla.id,
      laborCost: 2.0,
      utilityCost: 1.5,
      packagingCost: 0.5,
      instructions: 'Curdle milk to get chhena, knead into balls, boil in sugar syrup.',
    },
  });
  await prisma.recipeIngredient.createMany({
    data: [
      { recipeId: recRasgulla.id, inventoryId: invMilk.id, quantity: 0.1 },
      { recipeId: recRasgulla.id, inventoryId: invSugar.id, quantity: 0.02 },
      { recipeId: recRasgulla.id, inventoryId: invGas.id, quantity: 0.001 },
    ],
  });

  // Jalebi Recipe: 1 Kg needs 0.4Kg Flour, 0.3L Oil, 0.5Kg Sugar, 0.005 Gas
  const recJalebi = await prisma.recipe.create({
    data: {
      productId: jalebi.id,
      laborCost: 15.0,
      utilityCost: 10.0,
      packagingCost: 4.0,
      instructions: 'Ferment batter made of maida, squeeze into hot oil in circular shapes, soak in sugar syrup.',
    },
  });
  await prisma.recipeIngredient.createMany({
    data: [
      { recipeId: recJalebi.id, inventoryId: invFlour.id, quantity: 0.4 },
      { recipeId: recJalebi.id, inventoryId: invOil.id, quantity: 0.3 },
      { recipeId: recJalebi.id, inventoryId: invSugar.id, quantity: 0.5 },
      { recipeId: recJalebi.id, inventoryId: invGas.id, quantity: 0.005 },
    ],
  });

  // Samosa Recipe: 1 piece needs 0.05Kg Flour, 0.02L Oil, 0.06Kg Potatoes
  const recSamosa = await prisma.recipe.create({
    data: {
      productId: samosa.id,
      laborCost: 1.5,
      utilityCost: 0.5,
      packagingCost: 0.2,
      instructions: 'Prepare potato stuffing with spices. Wrap in flour dough pastry and deep fry.',
    },
  });
  await prisma.recipeIngredient.createMany({
    data: [
      { recipeId: recSamosa.id, inventoryId: invFlour.id, quantity: 0.05 },
      { recipeId: recSamosa.id, inventoryId: invOil.id, quantity: 0.02 },
      { recipeId: recSamosa.id, inventoryId: invPotatoes.id, quantity: 0.06 },
      { recipeId: recSamosa.id, inventoryId: invGas.id, quantity: 0.001 },
    ],
  });

  console.log('Recipes and recipe ingredients created.');

  // 8. Vendors & Transactions
  const vendorMilk = await prisma.vendor.create({
    data: {
      name: 'Patna Dairy Cooperative',
      phone: '+91 9999888877',
      branchId: branchMain.id,
      productsSupply: 'Fresh Cow Milk, Cream, Curd',
      outstandingBalance: 12000.0,
    },
  });

  const vendorGrocery = await prisma.vendor.create({
    data: {
      name: 'Karan Kirana Store',
      phone: '+91 8888777766',
      branchId: branchMain.id,
      productsSupply: 'Sugar, Flour, Oil, Spices',
      outstandingBalance: 4500.0,
    },
  });

  // Log Vendor Payments
  await prisma.vendorPayment.create({
    data: {
      vendorId: vendorMilk.id,
      amount: 8000.0,
      paymentMethod: 'UPI',
      notes: 'Paid for May milk supply invoice.',
    },
  });

  // Log Inventory Restocking (STOCK_IN transactions)
  await prisma.inventoryTransaction.create({
    data: {
      inventoryId: invMilk.id,
      type: 'STOCK_IN',
      quantity: 100.0,
      unitCost: 60.0,
      totalCost: 6000.0,
      vendorId: vendorMilk.id,
      notes: 'Weekly fresh milk supply',
    },
  });

  await prisma.inventoryTransaction.create({
    data: {
      inventoryId: invSugar.id,
      type: 'STOCK_IN',
      quantity: 50.0,
      unitCost: 45.0,
      totalCost: 2250.0,
      vendorId: vendorGrocery.id,
      notes: 'Restock sugar',
    },
  });

  console.log('Vendors and inventory stock-in transactions created.');

  // 9. Customers & Credit
  const customerRahul = await prisma.customer.create({
    data: {
      name: 'Rahul Kumar',
      phone: '+91 9000011111',
      branchId: branchMain.id,
    },
  });

  const customerVikram = await prisma.customer.create({
    data: {
      name: 'Vikram Singh (Catering)',
      phone: '+91 9555544444',
      branchId: branchMain.id,
    },
  });

  console.log('Customers created.');

  // 10. Historical Sales Orders (30 days of data for analytics charts)
  const now = new Date();
  console.log('Generating historical sales data...');
  for (let i = 29; i >= 0; i--) {
    const saleDate = new Date(now);
    saleDate.setDate(now.getDate() - i);
    // Randomize sales amount
    const isWeekend = saleDate.getDay() === 0 || saleDate.getDay() === 6;
    const baseAmount = isWeekend ? 18000 : 9500;
    const randomVariation = Math.random() * 4000 - 2000;
    const totalAmount = Math.max(2000, baseAmount + randomVariation);

    const order = await prisma.salesOrder.create({
      data: {
        branchId: branchMain.id,
        cashierId: 'cashier-id-mock',
        customerName: i === 5 ? 'Rahul Kumar' : null,
        customerPhone: i === 5 ? '+91 9000011111' : null,
        totalAmount,
        discount: totalAmount * 0.05,
        netAmount: totalAmount * 0.95,
        paymentMethod: i === 5 ? 'CREDIT' : (Math.random() > 0.3 ? 'CASH' : 'UPI'),
        createdAt: saleDate,
      },
    });

    // Create Sales Order Items
    await prisma.salesOrderItem.createMany({
      data: [
        {
          orderId: order.id,
          productId: rasgulla.id,
          quantity: Math.floor(totalAmount / 3 / 30),
          unitPrice: 30.0,
          totalPrice: Math.floor(totalAmount / 3),
        },
        {
          orderId: order.id,
          productId: samosa.id,
          quantity: Math.floor(totalAmount / 3 / 15),
          unitPrice: 15.0,
          totalPrice: Math.floor(totalAmount / 3),
        },
        {
          orderId: order.id,
          productId: tea.id,
          quantity: Math.floor(totalAmount / 3 / 10),
          unitPrice: 10.0,
          totalPrice: Math.floor(totalAmount / 3),
        },
      ],
    });

    // Create customer credit if payment method was credit
    if (i === 5) {
      const credit = await prisma.customerCredit.create({
        data: {
          customerId: customerRahul.id,
          salesOrderId: order.id,
          branchId: branchMain.id,
          amountDue: order.netAmount,
          dueDate: new Date(saleDate.getTime() + 15 * 24 * 60 * 60 * 1000),
          status: 'UNPAID',
          createdAt: saleDate,
        },
      });

      // Part payment
      await prisma.customerPayment.create({
        data: {
          creditId: credit.id,
          amountPaid: 1000.0,
          date: new Date(saleDate.getTime() + 2 * 24 * 60 * 60 * 1000),
          paymentMethod: 'UPI',
        },
      });

      await prisma.customerCredit.update({
        where: { id: credit.id },
        data: {
          amountDue: order.netAmount - 1000.0,
          status: 'PARTIALLY_PAID',
        },
      });
    }
  }

  // 11. Expenses Logged (Utilities, Raw Materials, Salaries)
  console.log('Generating expenses...');
  const expensesData = [
    { category: 'UTILITIES', amount: 6200.0, notes: 'Electricity Bill May 2026', offsetDays: 15 },
    { category: 'RAW_MATERIALS', amount: 15000.0, notes: 'Milk and groceries restock invoice', offsetDays: 20, vendorId: vendorMilk.id },
    { category: 'RAW_MATERIALS', amount: 4500.0, notes: 'Bulk sugar purchase', offsetDays: 10, vendorId: vendorGrocery.id },
    { category: 'UTILITIES', amount: 4200.0, notes: 'Commercial gas cylinders refill', offsetDays: 5 },
    { category: 'MAINTENANCE', amount: 2500.0, notes: 'Sweets refrigerator servicing', offsetDays: 2 },
    { category: 'OTHER', amount: 1200.0, notes: 'Packaging box delivery and transport', offsetDays: 1 },
  ];

  for (const exp of expensesData) {
    const expDate = new Date();
    expDate.setDate(now.getDate() - exp.offsetDays);
    await prisma.expense.create({
      data: {
        branchId: branchMain.id,
        category: exp.category,
        amount: exp.amount,
        date: expDate,
        vendorId: exp.vendorId || null,
        notes: exp.notes,
        createdAt: expDate,
      },
    });
  }

  // 12. Employees, Attendance & Payroll
  console.log('Generating employee and payroll records...');
  const empCook = await prisma.employee.create({
    data: {
      name: 'Ramesh Halwai',
      role: 'CHEF',
      phone: '+91 9444433322',
      salary: 18000.0,
      joiningDate: new Date('2025-01-10'),
      branchId: branchMain.id,
    },
  });

  const empServer = await prisma.employee.create({
    data: {
      name: 'Shyam Yadav',
      role: 'WAITER',
      phone: '+91 9333322211',
      salary: 10000.0,
      joiningDate: new Date('2025-03-15'),
      branchId: branchMain.id,
    },
  });

  // Log attendance for last 7 days
  for (let i = 6; i >= 0; i--) {
    const attDate = new Date();
    attDate.setDate(now.getDate() - i);
    await prisma.attendance.createMany({
      data: [
        {
          employeeId: empCook.id,
          date: attDate,
          status: 'PRESENT',
          checkIn: '08:00',
          checkOut: '18:00',
        },
        {
          employeeId: empServer.id,
          date: attDate,
          status: i === 3 ? 'LEAVE' : 'PRESENT', // 1 day leave
          checkIn: i === 3 ? null : '09:00',
          checkOut: i === 3 ? null : '19:00',
        },
      ],
    });
  }

  // Log Salary Payments
  await prisma.salaryPayment.create({
    data: {
      employeeId: empCook.id,
      amount: 18000.0,
      bonus: 1000.0,
      advancePaid: 0,
      date: new Date(now.getFullYear(), now.getMonth() - 1, 30), // Last month end
      paymentMonth: `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`,
    },
  });

  // 13. Production Plans
  const planTomorrow = await prisma.productionPlan.create({
    data: {
      branchId: branchMain.id,
      planDate: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
      status: 'PENDING',
    },
  });

  await prisma.productionPlanItem.createMany({
    data: [
      {
        productionPlanId: planTomorrow.id,
        productId: rasgulla.id,
        quantityTarget: 500,
        quantityActual: 0,
      },
      {
        productionPlanId: planTomorrow.id,
        productId: samosa.id,
        quantityTarget: 300,
        quantityActual: 0,
      },
      {
        productionPlanId: planTomorrow.id,
        productId: jalebi.id,
        quantityTarget: 50, // 50 Kg
        quantityActual: 0,
      },
    ],
  });

  // 14. Waste Logs
  await prisma.wasteLog.create({
    data: {
      branchId: branchMain.id,
      itemName: 'Milk',
      quantity: 5.0,
      unit: 'Liters',
      cost: 300.0,
      reason: 'SPOILED',
      date: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    },
  });

  await prisma.wasteLog.create({
    data: {
      branchId: branchMain.id,
      itemName: 'Samosa',
      quantity: 15.0,
      unit: 'Pcs',
      cost: 225.0,
      reason: 'BURNT',
      date: new Date(),
    },
  });

  // 15. Expiry Logs
  await prisma.expiryLog.create({
    data: {
      inventoryId: invMilk.id,
      quantity: 10.0,
      expiryDate: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      status: 'EXPIRED',
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    },
  });

  // 16. Notifications
  await prisma.notification.createMany({
    data: [
      {
        branchId: branchMain.id,
        title: 'Low Stock Alert',
        message: 'Paneer stock level is 5.0 Kg, which is below the minimum limit of 10.0 Kg.',
        type: 'LOW_STOCK',
      },
      {
        branchId: branchMain.id,
        title: 'Milk Expiry Approaching',
        message: 'Milk stock (120 Liters) will expire tomorrow.',
        type: 'EXPIRY',
      },
      {
        branchId: branchMain.id,
        title: 'Vendor Payment Due',
        message: 'Patna Dairy Cooperative has an outstanding balance of ₹12,000.00.',
        type: 'VENDOR_DUE',
      },
    ],
  });

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
