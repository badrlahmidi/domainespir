import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDownIcon, CheckIcon, XMarkIcon } from './icons/Icons';

interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  selectedOptions: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  enableSelectAll?: boolean;
  searchable?: boolean;
  maxHeight?: number;
}

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  label,
  options,
  selectedOptions,
  onChange,
  placeholder,
  enableSelectAll = true,
  searchable = true,
  maxHeight = 240,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleToggle = () => setIsOpen(!isOpen);

  const handleOptionChange = (option: string) => {
    const newSelectedOptions = selectedOptions.includes(option)
      ? selectedOptions.filter(item => item !== option)
      : [...selectedOptions, option];
    onChange(newSelectedOptions);
  };

  const handleSelectAll = () => {
    onChange([...options]);
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(o => o.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const summary =
    selectedOptions.length > 0
      ? `${selectedOptions.length}/${options.length} sélectionné(s)`
      : placeholder || `Sélectionner ${label.toLowerCase()}`;

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </label>
      <button
        type="button"
        onClick={handleToggle}
        className="mt-1 flex justify-between items-center w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-lime-500 focus:border-lime-500"
      >
        <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
          {summary}
        </span>
        <ChevronDownIcon
          className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute z-20 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg"
          style={{ maxHeight, overflow: 'hidden' }}
        >
          {/* Toolbar */}
          <div className="p-2 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
            {searchable && (
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={`Rechercher ${label.toLowerCase()}...`}
                className="flex-1 px-2 py-1 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-1 focus:ring-lime-500"
              />
            )}
            {enableSelectAll && (
              <>
                <button
                  onClick={handleSelectAll}
                  className="px-2 py-1 text-xs bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300 rounded border border-lime-300"
                >
                  Tout
                </button>
                <button
                  onClick={handleClearAll}
                  className="px-2 py-1 text-xs bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded border border-gray-300"
                >
                  Aucun
                </button>
              </>
            )}
          </div>

          {/* List */}
          <div
            className="overflow-y-auto"
            style={{ maxHeight: maxHeight - 48 }}
          >
            <ul className="py-1">
              {filteredOptions.map(option => (
                <li
                  key={option}
                  className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                >
                  <label className="flex items-center w-full text-sm font-medium text-gray-900 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={selectedOptions.includes(option)}
                      onChange={() => handleOptionChange(option)}
                      className="h-4 w-4 text-lime-600 border-gray-300 rounded focus:ring-lime-500"
                    />
                    <span className="ml-3 truncate">{option}</span>
                  </label>
                </li>
              ))}
              {filteredOptions.length === 0 && (
                <li className="px-3 py-3 text-sm text-gray-500 dark:text-gray-400">
                  Aucun résultat
                </li>
              )}
            </ul>
          </div>

          {/* Footer Summary */}
          <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-between">
            <span>{selectedOptions.length} sélectionné(s)</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-1 text-lime-700 dark:text-lime-300"
              >
                <CheckIcon className="h-4 w-4" /> Ok
              </button>
              <button
                onClick={() => {
                  handleClearAll();
                  setIsOpen(false);
                }}
                className="flex items-center gap-1 text-red-600"
              >
                <XMarkIcon className="h-4 w-4" /> Effacer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelectDropdown;
