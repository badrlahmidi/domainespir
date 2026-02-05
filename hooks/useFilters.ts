import { useState, useMemo } from 'react';

interface UseFiltersConfig<T> {
  items: T[];
  filters: {
    [key: string]: {
      value: any;
      predicate: (item: T, value: any) => boolean;
    };
  };
  sortFn?: (a: T, b: T) => number;
}

interface UseFiltersReturn<T, F> {
  filteredItems: T[];
  filters: F;
  setFilter: <K extends keyof F>(key: K, value: F[K]) => void;
  resetFilters: () => void;
}

/**
 * Hook personnalisé pour gérer le filtrage et le tri de listes
 *
 * @example
 * const { filteredItems, filters, setFilter } = useFilters({
 *   items: orders,
 *   filters: {
 *     status: { value: 'all', predicate: (order, value) => value === 'all' || order.status === value },
 *     client: { value: '', predicate: (order, value) => value === '' || order.clientName.includes(value) }
 *   },
 *   sortFn: (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
 * });
 */
export function useFilters<T, F extends Record<string, any>>(
  config: UseFiltersConfig<T>
): UseFiltersReturn<T, F> {
  // Créer l'état initial des filtres à partir de la config
  const initialFilters = Object.keys(config.filters).reduce((acc, key) => {
    (acc as Record<string, any>)[key] = config.filters[key].value;
    return acc;
  }, {} as F);

  const [filters, setFilters] = useState<F>(initialFilters);

  // Fonction pour mettre à jour un filtre spécifique
  const setFilter = <K extends keyof F>(key: K, value: F[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Fonction pour réinitialiser tous les filtres
  const resetFilters = () => {
    setFilters(initialFilters);
  };

  // Appliquer les filtres et le tri avec useMemo pour optimisation
  const filteredItems = useMemo(() => {
    let result = [...config.items];

    // Appliquer chaque filtre
    Object.keys(config.filters).forEach(key => {
      const filterConfig = config.filters[key];
      const filterValue = filters[key as keyof F];
      result = result.filter(item => filterConfig.predicate(item, filterValue));
    });

    // Appliquer le tri si fourni
    if (config.sortFn) {
      result.sort(config.sortFn);
    }

    return result;
  }, [config.items, filters, config.filters, config.sortFn]);

  return {
    filteredItems,
    filters,
    setFilter,
    resetFilters,
  };
}
