"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const adapter_better_sqlite3_1 = require("@prisma/adapter-better-sqlite3");
const path_1 = __importDefault(require("path"));
const isProd = process.env.NODE_ENV === 'production';
const dbPath = isProd
    ? path_1.default.resolve(process.cwd(), 'data', 'dev.db')
    : path_1.default.resolve(process.cwd(), 'dev.db');
// Instantiate the adapter directly with the config object containing the URL
const adapter = new adapter_better_sqlite3_1.PrismaBetterSqlite3({
    url: dbPath
});
exports.prisma = new client_1.PrismaClient({ adapter });
exports.default = exports.prisma;
