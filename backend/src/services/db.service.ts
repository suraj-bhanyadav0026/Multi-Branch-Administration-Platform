import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import path from 'path';

const isProd = process.env.NODE_ENV === 'production';
const dbPath = isProd 
  ? path.resolve(process.cwd(), 'data', 'dev.db')
  : path.resolve(process.cwd(), 'dev.db');
// Instantiate the adapter directly with the config object containing the URL
const adapter = new PrismaBetterSqlite3({ 
  url: dbPath
});

export const prisma = new PrismaClient({ adapter });
export default prisma;
