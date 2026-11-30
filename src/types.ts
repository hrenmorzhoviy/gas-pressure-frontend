export interface Gas {
    id: number;
    name: string;
    description: string | null;
    image_url: string;
    video_url: string;
    molar_mass: number | null;
    density: number | null;
    likes_count: number;
    is_creator?: 0 | 1;
    is_liked?: 0 | 1;
    attributes?: { name: string; value: string }[];
}
