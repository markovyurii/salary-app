import { supabase } from '../src/supabase';

const addCardPayment = async (
  userId: string,
  amount: number,
  date?: string,
) => {
  const paymentDate = date || new Date().toLocaleDateString('en-CA');
  const { data, error } = await supabase
    .from('card_payments')
    .insert({
      date: paymentDate,
      amount: Number(amount),
      user_id: userId,
    })
    .select();
  if (error) throw error;
  return data || [];
};
// Отримання списку виплат за обраний місяць та рік
export const getCardPayments = async (
  userId: string,
  year: number,
  month: number,
) => {
  const firstDay = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;

  const { data, error } = await supabase
    .from('card_payments')
    .select('id, date, amount')
    .eq('user_id', userId)
    .gte('date', firstDay)
    .lte('date', lastDay)
    .order('date', { ascending: false });

  if (error) throw error;
  return data || [];
};

// Видалення виплати (з перевіркою, що вона належить саме цьому юзеру)
export const deleteCardPayment = async (userId: string, paymentId: string) => {
  const { error } = await supabase
    .from('card_payments')
    .delete()
    .eq('id', paymentId)
    .eq('user_id', userId);

  if (error) throw error;
  return true;
};



export default addCardPayment;
