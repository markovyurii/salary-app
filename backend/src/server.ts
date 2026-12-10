import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from '../routes/apiRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.send('Сервер калькулятора ЗП успішно зʼєднано з PostgreSQL!');
});

// Підключаємо всі API маршрути з одного місця
app.use('/api', apiRoutes);

// Для локального запуску на ПК
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 Сервер працює на порту ${PORT}`);
  });
}

// Обов'язковий експорт для роботи на Vercel
export default app;
