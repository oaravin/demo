import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Callback = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      const searchParams = new URLSearchParams(location.search);
      const code = searchParams.get('code');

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
            console.log('Access token found, setting in localStorage...');
            localStorage.setItem('strava_access_token', data.access_token);
            console.log('Redirecting to homepage...');
            window.location.href = '/';
          } else {
            console.error('No access token in response.');
          }
        } catch (error) {
          console.error('Error in handleCallback:', error);
          window.location.href = '/';
        }
      }
    };

    handleCallback();
  }, [location, navigate]);

  return <div>Loading...</div>;
};

export default Callback;
