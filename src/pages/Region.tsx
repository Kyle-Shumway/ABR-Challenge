import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Region as RegionType } from '../types';
import { fetchFishData, processRegionsFromFishData } from '../services/fishAPI';
import FishDetail from '../components/FishDetail';

const Region: React.FC = () => {
    const { id: regionId } = useParams<{ id: string }>();
    const [region, setRegion] = useState<RegionType | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadRegion = async () => {
            try {
                setLoading(true);
                const fishData = await fetchFishData();
                const processedRegions = processRegionsFromFishData(fishData);
                const foundRegion = processedRegions.find(r => r.id === regionId);
                setRegion(foundRegion || null);
            } catch (err) {
                setError('Failed to load fish data. Please make sure the API server is running.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadRegion();
    }, [regionId]);

    if (loading) return <div className="loading">Loading region data...</div>;
    if (error) return <div className="error">Error: {error}</div>;
    if (!region) return <div>Region not found</div>;

    return (
        <div>
            <h1>{region.name}</h1>
            <div className="region-stats">
                <p><strong>Average Calories per serving:</strong> {region.averageCalories}</p>
                <p><strong>Average Fat per serving:</strong> {region.averageFat}g</p>
                <p><strong>Number of fish species:</strong> {region.fish.length}</p>
            </div>
            <h2>Fish in this Region:</h2>
            <div className="fish-list">
                {region.fish.map((fish, index) => (
                    <FishDetail key={`${fish.SpeciesName}-${index}`} fish={fish} />
                ))}
            </div>
        </div>
    );
};

export default Region;