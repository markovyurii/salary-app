import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';

const supabaseAuthClient = createClient(
  'https://xntsjmmmcpeegyjrjvqo.supabase.co/',
  'sb_publishable_ZlVIg3I3okwL08KB7l5QFw_AiTknWft',
);
export function useAuth() {
  const navigate = useNavigate();
  const [userToken, setUserToken] = useState<string | null>(() =>
    localStorage.getItem('salary_app_token'),
  );
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>('Користувач');
  const [authName, setAuthName] = useState<string>('');

  const handleLogout = async () => {
    await supabaseAuthClient.auth.signOut();
    setUserToken(null);
    localStorage.removeItem('salary_app_token');
    navigate('/login');
  };

  const fetchUserProfile = async () => {
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabaseAuthClient.auth.getSession();
      if (sessionError || !session) {
        handleLogout();
        return;
      }
      const currentUser = session.user;
      const { data, error } = await supabaseAuthClient
        .from('profiles')
        .select('full_name')
        .eq('id', currentUser.id)
        .single();

      if (!error && data?.full_name) {
        setUserName(data.full_name);
      } else {
        setUserName(currentUser.email?.split('@')[0] || 'Користувач');
      }
    } catch {
      setUserName('Користувач');
    }
  };

  useEffect(() => {
    const {
      data: { subscription },
    } = supabaseAuthClient.auth.onAuthStateChange((_event, session) => {
      if (session?.access_token) {
        setUserToken(session.access_token);
        localStorage.setItem('salary_app_token', session.access_token);
      } else {
        setUserToken(null);
        localStorage.removeItem('salary_app_token');
      }
    });

    if (userToken) {
      fetchUserProfile();
    }

    return () => subscription.unsubscribe();
  }, [userToken]);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) return alert('❌ Заповніть усі поля!');
    if (isRegistering && !authName) return alert('❌ Введіть ваше імʼя!');

    try {
      if (isRegistering) {
        const { data: authData, error: authError } =
          await supabaseAuthClient.auth.signUp({
            email: authEmail,
            password: authPassword,
            options: { data: { full_name: authName } },
          });
        if (authError) throw authError;
        if (authData?.user) {
          await supabaseAuthClient.from('profiles').insert({
            id: authData.user.id,
            full_name: authName,
            base_salary: 19200,
          });
          setUserName(authName);
        }
        alert('🎉 Реєстрація успішна! Увійдіть.');
        setIsRegistering(false);
        setAuthName('');
      } else {
        const { data, error } =
          await supabaseAuthClient.auth.signInWithPassword({
            email: authEmail,
            password: authPassword,
          });
        if (error) throw error;
        const token = data.session?.access_token;
        if (token) {
          setUserToken(token);
          localStorage.setItem('salary_app_token', token);
          navigate('/');
        }
      }
    } catch (err: any) {
      alert(`❌ Помилка: ${err.message}`);
    }
  };

  return {
    userToken,
    userName,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authName,
    setAuthName,
    isRegistering,
    setIsRegistering,
    handleAuthAction,
    handleLogout,
  };
}
