/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GasAttributeEntry } from './GasAttributeEntry';
export type GasPublication = {
    description?: (string | null);
    molar_mass?: (number | null);
    density?: (number | null);
    /**
     * Характеристики газа при публикации. Пустой список очищает значения.
     */
    attributes?: (Array<GasAttributeEntry> | null);
};

