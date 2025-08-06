import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';

export const mockFishData = [
  {
    SpeciesName: 'Atlantic Cod',
    NOAAFisheriesRegion: 'Greater Atlantic',
    Calories: '82',
    FatTotal: '0.7 g',
    Biology: '<ul><li>Atlantic cod can grow up to 6 feet long and weigh up to 200 pounds.</li></ul>',
    SpeciesIllustrationPhoto: {
      src: 'https://example.com/cod.jpg',
      alt: 'Atlantic Cod',
      title: 'Atlantic Cod'
    },
    ImageGallery: [
      {
        src: 'https://example.com/cod-gallery-1.jpg',
        alt: 'Atlantic Cod Gallery 1',
        title: 'Atlantic Cod Gallery 1'
      }
    ]
  },
  {
    SpeciesName: 'Pacific Halibut',
    NOAAFisheriesRegion: 'Alaska',
    Calories: '111',
    FatTotal: '2.3 g',
    Biology: '<ul><li>Pacific halibut are among the largest flatfish.</li></ul>',
    SpeciesIllustrationPhoto: {
      src: 'https://example.com/halibut.jpg',
      alt: 'Pacific Halibut',
      title: 'Pacific Halibut'
    },
    ImageGallery: []
  }
];

export const mockRegions = [
  {
    id: 'greater-atlantic',
    name: 'Greater Atlantic',
    averageCalories: 82,
    averageFat: 0.7,
    fish: [mockFishData[0]]
  },
  {
    id: 'alaska',
    name: 'Alaska',
    averageCalories: 111,
    averageFat: 2.3,
    fish: [mockFishData[1]]
  }
];

// Custom render function with Router wrapper
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[];
}

const AllTheProviders: React.FC<{ children: React.ReactNode; initialEntries?: string[] }> = ({ 
  children, 
  initialEntries 
}) => {
  if (initialEntries) {
    return <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>;
  }
  return <BrowserRouter>{children}</BrowserRouter>;
};

const customRender = (ui: ReactElement, options?: CustomRenderOptions) => {
  const { initialEntries, ...renderOptions } = options || {};
  
  return render(ui, { 
    wrapper: (props) => <AllTheProviders initialEntries={initialEntries} {...props} />, 
    ...renderOptions 
  });
};

// For testing components that already have Router (like App)
const renderWithoutRouter = (ui: ReactElement, options?: RenderOptions) =>
  render(ui, options);

export * from '@testing-library/react';
export { customRender as render, renderWithoutRouter };