"use client";

import { FormEvent, useState } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  suggestions?: string[];
  onSelectSuggestion?: (value: string) => void;
}

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  suggestions = [],
  onSelectSuggestion,
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-xl">
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-300 bg-white p-3 shadow-sm transition-colors duration-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-400 sm:flex-row sm:items-center sm:rounded-full sm:px-5 sm:py-3">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search patients by name"
          className="flex-1 border-none bg-transparent px-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0"
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            // Delay blur handling slightly so click events on suggestions still register
            setTimeout(() => setIsFocused(false), 100);
          }}
        />
        <button
          type="submit"
          className="w-full rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-indigo-700 focus:outline-none sm:w-auto"
        >
          Search
        </button>
      </div>

      {isFocused && suggestions.length > 0 && (
        <ul className="absolute z-10 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white py-2 text-sm shadow-lg">
          {suggestions.map((name) => (
            <li
              key={name}
              className="cursor-pointer px-4 py-2.5 text-slate-800 transition-colors duration-150 hover:bg-indigo-50 hover:text-indigo-700"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(name);
                onSelectSuggestion?.(name);
              }}
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
