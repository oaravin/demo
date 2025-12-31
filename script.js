// Provided Credentials (from prompt)
const DEFAULT_CLIENT_SECRET = 'ad0a51b8a437acdd95a4c62e84cb6084c101159c';
const DEFAULT_ACCESS_TOKEN = '3f4e14e2778f1dc2d4601741cbd26cb53a9bccac';

// State
let state = {
    accessToken: localStorage.getItem('strava_access_token') || DEFAULT_ACCESS_TOKEN,
    clientId: localStorage.getItem('strava_client_id') || '',
    clientSecret: localStorage.getItem('strava_client_secret') || DEFAULT_CLIENT_SECRET,
    athlete: null,
    activities: []
};

// DOM Elements
const authSection = document.getElementById('auth-section');
const dashboard = document.getElementById('dashboard');
const userProfile = document.getElementById('user-profile');
const authForm = document.getElementById('auth-form');
const authError = document.getElementById('auth-error');

// Init
async function init() {
    // 1. Check for OAuth Callback Code
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const storedClientId = localStorage.getItem('strava_client_id');
    const storedClientSecret = localStorage.getItem('strava_client_secret');

    if (code && storedClientId && storedClientSecret) {
        await handleTokenExchange(code, storedClientId, storedClientSecret);
        // Clear query params to clean URL
        window.history.replaceState({}, document.title, "/index.html");
    }

    // 2. Pre-fill form if needed
    document.getElementById('client-secret').value = state.clientSecret;
    if (state.clientId) {
        document.getElementById('client-id').value = state.clientId;
    }

    // 3. Try to fetch data
    await loadData();

    // 4. Setup Event Listeners
    authForm.addEventListener('submit', handleAuthSubmit);
}

async function handleTokenExchange(code, clientId, clientSecret) {
    try {
        const response = await fetch('https://www.strava.com/oauth/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: clientId,
                client_secret: clientSecret,
                code: code,
                grant_type: 'authorization_code'
            })
        });

        const data = await response.json();
        if (data.access_token) {
            state.accessToken = data.access_token;
            localStorage.setItem('strava_access_token', data.access_token);
            // Refresh token logic is out of scope for this simple demo, but would go here
        } else {
            console.error('Token Exchange Failed:', data);
            alert('Failed to exchange token. Check console.');
        }
    } catch (err) {
        console.error('Network Error during token exchange:', err);
    }
}

async function loadData() {
    userProfile.innerHTML = '<span class="loading-text">Loading...</span>';

    // Fetch Athlete Profile
    const profileSuccess = await fetchProfile();

    if (profileSuccess) {
        // Render Profile
        renderProfile();

        // Fetch Activities
        const activitiesSuccess = await fetchActivities();

        if (activitiesSuccess) {
            authSection.classList.add('hidden');
            dashboard.classList.remove('hidden');
            renderDashboard();
        } else {
            // Profile loaded, but Activities failed (likely scope issue)
            authSection.classList.remove('hidden');
            dashboard.classList.add('hidden');
            authError.classList.remove('hidden');
            authError.innerHTML = '<strong>Permission Error:</strong> Connected, but cannot read activities. Please re-connect with your Client ID to grant "activity:read_all" permission.';
        }
    } else {
        // Profile failed (likely invalid token)
        userProfile.innerHTML = ''; // Clear header profile
        authSection.classList.remove('hidden');
        dashboard.classList.add('hidden');
        // If we have a token but it failed, it's invalid
        if (state.accessToken) {
             authError.classList.remove('hidden');
             authError.innerHTML = '<strong>Authentication Failed:</strong> Access token is invalid or expired. Please connect again.';
        }
    }
}

