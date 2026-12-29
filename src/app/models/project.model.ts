export interface Project {
    id: number;
    title: string;
    category: string;
    image: string;
    /** Lodret udsnit af forsidebilledet i procent: 0 = toppen, 50 = midten, 100 = bunden. */
    imagePosition?: number;
    extraImages?: string[];
    description: string;
    showOnMainPage: boolean;
    link?: string;
    number: string;
    client?: string;
    location?: string;
    year?: string;
}
