
export const getActivities = async () => {
    const accessToken = localStorage.getItem('strava_access_token');
    console.log('Using access token for API call:', accessToken);

    if (!accessToken) {
        console.log('No access token found in strava-api.js');
        return [];
    }

    try {
        console.log('Fetching activities from Strava...');
        const response = await fetch('https://www.strava.com/api/v3/athlete/activities', {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Activities received from Strava:', data);
        return data;
    } catch (error) {
        console.error('Error in getActivities:', error);
        return [];
    }
};
