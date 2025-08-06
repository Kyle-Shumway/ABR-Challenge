import React from 'react';
import { render, screen, waitFor } from '../test-utils';
import { MemoryRouter, Route } from 'react-router-dom';
import Region from './Region';
import * as fishAPI from '../services/fishAPI';
import { mockFishData, mockRegions } from '../test-utils';

jest.mock('../services/fishAPI');
const mockedFishAPI = fishAPI as jest.Mocked<typeof fishAPI>;

const renderWithRoute = (initialEntries: string[]) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Route path="/region/:id" component={Region} />
    </MemoryRouter>
  );
};

describe('Region', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('displays loading state initially', () => {
    mockedFishAPI.fetchFishData.mockImplementation(() => new Promise(() => {}));
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    renderWithRoute(['/region/greater-atlantic']);
    
    expect(screen.getByText('Loading region data...')).toBeInTheDocument();
  });

  test('displays region information when data loads', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    renderWithRoute(['/region/greater-atlantic']);

    await waitFor(() => {
      expect(screen.getByText('Greater Atlantic')).toBeInTheDocument();
      expect(screen.getByText(/Average Calories per serving:/)).toBeInTheDocument();
      expect(screen.getByText(/Average Fat per serving:/)).toBeInTheDocument();
      expect(screen.getByText(/Number of fish species:/)).toBeInTheDocument();

      const statsSection = screen.getByText(/Average Calories per serving:/).closest('.region-stats');
      expect(statsSection).toContainHTML('82');
      expect(statsSection).toContainHTML('0.7g');
      expect(statsSection).toContainHTML('1');
    });
  });

  test('displays fish in the region', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    renderWithRoute(['/region/greater-atlantic']);

    await waitFor(() => {
      expect(screen.getByText('Fish in this Region:')).toBeInTheDocument();
      expect(screen.getByText('Atlantic Cod')).toBeInTheDocument();
    });
  });

  test('displays region not found for invalid region ID', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    renderWithRoute(['/region/invalid-region']);

    await waitFor(() => {
      expect(screen.getByText('Region not found')).toBeInTheDocument();
    });
  });

  test('displays error message when API call fails', async () => {
    mockedFishAPI.fetchFishData.mockRejectedValue(new Error('API Error'));

    renderWithRoute(['/region/greater-atlantic']);

    await waitFor(() => {
      expect(screen.getByText(/Failed to load fish data/)).toBeInTheDocument();
    });
  });

  test('calls API functions correctly', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    renderWithRoute(['/region/greater-atlantic']);

    await waitFor(() => {
      expect(mockedFishAPI.fetchFishData).toHaveBeenCalledTimes(1);
      expect(mockedFishAPI.processRegionsFromFishData).toHaveBeenCalledWith(mockFishData);
    });
  });

  test('renders different regions based on route parameter', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    renderWithRoute(['/region/alaska']);

    await waitFor(() => {
      expect(screen.getByText('Alaska')).toBeInTheDocument();
      expect(screen.getByText('Pacific Halibut')).toBeInTheDocument();
      const statsSection = screen.getByText(/Average Calories per serving:/).closest('.region-stats');
      expect(statsSection).toContainHTML('111');
      expect(statsSection).toContainHTML('2.3g');
    });
  });

  test('renders region stats in proper format', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    renderWithRoute(['/region/greater-atlantic']);

    await waitFor(() => {
      const statsContainer = screen.getByText(/Average Calories per serving:/).closest('.region-stats');
      expect(statsContainer).toBeInTheDocument();
    });
  });

  test('handles region with no fish', async () => {
    const regionsWithEmptyRegion = [
      ...mockRegions,
      {
        id: 'empty-region',
        name: 'Empty Region',
        averageCalories: 0,
        averageFat: 0,
        fish: []
      }
    ];

    mockedFishAPI.fetchFishData.mockResolvedValue([]);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(regionsWithEmptyRegion);

    renderWithRoute(['/region/empty-region']);

    await waitFor(() => {
      expect(screen.getByText('Empty Region')).toBeInTheDocument();
      expect(screen.getByText(/Number of fish species:/)).toBeInTheDocument();
      const statsSection = screen.getByText(/Number of fish species:/).closest('.region-stats');
      expect(statsSection).toContainHTML('Number of fish species:');
    });
  });
});