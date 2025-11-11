import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Callback = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      const searchParams = new URLSearchParams(location.search);
      const code = searchParams.get('code');
      console.log('Authorization code:', code);

      if (code) {
        try {
          const response = await fetch('/api/auth-server/exchange_token', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code }),
          });

          const data = await response.json();
          console.log('Token exchange response:', data);

          if (data.access_token) {
            localStorage.setItem('strava_access_token', data.access_token);
            window.location.href = '/';
          }
        } catch (error) {
          console.error('Error fetching access token:', error);
          window.location.href = '/';
        }
      }
    };

    handleCallback();
  }, [location, navigate]);

  return <div>Loading...</div>;
};

export default Callback;
