import { Response, NextFunction } from 'express';
import { supabase } from '../src/supabase';
import { AuthenticatedRequest } from '../types/express';
const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Дістаємо заголовок Authorization (там лежить рядок "Bearer token_abc123...")
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ error: 'Доступ заборонено! Відсутній токен авторизації.' });
    }

    // Відрізаємо слово "Bearer " і отримуємо чистий JWT токен
    const token = authHeader.split(' ')[1];

    // Просимо Supabase перевірити цей токен на валідність
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        error: 'Сесія застаріла або токен підроблено! Увійдіть знову.',
      });
    }

    // Якщо все супер, записуємо id користувача в об'єкт запиту і передаємо кермо маршрутам далі
    req.user = { id: user.id };
    next();
  } catch (err: any) {
    return res.status(401).json({ error: 'Помилка авторизації' });
  }
};
export default requireAuth;
