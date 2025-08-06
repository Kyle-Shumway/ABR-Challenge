import React from 'react';
import { renderWithoutRouter, screen, fireEvent, waitFor } from './test-utils';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import Home from './pages/Home';
import Region from './pages/Region';
import Navbar from './components/Navbar';
import * as fishAPI from './services/fishAPI';
import { mockFishData, mockRegions } from './test-utils';

jest.mock('./services/fishAPI');
const mockedFishAPI = fishAPI as jest.Mocked<typeof fishAPI>;

const TestApp: React.FC = () => {
  return (
    <div className="App">
      <Navbar />
      <main>
        <Switch>
          <Route path="/" exact component={Home} />
          <Route path="/region/:id" component={Region} />
        </Switch>
      </main>
    </div>
  );
};

describe('App Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('complete user journey from home to region page', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(
      <MemoryRouter initialEntries={['/']}>
        <TestApp />
      </MemoryRouter>
    );

    expect(screen.getByText('Welcome to the Fish Nutrition App')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Greater Atlantic - Avg Calories: 82, Avg Fat: 0.7g')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Greater Atlantic - Avg Calories: 82, Avg Fat: 0.7g'));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Greater Atlantic' })).toBeInTheDocument();
      expect(screen.getByText('Atlantic Cod')).toBeInTheDocument();
    });
  });

  test('navigation works correctly', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(
      <MemoryRouter initialEntries={['/']}>  
        <TestApp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Greater Atlantic' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('link', { name: 'Greater Atlantic' }));

    await waitFor(() => {
      expect(screen.getByText('Fish in this Region:')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Home'));

    await waitFor(() => {
      expect(screen.getByText('Welcome to the Fish Nutrition App')).toBeInTheDocument();
    });
  });

  test('handles API errors gracefully across the app', async () => {
    mockedFishAPI.fetchFishData.mockRejectedValue(new Error('API Error'));

    render(
      <MemoryRouter initialEntries={['/']}>  
        <TestApp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Failed to load fish data/)).toBeInTheDocument();
    });

    expect(screen.getByText('Home')).toBeInTheDocument();
  });

  test('fish detail displays correctly in full app context', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(
      <MemoryRouter initialEntries={['/']}>  
        <TestApp />
      </MemoryRouter>
    );

    await waitFor(() => {
      const regionLink = screen.getByText(/Greater Atlantic - Avg Calories/);
      fireEvent.click(regionLink);
    });

    await waitFor(() => {
      expect(screen.getByText('Atlantic Cod')).toBeInTheDocument();
      expect(screen.getByText('Fish in this Region:')).toBeInTheDocument();
      const fishDetailSection = screen.getByText('Atlantic Cod').closest('.fish-detail');
      expect(fishDetailSection).toContainHTML('Calories per serving:');
      expect(fishDetailSection).toContainHTML('Fat per serving:');
    });
  });

  test('app works with different route entry points', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(
      <MemoryRouter initialEntries={['/region/greater-atlantic']}>
        <TestApp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Greater Atlantic' })).toBeInTheDocument();
      expect(screen.getByText('Atlantic Cod')).toBeInTheDocument();
    });
  });

  test('CSS classes are applied correctly', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    const { container } = render(
      <MemoryRouter initialEntries={['/']}>  
        <TestApp />
      </MemoryRouter>
    );

    expect(container.querySelector('.App')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(container.querySelector('.navbar')).toBeInTheDocument();
    });
  });

  test('loading states work correctly across components', async () => {
    let resolvePromise: (value: any) => void;
    const promise = new Promise<any>(resolve => {
      resolvePromise = resolve;
    });
    
    mockedFishAPI.fetchFishData.mockReturnValue(promise);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(
      <MemoryRouter initialEntries={['/']}>  
        <TestApp />
      </MemoryRouter>
    );

    expect(screen.getByText('Loading regions...')).toBeInTheDocument();

    resolvePromise!(mockFishData);

    await waitFor(() => {
      expect(screen.queryByText('Loading regions...')).not.toBeInTheDocument();
      expect(screen.getByText(/Greater Atlantic.*Avg Calories: 82/)).toBeInTheDocument();
    });
  });

  test('app handles empty data gracefully', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue([]);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue([]);

    render(
      <MemoryRouter initialEntries={['/']}>  
        <TestApp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Welcome to the Fish Nutrition App')).toBeInTheDocument();
      expect(screen.getByText('NOAA Fisheries Regions')).toBeInTheDocument();
      expect(screen.queryByText('Greater Atlantic')).not.toBeInTheDocument();
    });
  });
});