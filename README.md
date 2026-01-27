# Strava Run Insights

A lightweight dashboard that connects to your Strava account to visualize interesting running metrics not found in the standard Strava interface.

## Features
*   **Oauth Connection:** Securely connects to your Strava profile.
*   **Light Mode:** Clean, modern interface.
*   **Advanced Metrics:**
    *   **Consistency Score:** Measures the variance in your pace.
    *   **Toughness Factor:** Elevation gain per kilometer.
    *   **Trend Analysis:** Compares your latest run to your recent average.

## How to Use
1.  Open `index.html` in your browser.
2.  If you see a "Connect to Strava" screen, you need to provide your **Client ID** (from Strava API settings).
    *   The Client Secret and Access Token provided during setup are pre-filled, but the initial token lacks permissions to read activities.
    *   Entering your Client ID allows the app to initiate a fresh OAuth flow to grant the `activity:read_all` scope.
3.  Once connected, your latest 10 runs will be analyzed and displayed.

## Setup
No build process required. Just open the `index.html` file.

## Database Caching
This app now supports caching Strava data in a Neon database for faster subsequent loads and offline support.

### Setup Database
1. Create a Neon project.
2. Run the SQL in `schema.sql` to create the necessary tables.
3. Update the `NEON_CONNECTION_STRING` in `script.js` with your project's connection string.
