import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/app/AppContext';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
  throw new Error('VITE_API_URL is not defined in .env');
}

export const useLogout = () => {
  const navigate = useNavigate();
  const { dispatch } = useAppContext();

  const handleLogout = async () => {
    try {
        const response = await fetch(`${API_URL}/auth/logout/`, {
        method: 'POST',
        credentials: 'include',
            headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('Backend logout failed, proceeding with local cleanup');
      }

        try {
        sessionStorage.removeItem('appState');
      } catch (err) {
        console.warn('Failed to clear sessionStorage:', err);
      }

        toast.success('You have been logged out');
        dispatch({ type: 'LOGOUT' });
        navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed. Redirecting anyway.');
        sessionStorage.removeItem('appState');
        dispatch({ type: 'LOGOUT' });
      navigate('/login', { replace: true });
    }
  };

  return { handleLogout };
};