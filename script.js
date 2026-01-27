// Provided Credentials
const DEFAULT_CLIENT_ID = '184754';
const DEFAULT_CLIENT_SECRET = 'ad0a51b8a437acdd95a4c62e84cb6084c101159c';
const DEFAULT_ACCESS_TOKEN = '3f4e14e2778f1dc2d4601741cbd26cb53a9bccac';

// Supabase Configuration
const SUPABASE_URL = 'https://hcyfivtzpzrwilvwdppc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjeWZpdnR6cHpyd2lsdndkcHBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkyMTI1NjIsImV4cCI6MjA4NDc4ODU2Mn0.VfvJmcfzAx8iAN7UkYCWRSQ-MFRei8AnJLbN2DY8Ytc';
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// State
let state = {
    accessToken: localStorage.getItem('strava_access_token') || DEFAULT_ACCESS_TOKEN,
    clientId: DEFAULT_CLIENT_ID,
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
    // Check for file protocol
    if (window.location.protocol === 'file:') {
        showFileProtocolWarning();
    }

    // Show current domain hint
    const domainHint = document.getElementById('domain-hint');
    if (domainHint) {
        domainHint.innerText = window.location.hostname;
    }

    // 1. Check for OAuth Callback Code
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (code) {
        // Exchange code for token
        await handleTokenExchange(code, state.clientId, state.clientSecret);
        // Clear query params
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // 2. Pre-fill form if needed (though mostly hidden now)
    const secretInput = document.getElementById('client-secret');
    if (secretInput) secretInput.value = state.clientSecret;

    // 3. Try to fetch data
    await loadData();

    // 4. Setup Event Listeners
    if (authForm) authForm.addEventListener('submit', handleAuthSubmit);
}

function showFileProtocolWarning() {
    const warning = document.createElement('div');
    warning.style.backgroundColor = '#fff3cd';
    warning.style.color = '#856404';
    warning.style.padding = '15px';
    warning.style.marginBottom = '20px';
    warning.style.border = '1px solid #ffeeba';
    warning.style.borderRadius = '6px';
    warning.style.textAlign = 'center';
    warning.innerHTML = `
        <strong>⚠️ Protocol Warning:</strong> You are running this file directly (file://).
        Strava authentication requires a web server (http://).
        <br>Please run: <code>python3 -m http.server 8000</code> in this folder, then open <a href="http://localhost:8000">http://localhost:8000</a>.
    `;
    document.body.insertBefore(warning, document.body.firstChild);
}

async function handleTokenExchange(code, clientId, clientSecret) {
    try {
        // Strava requires POST body parameters, usually x-www-form-urlencoded
        const body = new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            code: code,
            grant_type: 'authorization_code'
        });

        const response = await fetch('https://www.strava.com/oauth/token', {
            method: 'POST',
            body: body
        });

        const data = await response.json();
        if (data.access_token) {
            state.accessToken = data.access_token;
            localStorage.setItem('strava_access_token', data.access_token);
            // If we got a refresh token, we should store it too, but omitting for simplicity
        } else {
            console.error('Token Exchange Failed:', data);
            alert('Failed to exchange token. Check console for details.');
        }
    } catch (err) {
        console.error('Network Error during token exchange:', err);
        alert('Network error during token exchange.');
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
            showAuthError('<strong>Permission Error:</strong> Connected, but cannot read activities. Please re-connect to grant "activity:read_all" permission.');
        }
    } else {
        // Profile failed (likely invalid token)
        userProfile.innerHTML = '';
        showAuthError('<strong>Authentication Failed:</strong> Access token is invalid or expired. Please connect again.');
    }
}

function showAuthError(msg) {
    authSection.classList.remove('hidden');
    dashboard.classList.add('hidden');
    authError.classList.remove('hidden');
    authError.innerHTML = msg;
}

async function fetchProfile() {
    try {
        const res = await fetch('https://www.strava.com/api/v3/athlete', {
            headers: { 'Authorization': `Bearer ${state.accessToken}` }
        });
        if (!res.ok) {
            // Try fallback to Supabase
            return await fetchProfileFromSupabase();
        }
        state.athlete = await res.json();
        // Cache to Supabase (async)
        cacheAthleteToSupabase(state.athlete);
        return true;
    } catch (e) {
        console.error(e);
        return await fetchProfileFromSupabase();
    }
}

async function fetchActivities() {
    try {
        const res = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=10&type=Run', {
            headers: { 'Authorization': `Bearer ${state.accessToken}` }
        });
        if (!res.ok) {
            const err = await res.json();
            console.warn('Fetch Activities Failed:', err);
            return await fetchActivitiesFromSupabase();
        }
        state.activities = await res.json();
        // Cache to Supabase (async)
        cacheActivitiesToSupabase(state.activities);
        return true;
    } catch (e) {
        console.error(e);
        return await fetchActivitiesFromSupabase();
    }
}

