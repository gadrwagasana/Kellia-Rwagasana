import type { Listing } from '../features/listings';

export interface FilterState {
  query: string;
  savedOnly: boolean;
}

export interface State {
  listings: Listing[];
  loading: boolean;
  filter: FilterState;
  saved: number[];
}

export type Action =
  | { type: 'SET_LISTINGS'; payload: Listing[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_FILTER'; payload: Partial<FilterState> }
  | { type: 'TOGGLE_FAVORITE'; payload: number }
  | { type: 'RESET' };
