import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import Constants from 'expo-constants';
import { MoversPayload } from '@app-types/index';
import { mockMoversPayload } from '@services/mockData';

type State = {
  payload: MoversPayload | null;
  loading: boolean;
  error: string | null;
};

const FETCH_INTERVAL_MS = 60_000;
const BOOTSTRAP_DELAY_MS = 1_000;

const resolveApiBaseUrl = () => {
  const config = Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined;
  return config?.apiBaseUrl ?? 'http://localhost:4000';
};

const mapError = (err: unknown) => {
  if (axios.isAxiosError(err)) {
    if (err.response) {
      return `API ${err.response.status}: ${err.response.statusText}`;
    }
    if (err.request) {
      return 'Unable to reach backend API';
    }
  }
  return 'Unexpected error fetching movers data';
};

export const useMoversData = () => {
  const [state, setState] = useState<State>({ payload: null, loading: true, error: null });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const apiBaseUrl = useMemo(resolveApiBaseUrl, []);

  const fetchPayload = useCallback(async (useMockFallback = true) => {
    try {
      setState((prev) => ({ ...prev, loading: prev.payload === null }));
      const response = await axios.get<MoversPayload>(`${apiBaseUrl}/api/dashboard`);
      setState({ payload: response.data, loading: false, error: null });
    } catch (err) {
      if (useMockFallback) {
        setState({ payload: mockMoversPayload, loading: false, error: mapError(err) });
      } else {
        setState((prev) => ({ ...prev, loading: false, error: mapError(err) }));
      }
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchPayload();
      intervalRef.current = setInterval(() => fetchPayload(false), FETCH_INTERVAL_MS);
    }, BOOTSTRAP_DELAY_MS);

    return () => {
      clearTimeout(timeout);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchPayload]);

  const refresh = useCallback(async () => {
    await fetchPayload(false);
  }, [fetchPayload]);

  const payload = state.payload ?? mockMoversPayload;

  return {
    payload,
    loading: state.loading,
    error: state.error,
    refresh,
    lastUpdated: payload.timestamp
  };
};
