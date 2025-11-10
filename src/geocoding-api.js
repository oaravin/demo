// This file simulates a reverse geocoding API for development purposes.

const mockCityData = {
    '34.0522,-118.2437': 'Los Angeles',
    '40.7128,-74.0060': 'New York',
};

export const getCityName = async (lat, lon) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
            const cityName = mockCityData[key] || 'Unknown City';
            resolve(cityName);
        }, 200);
    });
};
