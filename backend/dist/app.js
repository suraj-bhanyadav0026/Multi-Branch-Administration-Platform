"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const sales_routes_1 = __importDefault(require("./routes/sales.routes"));
const inventory_routes_1 = __importDefault(require("./routes/inventory.routes"));
const recipe_routes_1 = __importDefault(require("./routes/recipe.routes"));
const employee_routes_1 = __importDefault(require("./routes/employee.routes"));
const customer_routes_1 = __importDefault(require("./routes/customer.routes"));
const vendor_routes_1 = __importDefault(require("./routes/vendor.routes"));
const production_routes_1 = __importDefault(require("./routes/production.routes"));
const expense_routes_1 = __importDefault(require("./routes/expense.routes"));
const waste_routes_1 = __importDefault(require("./routes/waste.routes"));
const branch_routes_1 = __importDefault(require("./routes/branch.routes"));
const notifications_routes_1 = __importDefault(require("./routes/notifications.routes"));
const ai_routes_1 = __importDefault(require("./routes/ai.routes"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// API versioning endpoint bindings
app.use('/api/v1/auth', auth_routes_1.default);
app.use('/api/v1/dashboard', dashboard_routes_1.default);
app.use('/api/v1/sales', sales_routes_1.default);
app.use('/api/v1/inventory', inventory_routes_1.default);
app.use('/api/v1/recipes', recipe_routes_1.default);
app.use('/api/v1/employees', employee_routes_1.default);
app.use('/api/v1/customers', customer_routes_1.default);
app.use('/api/v1/vendors', vendor_routes_1.default);
app.use('/api/v1/production', production_routes_1.default);
app.use('/api/v1/expenses', expense_routes_1.default);
app.use('/api/v1/waste', waste_routes_1.default);
app.use('/api/v1/branches', branch_routes_1.default);
app.use('/api/v1/notifications', notifications_routes_1.default);
app.use('/api/v1/ai', ai_routes_1.default);
// Basic health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Server Error:', err);
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error'
    });
});
exports.default = app;
