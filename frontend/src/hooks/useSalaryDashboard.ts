import { useState, useEffect } from 'react';
import { salaryApi } from '../api/salaryApi';

export function useSalaryDashboard(
  userToken: string | null,
  onUnauthorized: () => void,
) {
  const [selectedMonth, setSelectedMonth] = useState<number>(
    new Date().getMonth() + 1,
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear(),
  );

  const [salaryInput, setSalaryInput] = useState<string>('');
  const [cardPaymentInput, setCardPaymentInput] = useState<string>('');
  const [isSavingPayment, setIsSavingPayment] = useState<boolean>(false);

  const [isDriver, setIsDriver] = useState<boolean>(false);
  const [amortizationInput, setAmortizationInput] = useState<string>('3500');
  const [bonusInput, setBonusInput] = useState<string>('0');

  const [monthlyStats, setMonthlyStats] = useState<any>({});
  const [dbCalculations, setDbCalculations] = useState({
    base_salary: 19200,
    bonus_calculated_uah: 0,
    earned_from_work: 0,
    total_salary_prognosis: 19200,
    envelope_remain_uah: 19200,
    total_tips_uah: 0,
    is_driver: false,
    car_amortization: 3500,
  });

  const [cardPaymentsList, setCardPaymentsList] = useState<any[]>([]);

  const fetchSalary = async () => {
    if (!userToken) return;
    try {
      const data = await salaryApi.getSalary(
        userToken,
        selectedMonth,
        selectedYear,
      );
      setDbCalculations(data.calculations);
      setMonthlyStats(data.stats || {});

      const paymentsData = await salaryApi.getCardPayments(
        userToken,
        selectedMonth,
        selectedYear,
      );
      setCardPaymentsList(paymentsData.payments || []);

      if (data.calculations?.base_salary)
        setSalaryInput(data.calculations.base_salary.toString());
      if (data.calculations?.car_amortization)
        setAmortizationInput(data.calculations.car_amortization.toString());
      if (data.calculations?.bonus_percent !== undefined)
        setBonusInput(data.calculations.bonus_percent.toString());
      setIsDriver(!!data.calculations?.is_driver);
    } catch (error: any) {
      if (error.message === 'UNAUTHORIZED') onUnauthorized();
      else console.error(error);
    }
  };

  useEffect(() => {
    if (userToken) fetchSalary();
  }, [userToken, selectedMonth, selectedYear]);

  const updateBaseSalaryInDb = async (customPayload?: any) => {
    if (!userToken || !salaryInput) return;
    const bodyPayload = customPayload || {
      base_salary: Number(salaryInput),
      is_driver: isDriver,
      car_amortization: Number(amortizationInput),
    };
    try {
      await salaryApi.updateProfile(userToken, bodyPayload);
      if (bodyPayload.base_salary !== undefined)
        setSalaryInput(bodyPayload.base_salary.toString());
      if (bodyPayload.car_amortization !== undefined)
        setAmortizationInput(bodyPayload.car_amortization.toString());
      if (bodyPayload.is_driver !== undefined)
        setIsDriver(bodyPayload.is_driver);

      alert('⚙️ Налаштування успішно збережено в хмарі!');
      fetchSalary();
    } catch {
      alert('❌ Помилка оновлення налаштувань');
    }
  };

  const saveCardPayment = async (customDate?: string) => {
    if (isSavingPayment) return;
    if (!userToken || !cardPaymentInput || Number(cardPaymentInput) <= 0) {
      return alert('❌ Введіть коректну суму виплати!');
    }

    setIsSavingPayment(true);
    try {
      const paymentDate = customDate || new Date().toLocaleDateString('en-CA');
      await salaryApi.addCardPayment(
        userToken,
        Number(cardPaymentInput),
        paymentDate,
      );
      alert('💳 Виплату на картку успішно зафіксовано!');
      setCardPaymentInput('');
      fetchSalary();
    } catch {
      alert('❌ Помилка збереження виплати');
    } finally {
      setIsSavingPayment(false);
    }
  };

  const removeCardPayment = async (id: number) => {
    if (!userToken) return;
    if (!window.confirm('Точно видалити цю виплату?')) return;

    try {
      await salaryApi.deleteCardPayment(userToken, id);
      fetchSalary(); // Одразу перерахує табло та оновить список!
    } catch {
      alert('❌ Помилка видалення виплати');
    }
  };

  return {
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    dbCalculations,
    monthlyStats,
    fetchSalary,
    salaryInput,
    setSalaryInput,
    updateBaseSalaryInDb,
    cardPaymentInput,
    setCardPaymentInput,
    saveCardPayment,
    isSavingPayment,
    isDriver,
    setIsDriver,
    amortizationInput,
    setAmortizationInput,
    bonusInput,
    setBonusInput,
    cardPaymentsList,
    removeCardPayment,
  };
}
