import React from 'react';
import RegionList from '../components/RegionList';

const Home: React.FC = () => {
    return (
        <div>
            <h1>Welcome to the Fish Nutrition App</h1>
            <p>Discover the best regions for the American Board of Radiology's new headquarters based on fish nutritional data.</p>
            <RegionList />
        </div>
    );
};

export default Home;