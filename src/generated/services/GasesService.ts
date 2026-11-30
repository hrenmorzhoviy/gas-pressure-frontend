/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Body_saveGasDraft } from '../models/Body_saveGasDraft';
import type { GasCard } from '../models/GasCard';
import type { GasCatalogCard } from '../models/GasCatalogCard';
import type { GasFeedCard } from '../models/GasFeedCard';
import type { GasPublication } from '../models/GasPublication';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class GasesService {
    /**
     * Список опубликованных газов с фильтром
     * @returns GasCatalogCard Successful Response
     * @throws ApiError
     */
    public static listGases({
        molarMassMin,
        molarMassMax,
    }: {
        molarMassMin?: (number | null),
        molarMassMax?: (number | null),
    }): CancelablePromise<Array<GasCatalogCard>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/gases',
            query: {
                'molar_mass_min': molarMassMin,
                'molar_mass_max': molarMassMax,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Лента опубликованных газов
     * @returns GasFeedCard Successful Response
     * @throws ApiError
     */
    public static getGasFeed({
        gasId,
        next = false,
    }: {
        gasId?: (number | null),
        next?: boolean,
    }): CancelablePromise<GasFeedCard> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/gases/feed',
            query: {
                'gas_id': gasId,
                'next': next,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Получить свой черновик
     * @returns GasCard Successful Response
     * @throws ApiError
     */
    public static getGasDraft(): CancelablePromise<GasCard> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/gases/draft',
            errors: {
                401: `Требуется вход`,
            },
        });
    }
    /**
     * Добавить газ с изображением и видео
     * @returns GasCard Successful Response
     * @throws ApiError
     */
    public static saveGasDraft({
        formData,
    }: {
        formData: Body_saveGasDraft,
    }): CancelablePromise<GasCard> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/gases/draft',
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                401: `Требуется вход`,
                422: `Validation Error`,
            },
        });
    }
    /**
     * Опубликовать свой черновик
     * @returns GasCard Successful Response
     * @throws ApiError
     */
    public static publishGas({
        gasId,
        requestBody,
    }: {
        gasId: number,
        requestBody?: (GasPublication | null),
    }): CancelablePromise<GasCard> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/gases/{gas_id}/publish',
            path: {
                'gas_id': gasId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Требуется вход`,
                404: `Свой черновик не найден`,
                422: `Validation Error`,
            },
        });
    }
    /**
     * Мягко удалить свой газ
     * @returns void
     * @throws ApiError
     */
    public static deleteGas({
        gasId,
    }: {
        gasId: number,
    }): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/gases/{gas_id}',
            path: {
                'gas_id': gasId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Поставить (1) или отменить (0) лайк
     * @returns void
     * @throws ApiError
     */
    public static setGasLike({
        gasId,
        liked,
    }: {
        gasId: number,
        /**
         * 1 — поставить, 0 — снять лайк
         */
        liked: number,
    }): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/gases/{gas_id}/like',
            path: {
                'gas_id': gasId,
            },
            query: {
                'liked': liked,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
