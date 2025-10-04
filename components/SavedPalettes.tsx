import React, { useState, useRef, useEffect } from 'react';
import { SavedPalette, Color } from '../types';

interface SavedPalettesProps {
    palettes: SavedPalette[];
    highlightedId: number | null;
    onLoad: (colors: Color[]) => void;
    onDelete: (id: number) => void;
    onUpdate: (id: number, newName: string) => void;
}

const TrashIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const EditIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);


const SavedPaletteCard: React.FC<{ palette: SavedPalette; isHighlighted: boolean; onLoad: (colors: Color[]) => void; onDelete: (id: number) => void; onUpdate: (id: number, newName: string) => void; }> = ({ palette, isHighlighted, onLoad, onDelete, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(palette.name);
    const inputRef = useRef<HTMLInputElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isEditing]);

    useEffect(() => {
        if (isHighlighted && cardRef.current) {
            cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }, [isHighlighted]);


    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this palette? This action cannot be undone.')) {
            onDelete(palette.id);
        }
    };

    const handleNameUpdate = () => {
        if (name.trim() !== '' && name.trim() !== palette.name) {
            onUpdate(palette.id, name.trim());
        }
        setIsEditing(false);
    };
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleNameUpdate();
        } else if (e.key === 'Escape') {
            setName(palette.name);
            setIsEditing(false);
        }
    };

    return (
        <div
            ref={cardRef}
            className={`relative group bg-white p-4 rounded-lg shadow-md flex flex-col justify-between transition-all duration-200 transform hover:scale-105 hover:shadow-xl ${
                isHighlighted ? 'border-transparent ring-2 ring-indigo-500' : 'border border-slate-200'
            }`}
        >
            {/* Tooltip for color preview on hover */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-max p-2 bg-slate-800 rounded-md shadow-lg
                            flex items-center gap-2 transition-all duration-200 ease-in-out z-10
                            opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:-top-14"
            >
                {palette.colors.map(color => (
                    <div
                        key={`tooltip-${color.hex}`}
                        className="h-6 w-6 rounded-full ring-2 ring-white/50"
                        style={{ backgroundColor: color.hex }}
                        title={`${color.name} (${color.hex})`}
                    />
                ))}
                 {/* Tooltip Arrow */}
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-slate-800"></div>
            </div>


            <div 
                className="cursor-pointer flex-grow" 
                onClick={() => !isEditing && onLoad(palette.colors)}
                aria-label={`Load palette saved on ${new Date(palette.createdAt).toLocaleString()}`}
            >
                <div className="flex -space-x-2 overflow-hidden mb-4">
                    {palette.colors.map((color) => (
                        <div
                            key={color.hex}
                            className="inline-block h-10 w-10 rounded-full ring-2 ring-white"
                            style={{ backgroundColor: color.hex }}
                            title={`${color.name} (${color.hex})`}
                        ></div>
                    ))}
                </div>
                {isEditing ? (
                     <input
                        ref={inputRef}
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onBlur={handleNameUpdate}
                        onKeyDown={handleKeyDown}
                        className="text-lg font-semibold text-slate-800 w-full p-1 -ml-1 border-2 border-indigo-300 rounded-md"
                    />
                ) : (
                    <p className="text-lg font-semibold text-slate-800 truncate" title={palette.name}>
                        {palette.name}
                    </p>
                )}
               
                <p className="text-sm text-slate-500 mt-1">
                    {/* FIX: Corrected typo from toLocaleDateDateString to toLocaleDateString */}
                    Saved on {new Date(palette.createdAt).toLocaleDateString()}
                </p>
            </div>
            <div className="mt-4 flex justify-end items-center gap-2">
                 <button 
                    onClick={() => setIsEditing(true)}
                    className="p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    aria-label="Edit palette name"
                    hidden={isEditing}
                >
                    <EditIcon className="h-5 w-5" />
                </button>
                <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(); }}
                    className="p-2 rounded-full text-slate-400 hover:bg-red-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                    aria-label="Delete saved palette"
                >
                    <TrashIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};


const SavedPalettes: React.FC<SavedPalettesProps> = ({ palettes, highlightedId, onLoad, onDelete, onUpdate }) => {
    if (!palettes || palettes.length === 0) {
        return (
            <div className="mt-12 text-center">
                <h2 className="text-2xl font-bold text-slate-700 mb-4">Saved Palettes</h2>
                <p className="text-slate-500 bg-slate-100 p-4 rounded-lg">You have no saved palettes yet. Generate one and click "Save" to keep it here!</p>
            </div>
        );
    }
    
    // Sort palettes by most recent first
    const sortedPalettes = [...palettes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return (
        <div className="w-full mt-12">
            <h2 className="text-2xl font-bold text-slate-700 text-center mb-6">Saved Palettes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedPalettes.map(palette => (
                    <SavedPaletteCard 
                        key={palette.id}
                        palette={palette}
                        isHighlighted={palette.id === highlightedId}
                        onLoad={onLoad}
                        onDelete={onDelete}
                        onUpdate={onUpdate}
                    />
                ))}
            </div>
        </div>
    );
};

export default SavedPalettes;