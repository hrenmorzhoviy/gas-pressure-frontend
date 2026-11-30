/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GasAttributeEntry } from './GasAttributeEntry';
export type GasFeedCard = {
    id: number;
    name: string;
    molar_mass: (number | null);
    density: (number | null);
    description: (string | null);
    image_key: string;
    video_key: string;
    image_url: string;
    video_url: string;
    status: string;
    creator_id: number;
    created_at: string;
    published_at: (string | null);
    attributes: Array<GasAttributeEntry>;
    likes: number;
    is_liked: 0 | 1;
};

