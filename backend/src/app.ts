import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.routes';
import dashboardRouter from './routes/dashboard.routes';
import salesRouter from './routes/sales.routes';
import inventoryRouter from './routes/inventory.routes';
import recipeRouter from './routes/recipe.routes';
import employeeRouter from './routes/employee.routes';
import customerRouter from './routes/customer.routes';
import vendorRouter from './routes/vendor.routes';
import productionRouter from './routes/production.routes';
import expenseRouter from './routes/expense.routes';
import wasteRouter from './routes/waste.routes';
import branchRouter from './routes/branch.routes';
import notificationsRouter from './routes/notifications.routes';
import aiRouter from './routes/ai.routes';

const app = express();

app.use(cors());
app.use(express.json());

// API versioning endpoint bindings
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/dashboard', dashboardRouter);
app.use('/api/v1/sales', salesRouter);
app.use('/api/v1/inventory', inventoryRouter);
app.use('/api/v1/recipes', recipeRouter);
app.use('/api/v1/employees', employeeRouter);
app.use('/api/v1/customers', customerRouter);
app.use('/api/v1/vendors', vendorRouter);
app.use('/api/v1/production', productionRouter);
app.use('/api/v1/expenses', expenseRouter);
app.use('/api/v1/waste', wasteRouter);
app.use('/api/v1/branches', branchRouter);
app.use('/api/v1/notifications', notificationsRouter);
app.use('/api/v1/ai', aiRouter);

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

export default app;
