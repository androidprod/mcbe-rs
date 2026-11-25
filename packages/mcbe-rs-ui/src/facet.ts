import { useEffect, useState } from "react";

export interface Facet<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(listener: (value: T) => void): () => void;
}

export function createFacet<T>(initialValue: T): Facet<T> {
  let current = initialValue;
  const listeners = new Set<(value: T) => void>();

  return {
    get() {
      return current;
    },
    set(next) {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      if (Object.is(current, resolved)) return;
      current = resolved;
      for (const listener of listeners) {
        listener(current);
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function useFacetValue<T>(facet: Facet<T>): T {
  const [value, setValue] = useState<T>(() => facet.get());

  useEffect(() => {
    setValue(facet.get());
    return facet.subscribe(setValue);
  }, [facet]);

  return value;
}
