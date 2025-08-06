import { Fish, Region } from '../types';

const API_BASE_URL = 'http://localhost:5001';
const API_KEY = 'abrradiology';

export const fetchFishData = async (): Promise<Fish[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/gofish?apikey=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data: Fish[] = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching fish data:', error);
    throw error;
  }
};

export const processRegionsFromFishData = (fishData: Fish[]): Region[] => {
  const regionMap = new Map<string, Fish[]>();
  
  fishData.forEach(fish => {
    const regionName = fish.NOAAFisheriesRegion;
    if (!regionMap.has(regionName)) {
      regionMap.set(regionName, []);
    }
    regionMap.get(regionName)!.push(fish);
  });

  const regions: Region[] = [];
  regionMap.forEach((fish, regionName) => {
    const totalCalories = fish.reduce((sum, f) => sum + parseFloat(f.Calories || '0'), 0);
    const totalFat = fish.reduce((sum, f) => sum + parseFloat(f.FatTotal?.replace(' g', '') || '0'), 0);
    
    const averageCalories = Math.round(totalCalories / fish.length);
    const averageFat = Math.round((totalFat / fish.length) * 100) / 100;
    
    regions.push({
      id: regionName.toLowerCase().replace(/\s+/g, '-'),
      name: regionName,
      averageCalories,
      averageFat,
      fish
    });
  });

  return regions.sort((a, b) => a.averageCalories - b.averageCalories);
};