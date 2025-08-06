import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Region } from '../types';
import { fetchFishData, processRegionsFromFishData } from '../services/fishAPI';

const RegionList: React.FC = () => {
    const [regions, setRegions] = useState<Region[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadRegions = async () => {
            try {
                setLoading(true);
                const fishData = await fetchFishData();
                const processedRegions = processRegionsFromFishData(fishData);
                setRegions(processedRegions);
            } catch (err) {
                setError('Failed to load fish data. Please make sure the API server is running.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadRegions();
    }, []);

    if (loading) return <div className="loading">Loading regions...</div>;
    if (error) return <div className="error">Error: {error}</div>;

    return (
        <div className="region-list">
            <h2>NOAA Fisheries Regions</h2>
            <p>Regions sorted by average calories (lowest to highest):</p>
            <ul>
                {regions.map((region) => (
                    <li key={region.id}>
                        <Link to={`/region/${region.id}`}>
                            {region.name} - Avg Calories: {region.averageCalories}, Avg Fat: {region.averageFat}g
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default RegionList;