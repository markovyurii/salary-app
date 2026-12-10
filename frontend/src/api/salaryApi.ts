const API_BASE_URL = 'https://salary-app-gray-five.vercel.app/api';

const getHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});
export const salaryApi = {
  async getSalary(token: string, month: number, year: number) {
    const res = await fetch(
      `${API_BASE_URL}/salary?month=${month}&year=${year}`,
      {
        headers: getHeaders(token),
      },
    );
    if (res.status === 401) throw new Error('UNAUTHORIZED');
    if (!res.ok) throw new Error('Не вдалося завантажити зарплату');
    return res.json();
  },

  async getWorkLogHistory(token: string, month: number, year: number) {
    const res = await fetch(
      `${API_BASE_URL}/work-log/?month=${month}&year=${year}`,
      {
        headers: getHeaders(token),
      },
    );
    if (res.status === 401) throw new Error('UNAUTHORIZED');
    if (!res.ok) throw new Error('Не вдалося завантажити історію');
    return res.json();
  },

  async saveWorkLog(token: string, workLog: any) {
    const res = await fetch(`${API_BASE_URL}/work-log`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(workLog),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Невідома помилка сервера');
    return data;
  },

  async updateProfile(token: string, payload: any) {
    const res = await fetch(`${API_BASE_URL}/profile/update`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Помилка оновлення профілю');
    return res.json();
  },

  async addCardPayment(token: string, amount: number, date: string) {
    const res = await fetch(`${API_BASE_URL}/card-payment`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ amount, date }),
    });
    if (!res.ok) throw new Error('Помилка збереження виплати');
    return res.json();
  },
  async getCardPayments(token: string, month: number, year: number) {
    const res = await fetch(
      `${API_BASE_URL}/card-payment?month=${month}&year=${year}`,
      {
        headers: getHeaders(token),
      },
    );
    if (res.status === 401) throw new Error('UNAUTHORIZED');
    if (!res.ok) throw new Error('Не вдалося завантажити виплати');
    return res.json();
  },

  async deleteCardPayment(token: string, id: number) {
    const res = await fetch(`${API_BASE_URL}/card-payment/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!res.ok) throw new Error('Не вдалося видалити виплату');
    return res.json();
  },
};
