import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './gasStore'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
export const useGasBusy = () => useAppSelector(state => state.gases.pending > 0 || state.auth.busy)
