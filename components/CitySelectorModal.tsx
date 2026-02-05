import React, { useEffect, useMemo, useState } from 'react';
import { XMarkIcon, CheckIcon, SearchIcon } from './icons/Icons';

interface CitySelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  allCities: string[];
  selected: string[];
  onApply: (next: string[]) => void;
  title?: string;
}

const sectionsFromCities = (cities: string[]) => {
  // Group by first letter for quick navigation
  const map: Record<string, string[]> = {};
  cities.forEach(c => {
    const k = (c[0] || '#').toUpperCase();
    if (!map[k]) map[k] = [];
    map[k].push(c);
  });
  Object.values(map).forEach(list => list.sort());
  return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
};

const CitySelectorModal: React.FC<CitySelectorModalProps> = ({
  isOpen,
  onClose,
  allCities,
  selected,
  onApply,
  title = 'Sélectionner les villes',
}) => {
  const [query, setQuery] = useState('');
  const [temp, setTemp] = useState<string[]>(selected);

  useEffect(() => {
    if (isOpen) {
      setTemp(selected);
      setQuery('');
    }
  }, [isOpen, selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCities;
    return allCities.filter(c => c.toLowerCase().includes(q));
  }, [query, allCities]);

  const sections = useMemo(() => sectionsFromCities(filtered), [filtered]);

  const toggle = (city: string) => {
    setTemp(prev =>
      prev.includes(city) ? prev.filter(x => x !== city) : [...prev, city]
    );
  };

  const selectAll = () => setTemp([...filtered]);
  const clearAll = () => setTemp([]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-5xl w-[90vw] h-[80vh] grid grid-rows-[auto,1fr,auto]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {temp.length}/{allCities.length} sélectionnées
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-[260px,1fr,140px] gap-4 p-4 overflow-hidden">
          {/* Tools */}
          <div className="space-y-3">
            <div className="relative">
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Rechercher une ville..."
                className="w-full pl-3 pr-8 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-1 focus:ring-lime-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={selectAll}
                className="flex-1 px-3 py-2 text-xs bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300 rounded border border-lime-300"
              >
                Tout
              </button>
              <button
                onClick={clearAll}
                className="flex-1 px-3 py-2 text-xs bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded border border-gray-300"
              >
                Aucun
              </button>
            </div>
            <div className="hidden md:block text-xs text-gray-500 dark:text-gray-400">
              Astuce: tapez pour filtrer, puis "Tout" pour sélectionner
              rapidement une région filtrée.
            </div>
          </div>

          {/* List */}
          <div className="overflow-auto rounded border border-gray-200 dark:border-gray-700">
            {sections.map(([letter, list]) => (
              <div
                key={letter}
                className="border-b last:border-0 border-gray-200 dark:border-gray-700"
              >
                <div className="sticky top-0 bg-gray-50 dark:bg-gray-700/60 backdrop-blur px-3 py-1 text-xs font-semibold text-gray-600 dark:text-gray-200">
                  {letter}
                </div>
                <ul>
                  {list.map(city => (
                    <li
                      key={city}
                      className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <label className="flex items-center gap-3 text-sm text-gray-900 dark:text-gray-100">
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-lime-600 rounded border-gray-300 focus:ring-lime-500"
                          checked={temp.includes(city)}
                          onChange={() => toggle(city)}
                        />
                        <span className="truncate">{city}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {sections.length === 0 && (
              <div className="p-6 text-sm text-gray-500 dark:text-gray-400">
                Aucun résultat
              </div>
            )}
          </div>

          {/* Selected Pill List */}
          <div className="hidden md:flex md:flex-col gap-2 overflow-auto">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Sélection
            </div>
            <div className="flex flex-wrap gap-2">
              {temp.map(city => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300 text-xs"
                >
                  {city}
                  <button
                    onClick={() => toggle(city)}
                    className="text-lime-800/70 hover:text-lime-900"
                  >
                    ×
                  </button>
                </span>
              ))}
              {temp.length === 0 && (
                <div className="text-xs text-gray-500">
                  Aucune ville sélectionnée
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40">
          <div className="text-xs text-gray-500 dark:text-gray-300">
            {temp.length} sélectionnée(s)
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800"
            >
              Fermer
            </button>
            <button
              onClick={() => {
                onApply(temp);
                onClose();
              }}
              className="px-5 py-2 rounded-lg bg-lime-600 hover:bg-lime-700 text-white font-medium flex items-center gap-2"
            >
              <CheckIcon className="h-4 w-4" />
              Appliquer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitySelectorModal;
