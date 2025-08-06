import React from 'react';
import { render, screen, waitFor } from '../test-utils';
import RegionList from './RegionList';
import * as fishAPI from '../services/fishAPI';
import { mockFishData, mockRegions } from '../test-utils';

jest.mock('../services/fishAPI');
const mockedFishAPI = fishAPI as jest.Mocked<typeof fishAPI>;

describe('RegionList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('displays loading state initially', () => {
    mockedFishAPI.fetchFishData.mockImplementation(() => new Promise(() => {}));
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<RegionList />);
    
    expect(screen.getByText('Loading regions...')).toBeInTheDocument();
  });

  test('displays regions after successful data fetch', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<RegionList />);

    await waitFor(() => {
      expect(screen.getByText('NOAA Fisheries Regions')).toBeInTheDocument();
      expect(screen.getByText('Greater Atlantic - Avg Calories: 82, Avg Fat: 0.7g')).toBeInTheDocument();
      expect(screen.getByText('Alaska - Avg Calories: 111, Avg Fat: 2.3g')).toBeInTheDocument();
    });
  });

  test('displays error message when API call fails', async () => {
    mockedFishAPI.fetchFishData.mockRejectedValue(new Error('API Error'));

    render(<RegionList />);

    await waitFor(() => {
      expect(screen.getByText(/Failed to load fish data/)).toBeInTheDocument();
    });
  });

  test('renders region links correctly', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<RegionList />);

    await waitFor(() => {
      const atlanticLink = screen.getByText('Greater Atlantic - Avg Calories: 82, Avg Fat: 0.7g');
      expect(atlanticLink.closest('a')).toHaveAttribute('href', '/region/greater-atlantic');
      
      const alaskaLink = screen.getByText('Alaska - Avg Calories: 111, Avg Fat: 2.3g');
      expect(alaskaLink.closest('a')).toHaveAttribute('href', '/region/alaska');
    });
  });

  test('displays sorting information', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<RegionList />);

    await waitFor(() => {
      expect(screen.getByText('Regions sorted by average calories (lowest to highest):')).toBeInTheDocument();
    });
  });

  test('handles empty regions list', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue([]);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue([]);

    render(<RegionList />);

    await waitFor(() => {
      expect(screen.getByText('NOAA Fisheries Regions')).toBeInTheDocument();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });
  });

  test('calls API functions correctly', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<RegionList />);

    await waitFor(() => {
      expect(mockedFishAPI.fetchFishData).toHaveBeenCalledTimes(1);
      expect(mockedFishAPI.processRegionsFromFishData).toHaveBeenCalledWith(mockFishData);
    });
  });

  test('maintains loading state during API call', async () => {
    let resolvePromise: (value: any) => void;
    const promise = new Promise<any>(resolve => {
      resolvePromise = resolve;
    });
    
    mockedFishAPI.fetchFishData.mockReturnValue(promise);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<RegionList />);

    expect(screen.getByText('Loading regions...')).toBeInTheDocument();

    resolvePromise!(mockFishData);

    await waitFor(() => {
      expect(screen.queryByText('Loading regions...')).not.toBeInTheDocument();
      expect(screen.getByText('NOAA Fisheries Regions')).toBeInTheDocument();
    });
  });
});