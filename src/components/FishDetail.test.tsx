import React from 'react';
import { render, screen, waitFor } from '../test-utils';
import FishDetail from './FishDetail';
import { mockFishData } from '../test-utils';

describe('FishDetail', () => {
  const mockFish = mockFishData[0];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders fish name', () => {
    render(<FishDetail fish={mockFish} />);
    expect(screen.getByText('Atlantic Cod')).toBeInTheDocument();
  });

  test('displays nutritional information', () => {
    render(<FishDetail fish={mockFish} />);
    expect(screen.getByText(/Calories per serving:/)).toBeInTheDocument();
    expect(screen.getByText(/82/)).toBeInTheDocument();
    expect(screen.getByText(/Fat per serving:/)).toBeInTheDocument();
    expect(screen.getByText(/0.7g/)).toBeInTheDocument();
  });

  test('strips HTML tags from biology text', () => {
    render(<FishDetail fish={mockFish} />);
    expect(screen.getByText(/Atlantic cod can grow up to 6 feet long/)).toBeInTheDocument();
    expect(screen.queryByText('<ul>')).not.toBeInTheDocument();
    expect(screen.queryByText('<li>')).not.toBeInTheDocument();
  });

  test('displays fish image when available', async () => {
    render(<FishDetail fish={mockFish} />);

    await waitFor(() => {
      expect(screen.getByRole('img', { name: /Atlantic Cod/i })).toBeInTheDocument();
    });

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', 'https://example.com/cod.jpg');
    expect(image).toHaveClass('fish-image');
  });

  test('handles fish with no images gracefully', () => {
    const fishWithNoImages = {
      ...mockFish,
      SpeciesIllustrationPhoto: undefined,
      ImageGallery: []
    };

    render(<FishDetail fish={fishWithNoImages} />);
    
    expect(screen.getByText('Atlantic Cod')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByText('fish-image-container')).not.toBeInTheDocument();
  });

  test('prefers SpeciesIllustrationPhoto over ImageGallery', async () => {
    const fishWithBothImages = {
      ...mockFish,
      SpeciesIllustrationPhoto: {
        src: 'https://example.com/main-cod.jpg',
        alt: 'Main Atlantic Cod',
        title: 'Main Atlantic Cod'
      },
      ImageGallery: [
        {
          src: 'https://example.com/gallery-cod.jpg',
          alt: 'Gallery Atlantic Cod',
          title: 'Gallery Atlantic Cod'
        }
      ]
    };

    render(<FishDetail fish={fishWithBothImages} />);

    await waitFor(() => {
      const image = screen.getByRole('img');
      expect(image).toHaveAttribute('src', 'https://example.com/main-cod.jpg');
      expect(image).toHaveAttribute('alt', 'Main Atlantic Cod');
    });
  });

  test('falls back to ImageGallery when SpeciesIllustrationPhoto is not available', async () => {
    const fishWithGalleryOnly = {
      ...mockFish,
      SpeciesIllustrationPhoto: undefined,
      ImageGallery: [
        {
          src: 'https://example.com/gallery-cod.jpg',
          alt: 'Gallery Atlantic Cod',
          title: 'Gallery Atlantic Cod'
        }
      ]
    };

    render(<FishDetail fish={fishWithGalleryOnly} />);

    await waitFor(() => {
      const image = screen.getByRole('img');
      expect(image).toHaveAttribute('src', 'https://example.com/gallery-cod.jpg');
      expect(image).toHaveAttribute('alt', 'Gallery Atlantic Cod');
    });
  });

  test('handles fish with zero calories and fat', () => {
    const fishWithZeroValues = {
      ...mockFish,
      Calories: '0',
      FatTotal: '0 g'
    };

    render(<FishDetail fish={fishWithZeroValues} />);
    
    expect(screen.getByText('Calories per serving:')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Fat per serving:')).toBeInTheDocument();
    expect(screen.getByText('0g')).toBeInTheDocument();
  });

  test('handles missing nutritional data', () => {
    const fishWithMissingData = {
      ...mockFish,
      Calories: '',
      FatTotal: ''
    };

    render(<FishDetail fish={fishWithMissingData} />);
    
    expect(screen.getByText(/Calories per serving:/)).toBeInTheDocument();
    expect(screen.getByText(/Fat per serving:/)).toBeInTheDocument();
  });

  test('displays biology section when available', () => {
    render(<FishDetail fish={mockFish} />);
    
    expect(screen.getByText('About this fish:')).toBeInTheDocument();
    expect(screen.getByText(/Atlantic cod can grow up to 6 feet long/)).toBeInTheDocument();
  });

  test('hides biology section when not available', () => {
    const fishWithNoBiology = {
      ...mockFish,
      Biology: ''
    };

    render(<FishDetail fish={fishWithNoBiology} />);
    
    expect(screen.queryByText('About this fish:')).not.toBeInTheDocument();
  });

  test('shows loading spinner while image loads', () => {
    render(<FishDetail fish={mockFish} />);
    
    expect(screen.getByLabelText('Loading image')).toBeInTheDocument();
  });

  test('handles image load error gracefully', async () => {
    const fishWithBadImage = {
      ...mockFish,
      SpeciesIllustrationPhoto: {
        src: 'https://example.com/nonexistent.jpg',
        alt: 'Bad Image',
        title: 'Bad Image'
      }
    };

    render(<FishDetail fish={fishWithBadImage} />);
    
    expect(screen.getByText('Atlantic Cod')).toBeInTheDocument();
    expect(screen.getByText(/Calories per serving:/)).toBeInTheDocument();
  });
});