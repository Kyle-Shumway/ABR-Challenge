import React from 'react';
import { render, screen, waitFor } from '../test-utils';
import Navbar from './Navbar';
import * as fishAPI from '../services/fishAPI';
import { mockFishData, mockRegions } from '../test-utils';

jest.mock('../services/fishAPI');
const mockedFishAPI = fishAPI as jest.Mocked<typeof fishAPI>;

describe('Navbar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders home link', () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Navbar />);
    
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Home').closest('a')).toHaveAttribute('href', '/');
  });

  test('renders region links after data loads', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Navbar />);

    await waitFor(() => {
      expect(screen.getByText('Greater Atlantic')).toBeInTheDocument();
      expect(screen.getByText('Alaska')).toBeInTheDocument();
    });

    expect(screen.getByText('Greater Atlantic').closest('a')).toHaveAttribute('href', '/region/greater-atlantic');
    expect(screen.getByText('Alaska').closest('a')).toHaveAttribute('href', '/region/alaska');
  });

  test('handles API error gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    mockedFishAPI.fetchFishData.mockRejectedValue(new Error('API Error'));

    render(<Navbar />);

    await waitFor(() => {
      expect(screen.getByText('Home')).toBeInTheDocument();
    });

    expect(consoleSpy).toHaveBeenCalledWith('Failed to load regions for navigation:', expect.any(Error));
    consoleSpy.mockRestore();
  });

  test('only shows home link initially before regions load', () => {
    mockedFishAPI.fetchFishData.mockImplementation(() => new Promise(() => {}));

    render(<Navbar />);
    
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.queryByText('Greater Atlantic')).not.toBeInTheDocument();
    expect(screen.queryByText('Alaska')).not.toBeInTheDocument();
  });

  test('handles empty regions list', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue([]);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue([]);

    render(<Navbar />);

    await waitFor(() => {
      expect(screen.getByText('Home')).toBeInTheDocument();
    });

    const allLinks = screen.getAllByRole('link');
    expect(allLinks).toHaveLength(1);
    expect(allLinks[0]).toHaveTextContent('Home');
  });

  test('calls API functions correctly', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Navbar />);

    await waitFor(() => {
      expect(mockedFishAPI.fetchFishData).toHaveBeenCalledTimes(1);
      expect(mockedFishAPI.processRegionsFromFishData).toHaveBeenCalledWith(mockFishData);
    });
  });

  test('renders navbar with correct CSS class', () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    const { container } = render(<Navbar />);
    
    expect(container.querySelector('.navbar')).toBeInTheDocument();
  });

  test('renders navigation as list structure', async () => {
    mockedFishAPI.fetchFishData.mockResolvedValue(mockFishData);
    mockedFishAPI.processRegionsFromFishData.mockReturnValue(mockRegions);

    render(<Navbar />);

    const nav = screen.getByRole('navigation');
    expect(nav).toBeInTheDocument();
    
    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();

    await waitFor(() => {
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(3);
    });
  });
});