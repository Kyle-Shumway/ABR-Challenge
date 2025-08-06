import React from 'react';
import { render, screen, waitFor } from '../test-utils';
import Home from './Home';
import * as fishAPI from '../services/fishAPI';
import { mockFishData, mockRegions } from '../test-utils';

jest.mock('../services/fishAPI');
const mockedFishAPI = fishAPI as jest.Mocked<typeof fishAPI>;

describe('Home', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders welcome message and description', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Home />);
    
    expect(screen.getByText('Welcome to the Fish Nutrition App')).toBeInTheDocument();
    expect(screen.getByText(/Discover the best regions for the American Board of Radiology/)).toBeInTheDocument();
  });

  test('renders RegionList component', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText('NOAA Fisheries Regions')).toBeInTheDocument();
    });
  });

  test('displays region information from RegionList', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText('Greater Atlantic - Avg Calories: 82, Avg Fat: 0.7g')).toBeInTheDocument();
      expect(screen.getByText('Alaska - Avg Calories: 111, Avg Fat: 2.3g')).toBeInTheDocument();
    });
  });

  test('shows loading state while data is being fetched', () => {
    mockedFishAPI.fetchFishData.mockImplementation(() => new Promise(() => {}));
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Home />);

    expect(screen.getByText('Welcome to the Fish Nutrition App')).toBeInTheDocument();
    expect(screen.getByText('Loading regions...')).toBeInTheDocument();
  });

  test('shows error state when API fails', async () => {
    mockedFishAPI.fetchFishData.mockRejectedValue(new Error('API Error'));

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText('Welcome to the Fish Nutrition App')).toBeInTheDocument();
      expect(screen.getByText(/Failed to load fish data/)).toBeInTheDocument();
    });
  });
});