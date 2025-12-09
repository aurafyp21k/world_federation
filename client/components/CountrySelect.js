import { useState, useRef, useEffect } from 'react';
import { countries } from '../lib/countries';
import { FiChevronDown, FiSearch, FiX } from 'react-icons/fi';

export default function CountrySelect({ value, onChange, className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Filter countries based on search query
  const filteredCountries = countries.filter(country => {
    const query = searchQuery.toLowerCase();
    return (
      country.name.toLowerCase().includes(query) ||
      country.code.includes(query) ||
      country.name.toLowerCase().startsWith(query)
    );
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (country) => {
    onChange(country.name);
    setIsOpen(false);
    setSearchQuery('');
  };

  const selectedCountry = countries.find(c => c.name === value);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
          }
        }}
        className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent flex items-center justify-between cursor-pointer touch-manipulation"
      >
        <span className="text-left truncate text-gray-900 dark:text-white">
          {selectedCountry ? (
            <span className="text-gray-900 dark:text-white">{selectedCountry.flag} {selectedCountry.name} ({selectedCountry.code})</span>
          ) : (
            <span className="text-gray-500 dark:text-gray-400">Select a country</span>
          )}
        </span>
        <FiChevronDown className={`ml-2 flex-shrink-0 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-80 overflow-hidden">
          {/* Search Input */}
          <div className="p-2 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country..."
                className="w-full pl-10 pr-8 py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <FiX />
                </button>
              )}
            </div>
          </div>

          {/* Country List */}
          <div className="overflow-y-auto max-h-64">
            {filteredCountries.length === 0 ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                No countries found
              </div>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = country.name === value;
                const query = searchQuery.toLowerCase();
                const nameParts = country.name.split(new RegExp(`(${query})`, 'gi'));
                
                return (
                  <button
                    key={country.name}
                    type="button"
                    onClick={() => handleSelect(country)}
                    className={`w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2 text-gray-900 dark:text-white ${
                      isSelected ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : ''
                    }`}
                  >
                    <span className="text-xl">{country.flag}</span>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {searchQuery ? (
                          nameParts.map((part, i) => 
                            part.toLowerCase() === query ? (
                              <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 text-gray-900 dark:text-white">{part}</mark>
                            ) : (
                              <span className="text-gray-900 dark:text-white">{part}</span>
                            )
                          )
                        ) : (
                          <span className="text-gray-900 dark:text-white">{country.name}</span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{country.code}</div>
                    </div>
                    {isSelected && (
                      <span className="text-primary-600 dark:text-primary-400">✓</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

