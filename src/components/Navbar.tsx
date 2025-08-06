import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Region } from '../types';
import { fetchFishData, processRegionsFromFishData } from '../services/fishAPI';

const Navbar: React.FC = () => {
    const [regions, setRegions] = useState<Region[]>([]);

    useEffect(() => {
        const loadRegions = async () => {
            try {
                const fishData = await fetchFishData();
                const processedRegions = processRegionsFromFishData(fishData);
                setRegions(processedRegions);
            } catch (err) {
                console.error('Failed to load regions for navigation:', err);
            }
        };

        loadRegions();
    }, []);

    return (
        <nav className="navbar">
            <ul>
                <li>
                    <Link to="/">Home</Link>
                </li>
                {regions.map((region) => (
                    <li key={region.id}>
                        <Link to={`/region/${region.id}`}>{region.name}</Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default Navbar;