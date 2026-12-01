import { configureStore, createAsyncThunk, createSlice, isAnyOf, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { GasesService } from '../generated'
import type { GasCard, GasPublication } from '../generated'
import type { MassRange } from '../components/MassFilter'
import type { Gas } from '../types'
import type { GasUser } from './gasApi'
import { apiMessage, apiStatus, usingMocks } from './gasApi'
import { GASES } from './mock'
import { isPagesDemo } from './gasMode'

type ThunkConfig = { rejectValue: string }
type GasSource = 'api' | 'mock'

function mockCatalog(filter: MassRange | null): { cards: Gas[]; source: 'mock' } {
  const cards = filter
    ? GASES.filter(gas => gas.molar_mass != null && gas.molar_mass >= filter.min && gas.molar_mass <= filter.max)
    : GASES
  return { cards, source: 'mock' }
}

function mockFeed(gasId?: number, next?: boolean): { card: Gas | null; source: 'mock' } {
  const card = next
    ? GASES.find(gas => gas.id > (gasId ?? 0)) ?? GASES[0]
    : gasId == null ? GASES[0] : GASES.find(gas => gas.id === gasId)
  return { card: card ?? null, source: 'mock' }
}

export const loadGasCatalog = createAsyncThunk<
  { cards: Gas[]; source: GasSource },
  { filter: MassRange | null; guest: boolean },
  ThunkConfig
>('gases/catalog', async ({ filter, guest }, { rejectWithValue }) => {
  if (isPagesDemo) return mockCatalog(filter)
  try {
    const cards = await GasesService.listGases({ molarMassMin: filter?.min, molarMassMax: filter?.max })
    return { cards, source: 'api' }
  } catch (error) {
    if (!usingMocks(error, guest)) return rejectWithValue(apiMessage(error))
    return mockCatalog(filter)
  }
})

export const loadGasFeed = createAsyncThunk<
  { card: Gas | null; source: GasSource },
  { gasId?: number; next?: boolean; guest: boolean },
  ThunkConfig
>('gases/feed', async ({ gasId, next, guest }, { rejectWithValue }) => {
  if (isPagesDemo) return mockFeed(gasId, next)
  try {
    const { likes, ...gas } = await GasesService.getGasFeed({ gasId, next })
    return { card: { ...gas, likes_count: likes }, source: 'api' }
  } catch (error) {
    if (apiStatus(error) === 404) return { card: null, source: 'api' }
    if (!usingMocks(error, guest)) return rejectWithValue(apiMessage(error))
    return mockFeed(gasId, next)
  }
})

export const loadGasDraft = createAsyncThunk<GasCard | null, void, ThunkConfig>(
  'gases/getDraft', async (_, { rejectWithValue }) => {
    try {
      return await GasesService.getGasDraft()
    } catch (error) {
      return apiStatus(error) === 404 ? null : rejectWithValue(apiMessage(error))
    }
  },
)

export const saveGasDraft = createAsyncThunk<
  GasCard, { name: string; image?: File; video?: File }, ThunkConfig
>('gases/saveDraft', async (formData, { rejectWithValue }) => {
  try {
    return await GasesService.saveGasDraft({ formData })
  } catch (error) {
    return rejectWithValue(apiMessage(error))
  }
})

export const publishGas = createAsyncThunk<GasCard, { gasId: number; publication: GasPublication }, ThunkConfig>(
  'gases/publish', async ({ gasId, publication }, { rejectWithValue }) => {
    try {
      return await GasesService.publishGas({ gasId, requestBody: publication })
    } catch (error) {
      return rejectWithValue(apiMessage(error))
    }
  },
)

export const deleteGas = createAsyncThunk<number, number, ThunkConfig>(
  'gases/delete', async (gasId, { rejectWithValue }) => {
    try {
      await GasesService.deleteGas({ gasId })
      return gasId
    } catch (error) {
      return rejectWithValue(apiMessage(error))
    }
  },
)

export const setGasLike = createAsyncThunk<void, { gasId: number; liked: 0 | 1 }, ThunkConfig>(
  'gases/like', async ({ gasId, liked }, { rejectWithValue }) => {
    try {
      await GasesService.setGasLike({ gasId, liked })
    } catch (error) {
      return rejectWithValue(apiMessage(error))
    }
  },
)

interface GasState {
  filter: MassRange | null
  filterInput: MassRange | null
  bounds: MassRange | null
  catalog: { cards: Gas[]; source: GasSource; requestId: string; error: string }
  feed: { card: Gas | null; source: GasSource; requestId: string; error: string }
  pending: number
}

const initialGasState: GasState = {
  filter: null,
  filterInput: null,
  bounds: null,
  catalog: { cards: [], source: 'api', requestId: '', error: '' },
  feed: { card: null, source: 'api', requestId: '', error: '' },
  pending: 0,
}

const auth = createSlice({
  name: 'auth',
  initialState: { user: null as GasUser | null, busy: false },
  reducers: {
    authStarted: state => { state.busy = true },
    authSettled: state => { state.busy = false },
    signedIn: (state, action: PayloadAction<GasUser>) => { state.user = action.payload },
    signedOut: state => { state.user = null },
  },
})

const gases = createSlice({
  name: 'gases',
  initialState: initialGasState,
  reducers: {
    changeMassFilter: (state, action: PayloadAction<MassRange>) => { state.filterInput = action.payload },
    applyMassFilter: (state, action: PayloadAction<MassRange>) => { state.filter = action.payload },
  },
  extraReducers: builder => {
    builder
      .addCase(auth.actions.signedOut, state => {
        state.filter = null
        state.filterInput = null
        state.bounds = null
      })
      .addCase(loadGasCatalog.pending, (state, action) => {
        state.catalog.requestId = action.meta.requestId
        state.catalog.error = ''
      })
      .addCase(loadGasCatalog.fulfilled, (state, action) => {
        if (state.catalog.requestId !== action.meta.requestId) return
        Object.assign(state.catalog, action.payload)
        if (!action.meta.arg.filter) {
          const values = action.payload.cards.flatMap(card => card.molar_mass == null ? [] : [card.molar_mass])
          state.bounds = values.length ? {
            min: Math.floor(Math.min(...values) * 1000) / 1000,
            max: Math.ceil(Math.max(...values) * 1000) / 1000,
          } : null
        }
      })
      .addCase(loadGasCatalog.rejected, (state, action) => {
        if (state.catalog.requestId !== action.meta.requestId) return
        state.catalog.cards = []
        state.catalog.error = action.payload ?? 'Каталог недоступен'
      })
      .addCase(loadGasFeed.pending, (state, action) => {
        state.feed.requestId = action.meta.requestId
        state.feed.error = ''
      })
      .addCase(loadGasFeed.fulfilled, (state, action) => {
        if (state.feed.requestId === action.meta.requestId) Object.assign(state.feed, action.payload)
      })
      .addCase(loadGasFeed.rejected, (state, action) => {
        if (state.feed.requestId !== action.meta.requestId) return
        state.feed.card = null
        state.feed.error = action.payload ?? 'Лента недоступна'
      })
      .addCase(deleteGas.fulfilled, (state, action) => {
        state.catalog.cards = state.catalog.cards.filter(card => card.id !== action.payload)
      })
      .addMatcher(isPending(), state => { state.pending++ })
      .addMatcher(isAnyOf(isFulfilled(), isRejected()), state => {
        state.pending = Math.max(0, state.pending - 1)
      })
  },
})

export const { changeMassFilter, applyMassFilter } = gases.actions
export const { authStarted, authSettled, signedIn, signedOut } = auth.actions
export const store = configureStore({ reducer: { auth: auth.reducer, gases: gases.reducer } })
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
