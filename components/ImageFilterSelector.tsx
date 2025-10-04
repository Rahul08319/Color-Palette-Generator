import React from 'react';
import { FilterType } from '../types';

interface ImageFilterSelectorProps {
    currentFilter: FilterType;
    onFilterChange: (filter: FilterType) => void;
}

const ImageFilterSelector: React.FC<ImageFilterSelectorProps> = ({ currentFilter, onFilterChange }) => {
    const filters: { value: FilterType; label: string }[] = [
        { value: 'none', label: 'No Filter' },
        { value: 'grayscale', label: 'Grayscale' },
        { value: 'sepia', label: 'Sepia' },
        { value: 'invert', label: 'Invert' },
    ];

    return (
        <div className="mt-4 w-full max-w-xs mx-auto animate-fade-in">
            <label htmlFor="image-filter" className="block text-sm font-medium text-slate-700 text-center mb-2">
                Apply a Visual Filter
            </label>
            <select
                id="image-filter"
                name="image-filter"
                value={currentFilter}
                onChange={(e) => onFilterChange(e.target.value as FilterType)}
                className="block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm"
            >
                {filters.map((filter) => (
                    <option key={filter.value} value={filter.value}>
                        {filter.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default ImageFilterSelector;