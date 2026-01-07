import React, { useState, useEffect } from 'react';

// Provided Credentials
const DEFAULT_CLIENT_ID = '184754';
const DEFAULT_CLIENT_SECRET = 'ad0a51b8a437acdd95a4c62e84cb6084c101159c';
const DEFAULT_ACCESS_TOKEN = '3f4e14e2778f1dc2d4601741cbd26cb53a9bccac';

function App() {
  const [accessToken, setAccessToken] = useState(localStorage.getItem('strava_access_token') || DEFAULT_ACCESS_TOKEN);
  const [clientId, setClientId] = useState(DEFAULT_CLIENT_ID);
  const [clientSecret, setClientSecret] = useState(localStorage.getItem('strava_client_secret') || DEFAULT_CLIENT_SECRET);
  const [athlete, setAthlete] = useState(null);
  const [activities, setActivities] = useState([]);
  const [view, setView] = useState('loading'); // loading, auth, dashboard
  const [authError, setAuthError] = useState(null);
  const [domainHint, setDomainHint] = useState('');

  useEffect(() => {
    setDomainHint(window.location.hostname);
    init();
  }, []);

  const init = async () => {
    // 1. Check for OAuth Callback Code
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (code) {
      // Exchange code for token
      await handleTokenExchange(code, clientId, clientSecret);
      // Clear query params
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    // 3. Try to fetch data
    await loadData();
  };

  const handleTokenExchange = async (code, cId, cSecret) => {
    try {
      const body = new URLSearchParams({
        client_id: cId,
        client_secret: cSecret,
        code: code,
        grant_type: 'authorization_code'
      });

      const response = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        body: body
      });

      const data = await response.json();
      if (data.access_token) {
        setAccessToken(data.access_token);
        localStorage.setItem('strava_access_token', data.access_token);
      } else {
        console.error('Token Exchange Failed:', data);
        alert('Failed to exchange token. Check console for details.');
      }
    } catch (err) {
      console.error('Network Error during token exchange:', err);
      alert('Network error during token exchange.');
    }
  };

  const loadData = async () => {
    // Fetch Athlete Profile
    const profileSuccess = await fetchProfile();

    if (profileSuccess) {
      // Fetch Activities
      const activitiesSuccess = await fetchActivities();

      if (activitiesSuccess) {
        setView('dashboard');
        setAuthError(null);
      } else {
        setView('auth');
        setAuthError('Permission Error: Connected, but cannot read activities. Please re-connect to grant "activity:read_all" permission.');
      }
    } else {
      setView('auth');
      setAuthError('Authentication Failed: Access token is invalid or expired. Please connect again.');
    }
  };

  const fetchProfile = async () => {
    // Use current state or local var? State updates are async, but here we use the var from scope if we had it, but we rely on the state 'accessToken' which might be stale if just updated.
    // Actually, we should probably read from localStorage for the most up-to-date token if we just set it.
    const token = localStorage.getItem('strava_access_token') || DEFAULT_ACCESS_TOKEN;
    try {
      const res = await fetch('https://www.strava.com/api/v3/athlete', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return false;
      const data = await res.json();
      setAthlete(data);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const fetchActivities = async () => {
    const token = localStorage.getItem('strava_access_token') || DEFAULT_ACCESS_TOKEN;
    try {
      const res = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=10&type=Run', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const err = await res.json();
        console.warn('Fetch Activities Failed:', err);
        return false;
      }
      const data = await res.json();
      setActivities(data);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const newSecret = e.target.elements['client-secret'].value;
    setClientSecret(newSecret);
    localStorage.setItem('strava_client_secret', newSecret);

    let redirectUri = window.location.href.split('?')[0];
    redirectUri = redirectUri.replace(/\/index\.html$/, '');
    redirectUri = redirectUri.replace(/\/$/, '');

    const scope = 'activity:read_all';
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&approval_prompt=force&scope=${scope}`;

    window.location.href = authUrl;
  };

  return (
    <div className="app-container">
      <button
        style={{ position: 'fixed', bottom: '10px', right: '10px', zIndex: 9999 }}
        onClick={() => {
          throw new Error('This is your first error!');
        }}
      >
        Break the world
      </button>
      <header>
        <div className="logo">
          <img src="https://upload.wikimedia.org/wikipedia/commons/c/cb/Strava_Logo.svg" alt="Strava Logo" style={{ height: '30px' }} />
          <span>Run Insights</span>
        </div>
        <div className="user-profile" id="user-profile">
          {athlete ? (
             <>
                <img src={athlete.profile} alt={athlete.firstname} className="user-avatar" />
                <div className="user-info">
                    <span className="user-name">{athlete.firstname} {athlete.lastname}</span>
                    <span className="user-location">{athlete.city || ''}, {athlete.state || ''}</span>
                </div>
             </>
          ) : (
             <span className="loading-text">{view === 'loading' ? 'Loading profile...' : ''}</span>
          )}
        </div>
      </header>

      <main>
        {view === 'auth' && (
            <AuthSection
                authError={authError}
                domainHint={domainHint}
                clientId={clientId}
                clientSecret={clientSecret}
                onSubmit={handleAuthSubmit}
            />
        )}

        {view === 'dashboard' && (
            <Dashboard activities={activities} />
        )}
      </main>
    </div>
  );
}

function AuthSection({ authError, domainHint, clientId, clientSecret, onSubmit }) {
    return (
        <div id="auth-section" className="auth-container">
            <div className="auth-card">
                <h2>Connect to Strava</h2>
                <p>To analyze your latest runs, we need access to your Strava activities.</p>
                {authError && (
                    <div className="alert error" dangerouslySetInnerHTML={{__html: authError}}></div>
                )}
                <div className="alert" style={{ backgroundColor: '#e1f5fe', color: '#01579b', border: '1px solid #b3e5fc' }}>
                    <small><strong>Note:</strong> If you see a "Bad Request" error, ensure your Strava API Settings "Authorization Callback Domain" matches: <code>{domainHint}</code></small>
                </div>
                <form id="auth-form" onSubmit={onSubmit}>
                    <div className="form-group" style={{ display: 'none' }}>
                            <label htmlFor="client-id">Client ID</label>
                            <input type="number" id="client-id" value={clientId} disabled />
                    </div>
                    <div className="form-group">
                        <label htmlFor="client-secret">Client Secret</label>
                        <input type="password" name="client-secret" id="client-secret" placeholder="Client Secret" defaultValue={clientSecret} />
                    </div>
                    <button type="submit" className="btn-primary">Connect with Strava</button>
                </form>
            </div>
        </div>
    );
}

function Dashboard({ activities }) {
    const runs = activities.filter(a => a.type === 'Run');

    // Metrics Calculation
    let totalDist = 0;
    let totalTime = 0;
    let totalElev = 0;
    let paces = [];

    runs.forEach(act => {
        const distKm = act.distance / 1000;
        totalDist += distKm;
        const timeMin = act.moving_time / 60;
        totalTime += timeMin;
        const paceDec = timeMin / distKm;
        paces.push(paceDec);
        totalElev += act.total_elevation_gain;
    });

    let avgPaceStr = '--:--';
    let consistencyScore = '--';
    let toughness = '--';
    let trendText = '--';

    if (paces.length > 0) {
        const avgPaceDec = paces.reduce((a, b) => a + b, 0) / paces.length;
        const apMin = Math.floor(avgPaceDec);
        const apSec = Math.round((avgPaceDec - apMin) * 60);
        avgPaceStr = `${apMin}:${apSec.toString().padStart(2, '0')}`;

        const variance = paces.reduce((acc, val) => acc + Math.pow(val - avgPaceDec, 2), 0) / paces.length;
        const stdDev = Math.sqrt(variance);
        const stdDevSec = Math.round(stdDev * 60);
        consistencyScore = `±${stdDevSec}s`;

        toughness = totalDist > 0 ? (totalElev / totalDist).toFixed(1) : 0;

        const lastPace = paces[0];
        const diff = lastPace - avgPaceDec;
        trendText = diff < 0 ? 'Faster 🚀' : 'Slower 🐢';
    }

    return (
        <div id="dashboard" className="dashboard-container">
            <div className="metrics-grid">
                <div className="metric-card">
                    <h3>Average Pace</h3>
                    <div className="value">{avgPaceStr}</div>
                    <div className="unit">min/km</div>
                </div>
                <div className="metric-card">
                    <h3>Consistency Score</h3>
                    <div className="value">{consistencyScore}</div>
                    <div className="unit">Pace Variance (lower is better)</div>
                    <p className="description">Standard deviation of your pace across runs.</p>
                </div>
                <div className="metric-card">
                    <h3>Toughness Factor</h3>
                    <div className="value">{toughness}</div>
                    <div className="unit">m gained / km</div>
                    <p className="description">Average elevation gain per kilometer.</p>
                </div>
                <div className="metric-card">
                    <h3>Recent Trend</h3>
                    <div className="value">{trendText}</div>
                    <div className="unit">vs. previous</div>
                    <p className="description">Comparison of latest run pace to average.</p>
                </div>
            </div>

            <div className="activities-section">
                <h2>Latest 10 Runs</h2>
                <table className="activities-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Name</th>
                            <th>Distance</th>
                            <th>Time</th>
                            <th>Pace</th>
                            <th>Elevation</th>
                            <th>HR (Avg)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {runs.map(act => (
                            <ActivityRow key={act.id} act={act} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function ActivityRow({ act }) {
    const date = new Date(act.start_date).toLocaleDateString();
    const distKm = act.distance / 1000;
    const timeMin = act.moving_time / 60;

    const paceDec = timeMin / distKm;
    const paceMin = Math.floor(paceDec);
    const paceSec = Math.round((paceDec - paceMin) * 60);
    const paceStr = `${paceMin}:${paceSec.toString().padStart(2, '0')}`;

    const hr = act.average_heartrate ? Math.round(act.average_heartrate) : '-';

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) return `${h}h ${m}m`;
        return `${m}m ${s}s`;
    };

    return (
        <tr>
            <td>{date}</td>
            <td>{act.name}</td>
            <td>{distKm.toFixed(2)} km</td>
            <td>{formatTime(act.moving_time)}</td>
            <td>{paceStr} /km</td>
            <td>{act.total_elevation_gain} m</td>
            <td>{hr}</td>
        </tr>
    );
}

export default App;
