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

export default addCardPayment;
