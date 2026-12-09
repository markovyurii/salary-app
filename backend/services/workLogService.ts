import { supabase } from '../src/supabase';
import getMonthDateRange from '../utils/dateUtils';

const upsertWorkLog = async (userId: string, logData: any) => {
  const { data, error } = await supabase
    .from('daily_work_log')
    .upsert(
      {
        date: logData?.date,
        connect_with_tv: Number(logData?.connect_with_tv) || 0,
        connect_with_tv_shared: Number(logData?.connect_with_tv_shared) || 0,
        connect_internet_solo: Number(logData?.connect_internet_solo) || 0,
        connect_internet_shared: Number(logData?.connect_internet_shared) || 0,
        connect_tv_solo: Number(logData?.connect_tv_solo) || 0,
        connect_tv_shared: Number(logData?.connect_tv_shared) || 0,
        addon_pon_solo: Number(logData?.addon_pon_solo) || 0,
        addon_pon_shared: Number(logData?.addon_pon_shared) || 0,
        reconnect: Number(logData?.reconnect) || 0,
        extra_hours: Number(logData?.extra_hours) || 0,
        parking_hours: Number(logData?.parking_hours) || 0,
        travel_compensation: Number(logData?.travel_compensation) || 0,
        duty: Number(logData?.duty_hours) || 0,
        brought_clients: Number(logData?.brought_clients) || 0,
        connect_uo: Number(logData?.connect_uo) || 0,
        tips: Number(logData?.tips) || 0,
        user_id: userId,
      },
      { onConflict: 'date,user_id' },
    )
    .select();
  if (error) throw error;
  return data || [];
};

const getWorkLogHistory = async (
  userId: string,
  year?: unknown,
  month?: unknown,
) => {
  const { firstDay, lastDay } = getMonthDateRange(year, month);
  const { data, error } = await supabase
    .from('daily_work_log')
    .select('*')
    .gte('date', firstDay)
    .lte('date', lastDay)
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (error) throw error;
  return data || [];
};

export { upsertWorkLog, getWorkLogHistory };
