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
        // In a real-world application, you would make a POST request to your backend to exchange the code for an access token.
        // For this demo, we'll simulate this process and store a dummy token in local storage.
        // This is NOT secure for a production application as it exposes your client secret.
        const clientId = 'YOUR_CLIENT_ID';
        const clientSecret = 'YOUR_CLIENT_SECRET';
        const grantType = 'authorization_code';

        try {
            const response = await fetch('https://www.strava.com/oauth/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    client_id: clientId,
                    client_secret: clientSecret,
                    code: code,
                    grant_type: grantType,
                }),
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
