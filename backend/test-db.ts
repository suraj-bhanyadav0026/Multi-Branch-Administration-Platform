import { prisma } from './src/services/db.service';
prisma.branch.count().then(c => console.log('Branches:', c)).catch(e => console.error(e)).finally(() => prisma.$disconnect());
