import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../types/express';
import requireAuth from '../middleware/authMiddleware';
import { upsertWorkLog, getWorkLogHistory } from '../services/workLogService';
import calculateMonthlySalary from '../services/salaryService';
import addCardPayment, {
  getCardPayments,
  deleteCardPayment,
} from '../services/paymentService';

import { supabase } from '../src/supabase';

const router = Router();

// 1. Запис роботи за день
router.post(
  '/work-log',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.body?.date)
        return res.status(400).json({ error: 'Поле date є обовʼязковим!' });
      if (!req.user?.id)
        return res.status(401).json({ error: 'Не авторизовано' });
      const data = await upsertWorkLog(req.user.id, req.body);
      return res
        .status(200)
        .json({ message: 'Дані успішно оновлено за цю дату!', log: data });
    } catch (error: any) {
      const errorMessage =
        error?.message || String(error) || 'Невідома помилка Express логіки';
      return res
        .status(500)
        .json({ error: `Внутрішня помилка сервера: ${errorMessage}` });
    }
  },
);

// 2. Історія по днях
router.get(
  '/work-log',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const history = await getWorkLogHistory(
        req.user!.id,
        req.query.year,
        req.query.month,
      );
      return res.status(200).json({ history });
    } catch (error: any) {
      return res.status(500).json({
        error: 'Не вдалося завантажити історію',
        details: error.message,
      });
    }
  },
);

// 3. Розрахунок загальної ЗП за місяць
router.get(
  '/salary',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const result = await calculateMonthlySalary(
        req.user!.id,
        req.query.year,
        req.query.month,
        req.query.bonus,
      );
      return res.status(200).json(result);
    } catch (error: any) {
      return res.status(500).json({ error: 'Не вдалося порахувати ЗП' });
    }
  },
);

// 4. Оновлення профілю (ставка, водій, амортизація, премія)
router.post(
  '/profile/update',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { base_salary, is_driver, car_amortization, bonus_percent } =
        req.body;
      const updateData: any = { updated_at: new Date() };

      if (bonus_percent !== undefined)
        updateData.bonus_percent = Number(bonus_percent);
      if (base_salary !== undefined) {
        if (Number(base_salary) <= 0) {
          return res
            .status(400)
            .json({ error: 'Ставка має бути більшою за 0!' });
        }
        updateData.base_salary = Number(base_salary);
      }
      if (is_driver !== undefined) updateData.is_driver = Boolean(is_driver);
      if (car_amortization !== undefined)
        updateData.car_amortization = Number(car_amortization);

      const { data, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', req.user?.id)
        .select();

      if (error) throw error;
      return res
        .status(200)
        .json({ message: 'Профіль успішно оновлено!', profile: data });
    } catch (error: any) {
      return res.status(500).json({ error: 'Помилка оновлення профілю' });
    }
  },
);

// 5. Запис виплати на картку (з підтримкою вибору дати)
router.post(
  '/card-payment',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { amount, date } = req.body;
      if (!amount || Number(amount) <= 0) {
        return res
          .status(400)
          .json({ error: 'Сума виплати має бути більшою за 0!' });
      }
      const payment = await addCardPayment(req.user!.id, Number(amount), date);
      return res
        .status(200)
        .json({ message: 'Виплату на картку успішно враховано!', payment });
    } catch (error: any) {
      return res.status(500).json({ error: 'Не вдалося зберегти виплату' });
    }
  },
);

// Отримати список виплат за місяць
router.get(
  '/card-payment',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const now = new Date();
      const year = req.query.year ? Number(req.query.year) : now.getFullYear();
      const month = req.query.month
        ? Number(req.query.month)
        : now.getMonth() + 1;

      const payments = await getCardPayments(req.user!.id, year, month);
      return res.status(200).json({ payments });
    } catch (error: any) {
      return res.status(500).json({ error: 'Не вдалося завантажити виплати' });
    }
  },
);

// Видалити виплату за ID
router.delete(
  '/card-payment/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      await deleteCardPayment(req.user!.id, String(req.params.id));
      return res.status(200).json({ message: 'Виплату видалено!' });
    } catch (error: any) {
      return res.status(500).json({ error: 'Не вдалося видалити виплату' });
    }
  },
);

export default router;
