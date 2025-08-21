import { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';

function SearchInput({
  placeholder = 'Search...',
  value = '',
  onChange,
  onSearch,
  className = '',
  debounceTime = 300,
  showClearButton = true,
  autoFocus = false,
}) {
  const [searchTerm, setSearchTerm] = useState(value);
  const inputRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Set initial value if provided
  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  // Set focus if autoFocus is true
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Handle input change with debounce
  const handleChange = (e) => {
    const newValue = e.target.value;
    setSearchTerm(newValue);

    // Call onChange immediately if provided
    if (onChange) {
      onChange(newValue);
    }

    // Debounce the search function
    if (onSearch) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        onSearch(newValue);
      }, debounceTime);
    }
  };

  // Handle search on Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && onSearch) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      onSearch(searchTerm);
    }
  };

  // Clear search input
  const handleClear = () => {
    setSearchTerm('');
    if (onChange) {
      onChange('');
    }
    if (onSearch) {
      onSearch('');
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className={`relative rounded-md shadow-sm ${className}`}>
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
      </div>
      <input
        ref={inputRef}
        type="text"
        value={searchTerm}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="block w-full rounded-md border-0 py-1.5 pl-10 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
        placeholder={placeholder}
      />
      {showClearButton && searchTerm && (
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          <button
            type="button"
            onClick={handleClear}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default SearchInput;