import React, { useState, useEffect } from 'react';
import { Fish } from '../types';

interface FishDetailProps {
  fish: Fish;
}

const FishDetail: React.FC<FishDetailProps> = ({ fish }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const firstImage = fish.SpeciesIllustrationPhoto?.src 
    ? {
        src: fish.SpeciesIllustrationPhoto.src,
        alt: fish.SpeciesIllustrationPhoto.alt || fish.SpeciesName,
        title: fish.SpeciesIllustrationPhoto.title || fish.SpeciesName
      }
    : fish.ImageGallery?.[0] 
    ? {
        src: fish.ImageGallery[0].src,
        alt: fish.ImageGallery[0].alt || fish.SpeciesName,
        title: fish.ImageGallery[0].title || fish.SpeciesName
      }
    : null;

  useEffect(() => {
    setImageLoaded(false);
    setIsLoading(false);
  }, [fish]);

  useEffect(() => {
    if (!firstImage) {
      setImageLoaded(false);
      setIsLoading(false);
      return;
    }

    setImageLoaded(false);
    setIsLoading(true);
    
    const img = new Image();
    let timeoutId: NodeJS.Timeout | undefined;
    
    img.onload = () => {
      if (timeoutId) clearTimeout(timeoutId);
      setImageLoaded(true);
      setIsLoading(false);
    };
    
    img.onerror = () => {
      if (timeoutId) clearTimeout(timeoutId);
      setImageLoaded(false);
      setIsLoading(false);
    };
    
    img.src = firstImage.src;
    

    if (img.complete) {
      if (img.naturalWidth > 0) {
        setImageLoaded(true);
        setIsLoading(false);
      } else {
        setImageLoaded(false);
        setIsLoading(false);
      }
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      img.onload = null;
      img.onerror = null;
    };
  }, [firstImage?.src]);

  const calories = fish.Calories ? parseInt(fish.Calories) : 0;
  const fat = fish.FatTotal ? parseFloat(fish.FatTotal.replace(' g', '')) : 0;

  return (
    <div className="fish-detail">
      <h3>{fish.SpeciesName}</h3>
      {firstImage && (
        <div className="fish-image-container">
          {isLoading && (
            <div className="image-loading" role="status" aria-label="Loading image">
              <div className="loading-spinner" />
            </div>
          )}
          {imageLoaded && (
            <img
              src={firstImage.src}
              alt={firstImage.alt}
              title={firstImage.title}
              className="fish-image"
            />
          )}
        </div>
      )}
      <div className="nutrition-info">
        <p><strong>Calories per serving:</strong> {calories}</p>
        <p><strong>Fat per serving:</strong> {fat}g</p>
      </div>
      {fish.Biology && (
        <div className="description">
          <h4>About this fish:</h4>
          <p>{fish.Biology.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()}</p>
        </div>
      )}
    </div>
  );
};

export default FishDetail;