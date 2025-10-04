
import React from 'react';

interface MoodInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

const MoodInput: React.FC<MoodInputProps> = ({ value, onChange, placeholder }) => {
    return (
        <div className="w-full">
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder || "e.g., 'A calm, serene beach at sunset'"}
                className="w-full h-28 p-4 border-2 border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 text-slate-800 placeholder-slate-400"
                aria-label="Describe a mood for color palette generation"
            />
        </div>
    );
};

export default MoodInput;
