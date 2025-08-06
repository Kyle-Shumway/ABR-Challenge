import { fetchFishData, processRegionsFromFishData } from './fishAPI';
import { mockFishData } from '../test-utils';

const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

describe('fishAPI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchFishData', () => {
    test('successfully fetches fish data', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue(mockFishData)
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      const result = await fetchFishData();

      expect(mockFetch).toHaveBeenCalledWith('http://localhost:5001/gofish?apikey=abrradiology');
      expect(result).toEqual(mockFishData);
    });

    test('throws error when response is not ok', async () => {
      const mockResponse = {
        ok: false,
        status: 404
      };
      mockFetch.mockResolvedValue(mockResponse as any);

      await expect(fetchFishData()).rejects.toThrow('HTTP error! status: 404');
    });

    test('throws error when fetch fails', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(fetchFishData()).rejects.toThrow('Network error');
    });

    test('logs error when fetch fails', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      mockFetch.mockRejectedValue(new Error('Network error'));

      try {
        await fetchFishData();
      } catch (error) {
        // do nothing
      }

      expect(consoleSpy).toHaveBeenCalledWith('Error fetching fish data:', expect.any(Error));
      consoleSpy.mockRestore();
    });
  });

  describe('processRegionsFromFishData', () => {
    test('processes fish data into regions correctly', () => {
      const result = processRegionsFromFishData(mockFishData);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'greater-atlantic',
        name: 'Greater Atlantic',
        averageCalories: 82,
        averageFat: 0.7,
        fish: [mockFishData[0]]
      });
      expect(result[1]).toEqual({
        id: 'alaska',
        name: 'Alaska',
        averageCalories: 111,
        averageFat: 2.3,
        fish: [mockFishData[1]]
      });
    });

    test('groups fish by region correctly', () => {
      const fishWithSameRegion = [
        mockFishData[0],
        {
          ...mockFishData[0],
          SpeciesName: 'Another Atlantic Fish',
          Calories: '100',
          FatTotal: '1.0 g'
        }
      ];

      const result = processRegionsFromFishData(fishWithSameRegion);

      expect(result).toHaveLength(1);
      expect(result[0].fish).toHaveLength(2);
      expect(result[0].averageCalories).toBe(91); // (82 + 100) / 2
      expect(result[0].averageFat).toBe(0.85); // (0.7 + 1.0) / 2
    });

    test('sorts regions by average calories', () => {
      const result = processRegionsFromFishData(mockFishData);

      expect(result[0].averageCalories).toBe(82); // Greater Atlantic (lower calories)
      expect(result[1].averageCalories).toBe(111); // Alaska (higher calories)
    });

    test('handles missing calories and fat values', () => {
      const fishWithMissingData = [
        {
          ...mockFishData[0],
          Calories: '',
          FatTotal: ''
        }
      ];

      const result = processRegionsFromFishData(fishWithMissingData);

      expect(result[0].averageCalories).toBe(0);
      expect(result[0].averageFat).toBe(0);
    });

    test('handles malformed fat values', () => {
      const fishWithBadFat = [
        {
          ...mockFishData[0],
          FatTotal: '1.5g'
        },
        {
          ...mockFishData[0],
          FatTotal: '2.0 grams'
        }
      ];

      const result = processRegionsFromFishData(fishWithBadFat);

      expect(result[0].averageFat).toBeGreaterThanOrEqual(0);
    });

    test('generates correct region IDs', () => {
      const fishWithComplexRegionNames = [
        {
          ...mockFishData[0],
          NOAAFisheriesRegion: 'New England Mid Atlantic'
        },
        {
          ...mockFishData[0],
          NOAAFisheriesRegion: 'Pacific Islands'
        }
      ];

      const result = processRegionsFromFishData(fishWithComplexRegionNames);

      expect(result[0].id).toBe('new-england-mid-atlantic');
      expect(result[1].id).toBe('pacific-islands');
    });

    test('handles empty fish data array', () => {
      const result = processRegionsFromFishData([]);

      expect(result).toHaveLength(0);
    });

    test('calculates averages correctly with rounding', () => {
      const fishWithDecimals = [
        {
          ...mockFishData[0],
          Calories: '83.7',
          FatTotal: '1.33 g'
        },
        {
          ...mockFishData[0],
          Calories: '84.2',
          FatTotal: '1.67 g'
        }
      ];

      const result = processRegionsFromFishData(fishWithDecimals);

      expect(result[0].averageCalories).toBe(84);
      expect(result[0].averageFat).toBe(1.5);
    });
  });
});