import express from 'express';
import { errorHandler } from './middlewares/errorHandler.js';
import categoriesRoutes from './routes/categories.routes.js';
import ticketsRoutes from './routes/tickets.routes.js';

const app = express();

// גוף בקשה כ-JSON — לפני ה-routes
app.use(express.json());

// routes (שלבים 3–4) יירשמו כאן, בין express.json() ל-404 הכללי
app.use('/categories', categoriesRoutes);
app.use('/tickets', ticketsRoutes);

// כל router חדש נרשם לפני השורה הזו
// 404 כללי לניתוב שאינו קיים — במבנה השגיאה האחיד, לא HTML של Express
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
  });
});

// Middleware השגיאות — אחרון בשרשרת
app.use(errorHandler);

export default app;
