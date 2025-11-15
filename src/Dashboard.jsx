import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getCityName } from './geocoding-api';

const Dashboard = ({ activities }) => {
    const { t } = useTranslation();
    const [cityStats, setCityStats] = useState([]);

    useEffect(() => {
        const fetchCityData = async () => {
            const cityCounts = {};

            for (const activity of activities) {
                if (activity.start_latlng) {
                    const [lat, lon] = activity.start_latlng;
                    const cityName = await getCityName(lat, lon);
                    cityCounts[cityName] = (cityCounts[cityName] || 0) + 1;
                }
            }

            const sortedCities = Object.entries(cityCounts).sort((a, b) => b[1] - a[1]);
            setCityStats(sortedCities);
        };

        if (activities.length > 0) {
            fetchCityData();
        }
    }, [activities]);

    return (
        <div>
            <h2>{t('most_popular_cities')}</h2>
            <ul>
                {cityStats.map(([city, count]) => (
                    <li key={city}>{city}: {count} {t('runs')}</li>
                ))}
            </ul>
        </div>
    );
};

export default Dashboard;
