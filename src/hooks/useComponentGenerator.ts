import { useState, useCallback } from 'react';
import type { GeneratedComponent, Provider } from '../types';
import { useStorage } from './useLocalStorage';
import { STORAGE_KEYS, MAX_STORED_COMPONENTS } from '../constants/storage';

interface UseComponentGeneratorReturn {
  components: GeneratedComponent[];
  isLoading: boolean;
  error: string | null;
  generate: (prompt: string, apiKey: string | undefined, provider: Provider) => Promise<void>;
  removeComponent: (id: string) => void;
  clearAll: () => void;
}

function reviveComponents(raw: unknown): GeneratedComponent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> =>
      item !== null && typeof item === 'object',
    )
    .map((item) => ({
      id: String(item.id ?? ''),
      prompt: String(item.prompt ?? ''),
      code: String(item.code ?? ''),
      createdAt: typeof item.createdAt === 'string'
        ? new Date(item.createdAt)
        : new Date(),
    }))
    .filter((c) => c.id && c.prompt && c.code);
}

const EMPTY_COMPONENTS: GeneratedComponent[] = [];

export function useComponentGenerator(): UseComponentGeneratorReturn {
  const [components, setComponents] = useStorage<GeneratedComponent[]>(
    STORAGE_KEYS.COMPONENTS,
    EMPTY_COMPONENTS,
    { storage: 'local', reviver: reviveComponents },
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (prompt: string, apiKey: string | undefined, provider: Provider) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, ...(apiKey && { apiKey }), provider }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate component');
      }

      const newComponent: GeneratedComponent = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        prompt,
        code: data.code,
        createdAt: new Date(),
      };

      setComponents((prev) => [newComponent, ...prev].slice(0, MAX_STORED_COMPONENTS));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [setComponents]);

  const removeComponent = useCallback((id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
  }, [setComponents]);

  const clearAll = useCallback(() => {
    setComponents(EMPTY_COMPONENTS);
  }, [setComponents]);

  return { components, isLoading, error, generate, removeComponent, clearAll };
}
