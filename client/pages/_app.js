import '../styles/globals.css';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { authAPI } from '../lib/api';
import { getToken, removeToken } from '../lib/auth';
import { initDarkMode } from '../lib/darkMode';

export default function App({ Component, pageProps }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    initDarkMode();
    
    const checkAuth = async () => {
      const token = getToken();
      
      // If no token, ensure user is null and stop loading
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      
      // Only verify token if we have one
      try {
        const response = await authAPI.verify();
        if (response.data.success) {
          setUser(response.data.user);
          // If on login page and authenticated, redirect to dashboard
          if (router.pathname === '/') {
            router.push('/dashboard');
          }
        } else {
          removeToken();
          setUser(null);
        }
      } catch (error) {
        // Token is invalid, remove it
        removeToken();
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();
  }, [router.pathname]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return <Component {...pageProps} user={user} setUser={setUser} />;
}

