import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AuthDebug() {
  const [debugInfo, setDebugInfo] = useState({});

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const info = {
        hasToken: !!token,
        token: token ? token.substring(0, 30) + '...' : 'None',
        axiosDefaultHeader: axios.defaults.headers.common['Authorization'] || 'Not set'
      };

      if (token) {
        // Test login
        try {
          const response = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'demo@example.com',
            password: 'demo123'
          });
          info.loginTest = '✅ Login works';
          info.loginToken = response.data.token.substring(0, 30) + '...';
        } catch (error) {
          info.loginTest = '❌ Login failed: ' + (error.response?.data?.error || error.message);
        }

        // Test profile fetch
        try {
          const response = await axios.get('http://localhost:5000/api/auth/profile', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          info.profileTest = '✅ Profile works';
          info.profileData = response.data.email;
        } catch (error) {
          info.profileTest = '❌ Profile failed: ' + (error.response?.data?.error || error.message);
        }

        // Test cart fetch
        try {
          const response = await axios.get('http://localhost:5000/api/cart', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          info.cartTest = '✅ Cart works';
          info.cartData = `${response.data.length} items`;
        } catch (error) {
          info.cartTest = '❌ Cart failed: ' + (error.response?.data?.error || error.message);
        }
      }

      setDebugInfo(info);
    };

    checkAuth();
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg shadow-lg max-w-md text-xs font-mono z-50">
      <div className="font-bold mb-2">🔍 Auth Debug Info</div>
      {Object.entries(debugInfo).map(([key, value]) => (
        <div key={key} className="mb-1">
          <span className="text-gray-400">{key}:</span> {String(value)}
        </div>
      ))}
    </div>
  );
}
