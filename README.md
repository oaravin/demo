# Strava Run Insights

A lightweight dashboard that connects to your Strava account to visualize interesting running metrics not found in the standard Strava interface.

## Features
*   **Oauth Connection:** Securely connects to your Strava profile.
*   **Light Mode:** Clean, modern interface.
*   **Advanced Metrics:**
    *   **Consistency Score:** Measures the variance in your pace.
    *   **Toughness Factor:** Elevation gain per kilometer.
    *   **Trend Analysis:** Compares your latest run to your recent average.
*   **Data Persistence:** Caches activities in a Neon database for performance and reliability.

## How to Use
1.  Open `index.html` in your browser.
2.  If you see a "Connect to Strava" screen, you need to provide your **Client ID** (from Strava API settings).
    *   The Client Secret and Access Token provided during setup are pre-filled, but the initial token lacks permissions to read activities.
    *   Entering your Client ID allows the app to initiate a fresh OAuth flow to grant the `activity:read_all` scope.
3.  Once connected, your latest 10 runs will be analyzed and displayed.

## Setup & Deployment

### Prerequisites
*   Node.js installed.
*   A Neon (Postgres) database.

### Deployment (Vercel)
This project is configured for Vercel.

1.  Push the code to a Git repository.
2.  Import the project into Vercel.
3.  **Important:** You must set the Environment Variable `DATABASE_URL` in your Vercel Project Settings.
    *   Value: Your Neon connection string (e.g., `postgres://user:password@host/neondb?sslmode=require`).

### Local Development
To run the backend locally, you need `vercel` CLI or a similar runner, and a `.env` file with `DATABASE_URL`.
