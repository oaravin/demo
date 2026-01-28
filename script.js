// Provided Credentials
const DEFAULT_CLIENT_ID = '184754';
const DEFAULT_CLIENT_SECRET = 'ad0a51b8a437acdd95a4c62e84cb6084c101159c';
const DEFAULT_ACCESS_TOKEN = '3f4e14e2778f1dc2d4601741cbd26cb53a9bccac';

// State
let state = {
    accessToken: localStorage.getItem('strava_access_token') || DEFAULT_ACCESS_TOKEN,
    clientId: DEFAULT_CLIENT_ID,
    clientSecret: localStorage.getItem('strava_client_secret') || DEFAULT_CLIENT_SECRET,
    athlete: null,
    activities: [],
    chart: null
};

// DOM Elements
const authSection = document.getElementById('auth-section');
const dashboard = document.getElementById('dashboard');
const userProfile = document.getElementById('user-profile');
const authForm = document.getElementById('auth-form');
const authError = document.getElementById('auth-error');
const btnDisconnect = document.getElementById('btn-disconnect');

// Init
async function init() {
    // Check for file protocol
    if (window.location.protocol === 'file:') {
        showFileProtocolWarning();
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

    // 2. Pre-fill form if needed
    const secretInput = document.getElementById('client-secret');
    if (secretInput) secretInput.value = state.clientSecret;

    // 3. Try to fetch data
    await loadData();

    // 4. Setup Event Listeners
    if (authForm) authForm.addEventListener('submit', handleAuthSubmit);
    if (btnDisconnect) btnDisconnect.addEventListener('click', handleDisconnect);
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

    try {
        const res = await fetch(`/api/strava?token=${state.accessToken}`);

        if (res.ok) {
            const data = await res.json();
            state.athlete = data.athlete;
            state.activities = data.activities;

            // Render
            renderProfile();
            authSection.classList.add('hidden');
            dashboard.classList.remove('hidden');
            btnDisconnect.classList.remove('hidden');
            renderDashboard();
        } else {
            console.error('API Error:', res.status, res.statusText);
            userProfile.innerHTML = '';
            showAuthError('Failed to fetch data. Please check your connection or re-connect.');
        }
    } catch (e) {
        console.error('Network Error:', e);
        userProfile.innerHTML = '';
        showAuthError('Network error occurred.');
    }
}

function showAuthError(msg) {
    authSection.classList.remove('hidden');
    dashboard.classList.add('hidden');
    btnDisconnect.classList.add('hidden');
    authError.classList.remove('hidden');
    authError.innerHTML = `<strong>Error:</strong> ${msg}`;
}

function renderProfile() {
    if (!state.athlete) return;
    const a = state.athlete;
    userProfile.innerHTML = `
        <div class="user-info">
            <span class="user-name">${a.firstname} ${a.lastname}</span>
            <span class="user-location">${a.city || ''}${a.city && a.state ? ', ' : ''}${a.state || ''}</span>
        </div>
        <img src="${a.profile}" alt="${a.firstname}" class="user-avatar">
    `;
}

function renderDashboard() {
    const acts = state.activities.filter(a => a.type === 'Run');
    const listBody = document.getElementById('activities-list');
    listBody.innerHTML = '';

    let totalDist = 0;
    let totalElev = 0;
    let paces = [];
    let chartData = [];

    acts.reverse().forEach(act => { // Reverse for chronological chart
        const date = new Date(act.start_date).toLocaleDateString();
        const distKm = act.distance / 1000;
        totalDist += distKm;
        const timeMin = act.moving_time / 60;
        const paceDec = timeMin / distKm;
        paces.push(paceDec);

        totalElev += act.total_elevation_gain;

        chartData.push({
            date: date,
            pace: paceDec,
            distance: distKm
        });
    });

    // Re-reverse for table (latest first)
    acts.reverse().forEach(act => {
        const date = new Date(act.start_date).toLocaleDateString();
        const distKm = act.distance / 1000;
        const timeMin = act.moving_time / 60;
        const paceDec = timeMin / distKm;
        const paceMin = Math.floor(paceDec);
        const paceSec = Math.round((paceDec - paceMin) * 60);
        const paceStr = `${paceMin}:${paceSec.toString().padStart(2, '0')}`;
        const hr = act.average_heartrate ? Math.round(act.average_heartrate) : '-';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${date}</td>
            <td><strong>${act.name}</strong></td>
            <td>${distKm.toFixed(2)} km</td>
            <td>${formatTime(act.moving_time)}</td>
            <td>${paceStr} /km</td>
            <td>${act.total_elevation_gain} m</td>
            <td>${hr} bpm</td>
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
        document.getElementById('consistency-score').innerText = stdDevSec;

        const toughness = totalDist > 0 ? (totalElev / totalDist).toFixed(1) : 0;
        document.getElementById('toughness-factor').innerText = toughness;

        const latestPace = paces[paces.length - 1];
        const diff = latestPace - avgPaceDec;
        const trendText = diff < 0 ? 'Faster 🚀' : 'Slower 🐢';
        document.getElementById('recent-trend').innerText = trendText;

        // Visual trends
        const paceTrend = document.getElementById('pace-trend');
        if (diff < 0) {
            paceTrend.innerText = '↑ Improving';
            paceTrend.className = 'metric-trend';
        } else {
            paceTrend.innerText = '↓ Slower than avg';
            paceTrend.className = 'metric-trend negative';
        }

        renderChart(chartData);
    }
}

function renderChart(data) {
    const ctx = document.getElementById('trends-chart').getContext('2d');

    if (state.chart) {
        state.chart.destroy();
    }

    state.chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.date),
            datasets: [{
                label: 'Pace (min/km)',
                data: data.map(d => d.pace),
                borderColor: '#fc4c02',
                backgroundColor: 'rgba(252, 76, 2, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#fc4c02'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    reverse: true, // Lower pace is better
                    title: {
                        display: true,
                        text: 'Pace (min/km)'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const val = context.parsed.y;
                            const min = Math.floor(val);
                            const sec = Math.round((val - min) * 60);
                            return `Pace: ${min}:${sec.toString().padStart(2, '0')} /km`;
                        }
                    }
                }
            }
        }
    });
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
    const clientSecret = document.getElementById('client-secret').value;
    state.clientSecret = clientSecret;
    localStorage.setItem('strava_client_secret', clientSecret);

    let redirectUri = window.location.href.split('?')[0];
    redirectUri = redirectUri.replace(/\/index\.html$/, '').replace(/\/$/, '');

    const scope = 'activity:read_all';
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${state.clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&approval_prompt=force&scope=${scope}`;

    window.location.href = authUrl;
}

function handleDisconnect() {
    localStorage.removeItem('strava_access_token');
    localStorage.removeItem('strava_client_secret');
    window.location.reload();
}

// Start
init();