async function fetchProfileFromSupabase() {
    try {
        const { data, error } = await _supabase
            .from('athletes')
            .select('*')
            .limit(1)
            .single();
        if (error || !data) return false;
        state.athlete = {
            id: data.id,
            firstname: data.firstname,
            lastname: data.lastname,
            profile: data.profile_img,
            city: data.city,
            state: data.state
        };
        return true;
    } catch (e) {
        return false;
    }
}

async function fetchActivitiesFromSupabase() {
    try {
        const { data, error } = await _supabase
            .from('activities')
            .select('*')
            .order('start_date', { ascending: false })
            .limit(10);
        if (error || !data || data.length === 0) return false;
        state.activities = data.map(a => ({
            id: a.id,
            start_date: a.start_date,
            name: a.name,
            distance: a.distance,
            moving_time: a.moving_time,
            total_elevation_gain: a.total_elevation_gain,
            average_heartrate: a.average_heartrate,
            type: a.type
        }));
        return true;
    } catch (e) {
        return false;
    }
}

async function cacheAthleteToSupabase(athlete) {
    try {
        await _supabase.from('athletes').upsert({
            id: athlete.id,
            firstname: athlete.firstname,
            lastname: athlete.lastname,
            profile_img: athlete.profile,
            city: athlete.city,
            state: athlete.state
        });
    } catch (e) {
        console.warn('Failed to cache athlete to Supabase:', e);
    }
}

async function cacheActivitiesToSupabase(activities) {
    try {
        const formatted = activities.map(a => ({
            id: a.id,
            start_date: a.start_date,
            name: a.name,
            distance: a.distance,
            moving_time: a.moving_time,
            total_elevation_gain: a.total_elevation_gain,
            average_heartrate: a.average_heartrate,
            type: a.type,
            athlete_id: state.athlete?.id
        }));
        await _supabase.from('activities').upsert(formatted);
    } catch (e) {
        console.warn('Failed to cache activities to Supabase:', e);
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
    const acts = state.activities.filter(a => a.type === 'Run');
    const listBody = document.getElementById('activities-list');
    listBody.innerHTML = '';

    // Calculate Metrics
    let totalDist = 0;
    let totalTime = 0;
    let totalElev = 0;
    let paces = [];

    acts.forEach(act => {
        const date = new Date(act.start_date).toLocaleDateString();
        const distKm = act.distance / 1000;
        totalDist += distKm;
        const timeMin = act.moving_time / 60;
        totalTime += timeMin;

        const paceDec = timeMin / distKm;
        paces.push(paceDec);
        const paceMin = Math.floor(paceDec);
        const paceSec = Math.round((paceDec - paceMin) * 60);
        const paceStr = `${paceMin}:${paceSec.toString().padStart(2, '0')}`;

        totalElev += act.total_elevation_gain;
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

    if (paces.length > 0) {
        const avgPaceDec = paces.reduce((a, b) => a + b, 0) / paces.length;
        const apMin = Math.floor(avgPaceDec);
        const apSec = Math.round((avgPaceDec - apMin) * 60);
        document.getElementById('avg-pace').innerText = `${apMin}:${apSec.toString().padStart(2, '0')}`;

        const variance = paces.reduce((acc, val) => acc + Math.pow(val - avgPaceDec, 2), 0) / paces.length;
        const stdDev = Math.sqrt(variance);
        const stdDevSec = Math.round(stdDev * 60);
        document.getElementById('consistency-score').innerText = `±${stdDevSec}s`;

        const toughness = totalDist > 0 ? (totalElev / totalDist).toFixed(1) : 0;
        document.getElementById('toughness-factor').innerText = toughness;

        const lastPace = paces[0];
        const diff = lastPace - avgPaceDec;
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

    // Check protocol again
    if (window.location.protocol === 'file:') {
        alert('Cannot connect via file:// protocol. Please run a local server (e.g. python3 -m http.server) and access via http://localhost:8000');
        return;
    }

    const clientId = state.clientId;
    const clientSecret = document.getElementById('client-secret').value;

    // Update secret in state/storage just in case user changed it
    state.clientSecret = clientSecret;
    localStorage.setItem('strava_client_secret', clientSecret);

    // Clean redirect URI: remove index.html and trailing slashes to minimize mismatch errors
    let redirectUri = window.location.href.split('?')[0];
    redirectUri = redirectUri.replace(/\/index\.html$/, ''); // Remove index.html
    redirectUri = redirectUri.replace(/\/$/, ''); // Remove trailing slash

    // If we are at root, redirectUri might be empty string relative to origin? No, href includes origin.
    // e.g. http://localhost:8000 -> http://localhost:8000

    const scope = 'activity:read_all';

    // Strava OAuth URL
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&approval_prompt=force&scope=${scope}`;

    window.location.href = authUrl;
}

// Start
init();
