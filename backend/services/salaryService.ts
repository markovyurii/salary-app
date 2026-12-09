import { supabase } from '../src/supabase';
import getMonthDateRange from '../utils/dateUtils';
import RATES from '../constants/rates';

const calculateMonthlySalary = async (
  userId: string,
  year?: unknown,
  month?: unknown,
  bonusOverride?: unknown,
) => {
  const { firstDay, lastDay } = getMonthDateRange(year, month);
  const [profileRes, logsRes, paymentsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('base_salary, is_driver, car_amortization, bonus_percent')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('daily_work_log')
      .select('*')
      .gte('date', firstDay)
      .lte('date', lastDay)
      .eq('user_id', userId),
    supabase
      .from('card_payments')
      .select('amount')
      .gte('date', firstDay)
      .lte('date', lastDay)
      .eq('user_id', userId),
  ]);
  if (logsRes.error) throw logsRes.error;
  if (profileRes.error) throw profileRes.error;
  if (paymentsRes.error) throw paymentsRes.error;
  const profile = profileRes.data;
  const logs = logsRes.data || [];
  const cardPayments = paymentsRes.data || [];
  const userBaseSalary = profile ? Number(profile.base_salary) : 19200;
  const isDriver = profile ? Boolean(profile.is_driver) : false;
  const carAmortization = profile ? Number(profile.car_amortization) : 3500;
  const currentBonusPercent = profile ? Number(profile.bonus_percent) : 0;
  const appliedBonusPercent =
    bonusOverride !== undefined && bonusOverride !== ''
      ? Number(bonusOverride)
      : profile
        ? Number(profile.bonus_percent)
        : 0;

  let totalCardPaidUah = 0;
  if (cardPayments) {
    cardPayments.forEach((pay) => {
      totalCardPaidUah += Number(pay.amount) || 0;
    });
  }

  let connect_with_tv = 0;
  let connect_with_tv_shared = 0;
  let connect_internet_solo = 0;
  let connect_internet_shared = 0;
  let connect_tv_solo = 0;
  let connect_tv_shared = 0;
  let reconnect = 0;
  let connect_uo = 0;
  let brought_clients = 0;
  let addon_pon_solo = 0;
  let addon_pon_shared = 0;
  let extra_hours = 0;
  let duty_hours = 0;
  let parking_hours = 0;
  let travel_trips = 0;
  let totalTips = 0;

  if (logs) {
    logs.forEach((log) => {
      connect_with_tv += Number(log.connect_with_tv) || 0;
      connect_with_tv_shared += Number(log.connect_with_tv_shared) || 0;
      connect_internet_solo += Number(log.connect_internet_solo) || 0;
      connect_internet_shared += Number(log.connect_internet_shared) || 0;
      connect_tv_solo += Number(log.connect_tv_solo) || 0;
      connect_tv_shared += Number(log.connect_tv_shared) || 0;
      reconnect += Number(log.reconnect) || 0;
      connect_uo += Number(log.connect_uo) || 0;
      brought_clients += Number(log.brought_clients) || 0;
      addon_pon_solo += Number(log.addon_pon_solo) || 0;
      addon_pon_shared += Number(log.addon_pon_shared) || 0;
      extra_hours += Number(log.extra_hours) || 0;
      duty_hours += Number(log.duty) || 0;
      parking_hours += Number(log.parking_hours) || 0;
      travel_trips += Number(log.travel_compensation) || 0;
      totalTips += Number(log.tips) || 0;
    });
  }

  const earnedFromWork =
    connect_with_tv * RATES.CONNECT_WITH_TV +
    connect_with_tv_shared * RATES.CONNECT_WITH_TV_SHARED +
    connect_internet_solo * RATES.CONNECT_INTERNET_SOLO +
    connect_internet_shared * RATES.CONNECT_INTERNET_SHARED +
    connect_tv_solo * RATES.CONNECT_TV_SOLO +
    connect_tv_shared * RATES.CONNECT_TV_SHARED +
    reconnect * RATES.RECONNECT +
    connect_uo * RATES.CONNECT_UO_RATE +
    brought_clients * RATES.BROUGHT_CLIENT_RATE +
    addon_pon_solo * RATES.ADDON_PON_SOLO +
    addon_pon_shared * RATES.ADDON_PON_SHARED +
    extra_hours * RATES.EXTRA_HOUR_RATE +
    duty_hours * RATES.DUTY_HOUR_RATE +
    (isDriver
      ? parking_hours * RATES.PARKING_HOUR_RATE
      : travel_trips * RATES.TRAVEL_TRIP_RATE);

  const bonusMoney = (userBaseSalary * appliedBonusPercent) / 100;
  const totalSalary =
    userBaseSalary +
    bonusMoney +
    earnedFromWork +
    (isDriver ? carAmortization : 0);
  const envelopeRemain = Math.max(0, totalSalary - totalCardPaidUah);
  return {
    calculations: {
      base_salary: userBaseSalary,
      is_driver: isDriver,
      car_amortization: carAmortization,
      bonus_percent_applied: `${appliedBonusPercent}%`,
      bonus_percent: appliedBonusPercent,
      bonus_calculated_uah: bonusMoney,
      earned_from_work: earnedFromWork,
      total_salary_prognosis: totalSalary,
      envelope_remain_uah: envelopeRemain,
      total_tips_uah: totalTips,
      total_card_paid_uah: totalCardPaidUah,
    },
    stats: {
      connect_with_tv,
      connect_with_tv_shared,
      connect_internet_solo,
      connect_internet_shared,
      connect_tv_solo,
      connect_tv_shared,
      reconnect,
      connect_uo,
      brought_clients,
      addon_pon_solo,
      addon_pon_shared,
      extra_hours,
      duty_hours,
      parking_hours,
      travel_trips,
    },
  };
};

export default calculateMonthlySalary;
