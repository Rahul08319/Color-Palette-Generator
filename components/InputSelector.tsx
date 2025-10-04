
import React from 'react';
import { InputType } from '../types';

interface InputSelectorProps {
    selectedType: InputType;
    onSelectType: (type: InputType) => void;
}

const InputSelector: React.FC<InputSelectorProps> = ({ selectedType, onSelectType }) => {
    const buttonClasses = (type: InputType) =>
        `w-1/2 py-3 px-4 text-center font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
            selectedType === type
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-slate-700 hover:bg-slate-100'
        }`;

    return (
        <div className="flex bg-slate-200 p-1 rounded-lg max-w-xs mx-auto">
            <button
                onClick={() => onSelectType('mood')}
                className={buttonClasses('mood')}
                aria-pressed={selectedType === 'mood'}
            >
                Mood
            </button>
            <button
                onClick={() => onSelectType('image')}
                className={buttonClasses('image')}
                aria-pressed={selectedType === 'image'}
            >
                Image
            </button>
        </div>
    );
};

export default InputSelector;
