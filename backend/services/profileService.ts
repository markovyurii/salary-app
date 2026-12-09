import { supabase } from '../src/supabase';

const updateUserProfile = async (userId: string, profileData: any) => {
  const { base_salary, is_driver, car_amortization, bonus_percent } =
    profileData;
  const updateData: any = {
    updated_at: new Date(),
  };
  if (bonus_percent !== undefined)
    updateData.bonus_percent = Number(bonus_percent);

  if (base_salary !== undefined) {
    updateData.base_salary = Number(base_salary);
  }
  if (is_driver !== undefined) {
    updateData.is_driver = Boolean(is_driver);
  }
  if (car_amortization !== undefined) {
    updateData.car_amortization = Number(car_amortization);
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('id', userId)
    .select();
  if (error) throw error;
  return data || [];
};

export default updateUserProfile;
