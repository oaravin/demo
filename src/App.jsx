import React, { useState, useEffect } from 'react';
import './App.css'
import { getActivities } from './strava-api';
import Dashboard from './Dashboard';

function App() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      const accessToken = localStorage.getItem('strava_access_token');

      if (accessToken) {
        const activities = await getActivities();
        setActivities(activities);
      }

      setLoading(false);
    };

    fetchActivities();
  }, []);

  const handleLogin = () => {
    // Replace with your Strava client ID
    const clientId = 'YOUR_CLIENT_ID';
    const redirectUri = 'http://localhost:3000/callback';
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
      {activities.length > 0 ? (
        <div>
          <Dashboard activities={activities} />
          <h2>Your Activities</h2>
          <ul>
            {activities.map((activity) => (
              <li key={activity.id}>{activity.name} - {(activity.distance / 1000).toFixed(2)} km</li>
            ))}
          </ul>
        </div>
      ) : (
        <button onClick={handleLogin}>Connect with Strava</button>
      )}
    </>
  )
}

export default App
