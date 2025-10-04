import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Color, InputType, SavedPalette, FilterType } from './types';
import { fileToBase64 } from './utils/fileUtils';
import { generatePaletteFromMood, generatePaletteFromImage } from './services/geminiService';
import { applyFilterAndGetBase64 } from './utils/imageFilterUtils';
import useLocalStorage from './hooks/useLocalStorage';

import Header from './components/Header';
import InputSelector from './components/InputSelector';
import MoodInput from './components/MoodInput';
import ImageUploader from './components/ImageUploader';
import PaletteDisplay from './components/PaletteDisplay';
import Spinner from './components/Spinner';
import ExportPalette from './components/ExportPalette';
import SavedPalettes from './components/SavedPalettes';
import ImageFilterSelector from './components/ImageFilterSelector';

const App: React.FC = () => {
    const [inputType, setInputType] = useState<InputType>('mood');
    const [mood, setMood] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [palette, setPalette] = useState<Color[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [savedPalettes, setSavedPalettes] = useLocalStorage<SavedPalette[]>('saved-palettes', []);
    const [highlightedPaletteId, setHighlightedPaletteId] = useState<number | null>(null);
    const [imageFilter, setImageFilter] = useState<FilterType>('none');

    const isGenerationDisabled = isLoading || (inputType === 'mood' && !mood.trim()) || (inputType === 'image' && !imageFile);

    const handleGenerate = useCallback(async () => {
        if (isGenerationDisabled) return;
        setIsLoading(true);
        setError(null);
        setPalette(null);

        try {
            let result: Color[];
            if (inputType === 'mood') {
                if (!mood.trim()) throw new Error("Mood description cannot be empty.");
                result = await generatePaletteFromMood(mood);
            } else {
                if (!imageFile) throw new Error("Please select an image file.");
                
                let base64Image: string;
                let mimeType: string;

                if (imageFilter !== 'none') {
                    const filteredImage = await applyFilterAndGetBase64(imageFile, imageFilter);
                    base64Image = filteredImage.base64;
                    mimeType = filteredImage.mimeType;
                } else {
                    base64Image = await fileToBase64(imageFile);
                    mimeType = imageFile.type;
                }
                
                result = await generatePaletteFromImage(base64Image, mimeType);
            }
            setPalette(result);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [inputType, mood, imageFile, isGenerationDisabled, imageFilter]);

    const handleSelectType = (type: InputType) => {
      setInputType(type);
      setError(null);
      setPalette(null);
      setMood('');
      setImageFile(null);
      setImageFilter('none');
    };

    const handleImageSelect = (file: File) => {
        setImageFile(file);
        setImageFilter('none'); // Reset filter when a new image is selected
    };

    const handleSavePalette = useCallback(() => {
        if (!palette) return;

        const isAlreadySaved = savedPalettes.some(p => JSON.stringify(p.colors) === JSON.stringify(palette));
        if (isAlreadySaved) return;

        const defaultName = inputType === 'mood' && mood.trim() ? mood : imageFile?.name.split('.')[0] || 'Untitled Palette';
        const name = window.prompt("Enter a name for your palette:", defaultName);

        if (name && name.trim() !== '') {
            const newSavedPalette: SavedPalette = {
                id: Date.now(),
                name: name.trim(),
                colors: palette,
                createdAt: new Date().toISOString(),
            };
            setSavedPalettes(prevPalettes => [newSavedPalette, ...prevPalettes]);
        }
    }, [palette, savedPalettes, inputType, mood, imageFile, setSavedPalettes]);
    
    const handleUpdatePalette = (id: number, newName: string) => {
        setSavedPalettes(prevPalettes => 
            prevPalettes.map(p => p.id === id ? { ...p, name: newName } : p)
        );
    };

    const handleDeletePalette = (id: number) => {
        setSavedPalettes(prevPalettes => prevPalettes.filter(p => p.id !== id));
    };

    const handleLoadPalette = useCallback((colors: Color[]) => {
        setPalette(colors);
        setHighlightedPaletteId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const sortedSavedPalettes = useMemo(() =>
        [...savedPalettes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [savedPalettes]);

    const isCurrentPaletteSaved = palette ? savedPalettes.some(p => JSON.stringify(p.colors) === JSON.stringify(palette)) : false;

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;
            // Ignore shortcuts if user is focused on an input, textarea or select
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
                return;
            }

            const key = event.key.toLowerCase();
            const handledKeys = ['g', 's', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'enter'];
            
            if (!handledKeys.includes(key)) return;

            event.preventDefault();

            if (key === 'g') {
                handleGenerate();
            } else if (key === 's') {
                if (palette && !isCurrentPaletteSaved) {
                    handleSavePalette();
                }
            } else if (key === 'arrowdown' || key === 'arrowright') {
                if (sortedSavedPalettes.length > 0) {
                    const currentIndex = sortedSavedPalettes.findIndex(p => p.id === highlightedPaletteId);
                    const nextIndex = (currentIndex + 1) % sortedSavedPalettes.length;
                    setHighlightedPaletteId(sortedSavedPalettes[nextIndex].id);
                }
            } else if (key === 'arrowup' || key === 'arrowleft') {
                if (sortedSavedPalettes.length > 0) {
                    const currentIndex = sortedSavedPalettes.findIndex(p => p.id === highlightedPaletteId);
                    const prevIndex = currentIndex <= 0 ? sortedSavedPalettes.length - 1 : currentIndex - 1;
                    setHighlightedPaletteId(sortedSavedPalettes[prevIndex].id);
                }
            } else if (key === 'enter' && highlightedPaletteId !== null) {
                const paletteToLoad = sortedSavedPalettes.find(p => p.id === highlightedPaletteId);
                if (paletteToLoad) {
                    handleLoadPalette(paletteToLoad.colors);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleGenerate, palette, handleSavePalette, sortedSavedPalettes, highlightedPaletteId, handleLoadPalette, isCurrentPaletteSaved]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-start py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl w-full">
                <Header />

                <main className="mt-8 bg-white/60 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200">
                    <div className="space-y-6">
                        <InputSelector selectedType={inputType} onSelectType={handleSelectType} />

                        {inputType === 'mood' ? (
                            <MoodInput value={mood} onChange={setMood} />
                        ) : (
                            <>
                                <ImageUploader onImageSelect={handleImageSelect} filter={imageFilter} />
                                {imageFile && (
                                    <ImageFilterSelector 
                                        currentFilter={imageFilter} 
                                        onFilterChange={setImageFilter} 
                                    />
                                )}
                            </>
                        )}

                        <div className="flex justify-center">
                            <button
                                onClick={handleGenerate}
                                disabled={isGenerationDisabled}
                                className="inline-flex items-center justify-center w-full sm:w-auto px-10 py-4 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 transform hover:scale-105 disabled:scale-100"
                            >
                                {isLoading ? <Spinner /> : 'Generate Palette'}
                            </button>
                        </div>
                    </div>
                </main>

                {error && (
                    <div className="mt-6 text-center text-red-600 bg-red-100 p-4 rounded-lg">
                        <p><strong>Oops!</strong> {error}</p>
                    </div>
                )}
                
                {palette && (
                    <div className="mt-10 animate-fade-in">
                         <h2 className="text-2xl font-bold text-slate-700 text-center mb-4">Your Palette</h2>
                         <PaletteDisplay colors={palette} />
                         <div className="flex justify-center items-center mt-8 gap-4 flex-wrap">
                             <button
                                onClick={handleSavePalette}
                                disabled={isCurrentPaletteSaved}
                                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                             >
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill={isCurrentPaletteSaved ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                     <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                 </svg>
                                 {isCurrentPaletteSaved ? 'Saved' : 'Save Palette'}
                             </button>
                             <ExportPalette colors={palette} />
                         </div>
                    </div>
                )}

                 <SavedPalettes 
                    palettes={savedPalettes}
                    highlightedId={highlightedPaletteId}
                    onLoad={handleLoadPalette}
                    onDelete={handleDeletePalette}
                    onUpdate={handleUpdatePalette}
                />

            </div>
        </div>
    );
};

export default App;