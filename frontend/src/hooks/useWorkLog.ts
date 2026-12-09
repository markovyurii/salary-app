import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { salaryApi } from '../api/salaryApi';

const INITIAL_WORK_LOG = {
  connect_with_tv: 0,
  connect_with_tv_shared: 0,
  connect_internet_solo: 0,
  connect_internet_shared: 0,
  connect_tv_solo: 0,
  connect_tv_shared: 0,
  reconnect: 0,
  connect_uo: 0,
  brought_clients: 0,
  addon_pon_solo: 0,
  addon_pon_shared: 0,
  extra_hours: 0,
  duty_hours: 0,
  parking_hours: 0,
  travel_compensation: 0,
  tips: 0,
  date: new Date().toLocaleDateString('en-CA'),
};

export function useWorkLog(
  userToken: string | null,
  selectedMonth: number,
  selectedYear: number,
  onUnauthorized: () => void,
  onSuccessSave: () => void
) {
  const navigate = useNavigate();
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [workLog, setWorkLog] = useState<any>(INITIAL_WORK_LOG);

  const fetchHistory = async () => {
    if (!userToken) return;
    try {
      const data = await salaryApi.getWorkLogHistory(userToken, selectedMonth, selectedYear);
      setHistoryList(data.history || []);
    } catch (error: any) {
      if (error.message === 'UNAUTHORIZED') onUnauthorized();
      else console.error(error);
    }
  };

  useEffect(() => {
    if (userToken) fetchHistory();
  }, [userToken, selectedMonth, selectedYear]);

  const handleCounterChange = (field: string, operation: 'inc' | 'dec', step: number = 1) => {
    setWorkLog((prev: any) => {
      const currentValue = Number(prev[field]) || 0;
      const newValue =
        operation === 'inc' ? currentValue + step : Math.max(0, currentValue - step);
      return { ...prev, [field]: newValue };
    });
  };

  const saveDataToServer = async () => {
    if (!userToken) return;
    try {
      await salaryApi.saveWorkLog(userToken, workLog);
      alert('🎉 Дані успішно збережено!');
      fetchHistory();
      onSuccessSave(); // Оновлюємо головне табло ЗП
      setWorkLog((prev: any) => ({ ...INITIAL_WORK_LOG, date: prev.date }));
      navigate('/history');
    } catch (error: any) {
      alert(`❌ Помилка: ${error.message || error}`);
    }
  };

  return {
    historyList,
    workLog,
    setWorkLog,
    handleCounterChange,
    saveDataToServer,
  };
}
