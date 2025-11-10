
export const getActivities = async () => {
    const accessToken = localStorage.getItem('strava_access_token');

    if (!accessToken) {
        return [];
    }

    try {
        const response = await fetch('https://www.strava.com/api/v3/athlete/activities', {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching activities:', error);
        return [];
    }
};
