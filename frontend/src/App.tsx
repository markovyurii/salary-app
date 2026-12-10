import { Routes, Route, Navigate, BrowserRouter } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useSalaryDashboard } from './hooks/useSalaryDashboard';
import { useWorkLog } from './hooks/useWorkLog';
import { MainLayout } from './components/MainLayout';
import { LoginScreen } from './components/LoginScreen';
import { RegisterScreen } from './components/RegisterScreen';
import { StatsTab } from './components/StatsTab';
import { AddTab } from './components/AddTab';
import { HistoryTab, formatLogDate } from './components/HistoryTab';
import { SettingsTab } from './components/SettingsTab';

function AppContent() {
  const auth = useAuth();
  const dashboard = useSalaryDashboard(auth.userToken, auth.handleLogout);
  const work = useWorkLog(
    auth.userToken,
    dashboard.selectedMonth,
    dashboard.selectedYear,
    auth.handleLogout,
    dashboard.fetchSalary,
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col items-center px-4 pb-28 antialiased selection:bg-emerald-500/20">
      <Routes>
        {!auth.userToken ? (
          <>
            <Route
              path="/login"
              element={
                <LoginScreen
                  onSubmit={(e) => {
                    auth.setIsRegistering(false);
                    auth.handleAuthAction(e);
                  }}
                  email={auth.authEmail}
                  setEmail={auth.setAuthEmail}
                  pass={auth.authPassword}
                  setPass={auth.setAuthPassword}
                />
              }
            />
            <Route
              path="/register"
              element={
                <RegisterScreen
                  onSubmit={(e) => {
                    auth.setIsRegistering(true);
                    auth.handleAuthAction(e);
                  }}
                  email={auth.authEmail}
                  setEmail={auth.setAuthEmail}
                  pass={auth.authPassword}
                  setPass={auth.setAuthPassword}
                  authName={auth.authName}
                  setAuthName={auth.setAuthName}
                />
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <Route
            path="*"
            element={
              <MainLayout
                userName={auth.userName}
                handleLogout={auth.handleLogout}
                selectedMonth={dashboard.selectedMonth}
                setSelectedMonth={dashboard.setSelectedMonth}
                selectedYear={dashboard.selectedYear}
                setSelectedYear={dashboard.setSelectedYear}
              >
                <Routes>
                  <Route
                    path="/"
                    element={
                      <StatsTab
                        calculations={dashboard.dbCalculations}
                        monthlyStats={dashboard.monthlyStats}
                      />
                    }
                  />
                  <Route
                    path="/add"
                    element={
                      <AddTab
                        log={work.workLog}
                        setLog={work.setWorkLog}
                        onCounter={work.handleCounterChange}
                        onSave={work.saveDataToServer}
                        isDriver={dashboard.isDriver}
                      />
                    }
                  />
                  <Route
                    path="/history"
                    element={
                      <HistoryTab
                        list={work.historyList}
                        onFormat={formatLogDate}
                      />
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <SettingsTab
                        salaryInput={dashboard.salaryInput}
                        setSalaryInput={dashboard.setSalaryInput}
                        updateBaseSalaryInDb={dashboard.updateBaseSalaryInDb}
                        cardPaymentInput={dashboard.cardPaymentInput}
                        setCardPaymentInput={dashboard.setCardPaymentInput}
                        saveCardPayment={dashboard.saveCardPayment}
                        isSavingPayment={dashboard.isSavingPayment}
                        isDriver={dashboard.isDriver}
                        setIsDriver={dashboard.setIsDriver}
                        amortizationInput={dashboard.amortizationInput}
                        setAmortizationInput={dashboard.setAmortizationInput}
                        bonusInput={dashboard.bonusInput}
                        setBonusInput={dashboard.setBonusInput}
                        cardPaymentsList={dashboard.cardPaymentsList}
                        removeCardPayment={dashboard.removeCardPayment}
                      />
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </MainLayout>
            }
          />
        )}
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