async function fetchProfile() {
    try {
        const res = await fetch('https://www.strava.com/api/v3/athlete', {
            headers: { 'Authorization': `Bearer ${state.accessToken}` }
        });
        if (!res.ok) return false;
        state.athlete = await res.json();
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

async function fetchActivities() {
    try {
        const res = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=10&type=Run', {
            headers: { 'Authorization': `Bearer ${state.accessToken}` }
        });
        if (!res.ok) {
            // Check if it's a scope error (401/403 often means scope missing if token valid for other things)
            const err = await res.json();
            console.warn('Fetch Activities Failed:', err);
            return false;
        }
        state.activities = await res.json();
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

function renderProfile() {
    if (!state.athlete) return;
    const a = state.athlete;
    userProfile.innerHTML = `
        <img src="${a.profile}" alt="${a.firstname}" class="user-avatar">
        <div class="user-info">
            <span class="user-name">${a.firstname} ${a.lastname}</span>
            <span class="user-location">${a.city || ''}, ${a.state || ''}</span>
        </div>
    `;
}

function renderDashboard() {
    const acts = state.activities.filter(a => a.type === 'Run'); // Ensure they are runs
    const listBody = document.getElementById('activities-list');
    listBody.innerHTML = '';

    // Calculate Metrics
    let totalDist = 0;
    let totalTime = 0;
    let totalElev = 0;
    let paces = [];

    acts.forEach(act => {
        // Date
        const date = new Date(act.start_date).toLocaleDateString();

        // Distance (km)
        const distKm = act.distance / 1000;
        totalDist += distKm;

        // Time
        const timeMin = act.moving_time / 60;
        totalTime += timeMin;

        // Pace (min/km)
        const paceDec = timeMin / distKm;
        paces.push(paceDec);
        const paceMin = Math.floor(paceDec);
        const paceSec = Math.round((paceDec - paceMin) * 60);
        const paceStr = `${paceMin}:${paceSec.toString().padStart(2, '0')}`;

        // Elevation
        totalElev += act.total_elevation_gain;

        // HR
        const hr = act.average_heartrate ? Math.round(act.average_heartrate) : '-';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${date}</td>
            <td>${act.name}</td>
            <td>${distKm.toFixed(2)} km</td>
            <td>${formatTime(act.moving_time)}</td>
            <td>${paceStr} /km</td>
            <td>${act.total_elevation_gain} m</td>
            <td>${hr}</td>
        `;
        listBody.appendChild(tr);
    });

    // Metric Calculations
    if (paces.length > 0) {
        // Avg Pace
        const avgPaceDec = paces.reduce((a, b) => a + b, 0) / paces.length;
        const apMin = Math.floor(avgPaceDec);
        const apSec = Math.round((avgPaceDec - apMin) * 60);
        document.getElementById('avg-pace').innerText = `${apMin}:${apSec.toString().padStart(2, '0')}`;

        // Consistency (Std Dev of Pace)
        const variance = paces.reduce((acc, val) => acc + Math.pow(val - avgPaceDec, 2), 0) / paces.length;
        const stdDev = Math.sqrt(variance);
        // Score: low variance is good. Maybe just show stdDev in seconds?
        // Let's show "Variance (sec/km)"
        const stdDevSec = Math.round(stdDev * 60);
        document.getElementById('consistency-score').innerText = `±${stdDevSec}s`;

        // Toughness
        const toughness = totalDist > 0 ? (totalElev / totalDist).toFixed(1) : 0;
        document.getElementById('toughness-factor').innerText = toughness;

        // Trend (Last run vs Avg)
        const lastPace = paces[0]; // API returns newest first
        const diff = lastPace - avgPaceDec; // negative means faster (good)
        const trendText = diff < 0 ? 'Faster 🚀' : 'Slower 🐢';
        document.getElementById('recent-trend').innerText = trendText;
    }
}

function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
}

function handleAuthSubmit(e) {
    e.preventDefault();
    const clientId = document.getElementById('client-id').value;
    const clientSecret = document.getElementById('client-secret').value;

    if (!clientId) {
        alert('Client ID is required');
        return;
    }

    // Save for callback
    localStorage.setItem('strava_client_id', clientId);
    localStorage.setItem('strava_client_secret', clientSecret);

    // Redirect
    const redirectUri = window.location.href.split('?')[0]; // Current URL without params
    const scope = 'activity:read_all';
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&approval_prompt=force&scope=${scope}`;

    window.location.href = authUrl;
}

// Start
init();
