// This file simulates the Strava API for development purposes.

const mockActivities = [
    { id: 1, name: 'Morning Run', distance: 10000, start_latlng: [34.0522, -118.2437] },
    { id: 2, name: 'Afternoon Ride', distance: 25000, start_latlng: [34.0522, -118.2437] },
    { id: 3, name: 'Evening Walk', distance: 5000, start_latlng: [40.7128, -74.0060] },
    { id: 4, name: 'Los Angeles Run', distance: 12000, start_latlng: [34.0522, -118.2437] },
    { id: 5, name: 'New York Jog', distance: 8000, start_latlng: [40.7128, -74.0060] },
];

export const getActivities = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockActivities);
        }, 500);
    });
};
