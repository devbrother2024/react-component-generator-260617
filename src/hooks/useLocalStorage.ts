import { useState, useCallback } from 'react';

type StorageArea = 'local' | 'session';

interface UseStorageOptions<T> {
  storage?: StorageArea;
  reviver?: (raw: unknown) => T;
}

function getStorage(area: StorageArea): Storage | null {
  try {
    return area === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function useStorage<T>(
  key: string,
  defaultValue: T,
  options: UseStorageOptions<T> = {},
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const { storage: area = 'local', reviver } = options;

  const [state, setState] = useState<T>(() => {
    const store = getStorage(area);
    if (!store) return defaultValue;
    try {
      const raw = store.getItem(key);
      if (raw === null) return defaultValue;
      const parsed: unknown = JSON.parse(raw);
      return reviver ? reviver(parsed) : (parsed as T);
    } catch {
      return defaultValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = typeof value === 'function'
          ? (value as (prev: T) => T)(prev)
          : value;
        try {
          getStorage(area)?.setItem(key, JSON.stringify(next));
        } catch {
          // QuotaExceededError 등 — 상태는 유지하되 스토리지 기록만 실패
        }
        return next;
      });
    },
    [key, area],
  );

  const removeValue = useCallback(() => {
    setState(defaultValue);
    try {
      getStorage(area)?.removeItem(key);
    } catch {
      // ignore
    }
  // defaultValue는 상수로 넘어오므로 의도적으로 deps 생략
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, area]);

  return [state, setValue, removeValue];
}
