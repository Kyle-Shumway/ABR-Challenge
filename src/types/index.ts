export interface Fish {
    SpeciesName: string;
    NOAAFisheriesRegion: string;
    Calories: string;
    FatTotal: string;
    Biology: string;
    SpeciesIllustrationPhoto?: {
        src: string;
        alt: string;
        title: string;
    };
    ImageGallery?: Array<{
        src: string;
        alt: string;
        title: string;
    }>;
}

export interface Region {
    id: string;
    name: string;
    averageCalories: number;
    averageFat: number;
    fish: Fish[];
}