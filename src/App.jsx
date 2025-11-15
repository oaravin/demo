import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './App.css'
import { getActivities } from './strava-api';
import Dashboard from './Dashboard';

function App() {
  const { t, i18n } = useTranslation();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('strava_access_token');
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
    return <div>{t('loading')}</div>;
  }

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h1>{t('running_profile')}</h1>
        <select onChange={(e) => changeLanguage(e.target.value)} defaultValue={i18n.language}>
          <option value="en">English</option>
          <option value="eo">Esperanto</option>
        </select>
      </div>
      {accessToken ? (
        <div>
          <Dashboard activities={activities} />
          {activities.length > 0 ? (
            <>
              <h2>{t('your_activities')}</h2>
              <ul>
                {activities.map((activity) => (
                  <li key={activity.id}>{activity.name} - {(activity.distance / 1000).toFixed(2)} km</li>
                ))}
              </ul>
            </>
          ) : (
            <p>{t('no_activities_found')}</p>
          )}
        </div>
      ) : (
        <button onClick={handleLogin}>{t('connect_with_strava')}</button>
      )}
    </>
  )
}

export default App
