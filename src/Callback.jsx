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
          const response = await fetch('https://demo-lagos.vercel.app/api/auth-server', {

            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code }),
          });

          const data = await response.json();

          if (data.access_token) {
            localStorage.setItem('strava_access_token', data.access_token);
            navigate('/');
          }
        } catch (error) {
          console.error('Error fetching access token:', error);
          navigate('/');
        }
      }
    };

    handleCallback();
  }, [location, navigate]);

  return <div>Loading...</div>;
};

export default Callback;
