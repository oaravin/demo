import React, { useState, useEffect } from 'react';
import './App.css'
import { getActivities } from './strava-api';
import Dashboard from './Dashboard';

function App() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(null);

  useEffect(() => {
    console.log('App component mounted.');
    const token = localStorage.getItem('strava_access_token');
    console.log('Access token from localStorage:', token);
    setAccessToken(token);

    const fetchActivities = async () => {
      if (token) {
        const fetchedActivities = await getActivities();
        setActivities(fetchedActivities);
      }
      setLoading(false);
    };

    fetchActivities();
  }, []);

  const handleLogin = () => {
    const clientId = "184754";
    const redirectUri = 'https://demo-lagos.vercel.app/callback';
    const responseType = 'code';
    const approvalPrompt = 'auto';
    const scope = 'read,activity:read_all';

    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=${responseType}&approval_prompt=${approvalPrompt}&scope=${scope}`;

    window.location.href = authUrl;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <h1>Running Profile</h1>
      {accessToken ? (
        <div>
          <Dashboard activities={activities} />
          {activities.length > 0 ? (
            <>
              <h2>Your Activities</h2>
              <ul>
                {activities.map((activity) => (
                  <li key={activity.id}>{activity.name} - {(activity.distance / 1000).toFixed(2)} km</li>
                ))}
              </ul>
            </>
          ) : (
            <p>No activities found. Sync your Strava to see your stats!</p>
          )}
        </div>
      ) : (
        <button onClick={handleLogin}>Connect with Strava</button>
      )}
    </>
  )
}

export default App
