import React, { useState, useRef } from 'react';
import { FilterType } from '../types';
import Spinner from './Spinner';

interface ImageUploaderProps {
    onImageSelect: (file: File) => void;
    filter: FilterType;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, filter }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [imageUrl, setImageUrl] = useState('');
    const [isFetchingUrl, setIsFetchingUrl] = useState(false);
    const [fetchError, setFetchError] = useState<string | null>(null);

    const filterClasses: { [key in FilterType]: string } = {
        none: '',
        grayscale: 'grayscale',
        sepia: 'sepia',
        invert: 'invert',
    };

    const processFile = (file: File | null) => {
        if (file && file.type.startsWith('image/')) {
            onImageSelect(file);
            // Provide a default name if the file name is empty (can happen with pastes/urls)
            const extension = file.type.split('/')[1] || 'png';
            setFileName(file.name || `pasted-image.${extension}`);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        processFile(file || null);
    };

    const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
    };

    const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files?.[0];
        processFile(file || null);
    };
    
    const handlePaste = (event: React.ClipboardEvent<HTMLLabelElement>) => {
        const items = event.clipboardData?.items;
        if (!items) return;

        for (let i = 0; i < items.length; i++) {
            if (items[i].type.startsWith('image/')) {
                const file = items[i].getAsFile();
                if (file) {
                    processFile(file);
                    break; 
                }
            }
        }
    };
    
    const handleFetchUrl = async () => {
        if (!imageUrl.trim()) return;
        try {
            new URL(imageUrl);
        } catch (_) {
            setFetchError("Please enter a valid URL.");
            return;
        }

        setIsFetchingUrl(true);
        setFetchError(null);

        try {
            const response = await fetch(imageUrl);
            if (!response.ok) {
                throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
            }

            const blob = await response.blob();
            if (!blob.type.startsWith('image/')) {
                throw new Error("The fetched URL did not point to a valid image.");
            }
            
            const urlPath = new URL(imageUrl).pathname;
            const filename = urlPath.substring(urlPath.lastIndexOf('/') + 1) || `image-from-url.${blob.type.split('/')[1] || 'jpg'}`;

            const file = new File([blob], filename, { type: blob.type });
            processFile(file);
            setImageUrl(''); 
        } catch (err) {
            console.error(err);
            let errorMessage = "Could not fetch image. Please check the URL and try again.";
            if (err instanceof TypeError) { 
                errorMessage += " The server might be blocking requests (CORS issue)."
            }
            setFetchError(errorMessage);
        } finally {
            setIsFetchingUrl(false);
        }
    };

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };


    return (
        <div className="w-full">
            <label
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onPaste={handlePaste}
                tabIndex={0}
                className="flex justify-center w-full h-48 px-4 transition bg-white border-2 border-slate-300 border-dashed rounded-md appearance-none cursor-pointer hover:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500"
            >
                {preview ? (
                     <div className="flex flex-col items-center justify-center text-center">
                        <img src={preview} alt="Preview" className={`h-32 object-contain rounded-md transition-all duration-300 ${filterClasses[filter]}`} />
                        <span className="mt-2 text-sm text-slate-600">{fileName}</span>
                    </div>
                ) : (
                    <span className="flex flex-col items-center justify-center space-y-2 text-slate-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <span className="font-medium">
                            Drop an image, paste, or{' '}
                            <span className="text-indigo-600 underline" onClick={(e) => { e.preventDefault(); triggerFileSelect();}}>browse</span>
                        </span>
                        <span className="text-xs text-slate-500">PNG, JPG, WEBP up to 10MB</span>
                    </span>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    name="file_upload"
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleFileChange}
                />
            </label>

            <div className="relative flex py-4 items-center">
                <div className="flex-grow border-t border-slate-300"></div>
                <span className="flex-shrink mx-4 text-slate-500 text-sm font-medium">OR</span>
                <div className="flex-grow border-t border-slate-300"></div>
            </div>

            <div className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                    <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => {
                            setImageUrl(e.target.value);
                            setFetchError(null); 
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handleFetchUrl()}
                        placeholder="Paste an image URL and press Enter"
                        className="flex-grow p-3 border-2 border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                        disabled={isFetchingUrl}
                        aria-label="Image URL"
                    />
                    <button
                        onClick={handleFetchUrl}
                        disabled={isFetchingUrl || !imageUrl.trim()}
                        className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                        {isFetchingUrl ? <Spinner className="animate-spin h-5 w-5 text-white" /> : 'Fetch Image'}
                    </button>
                </div>
                {fetchError && (
                    <p className="text-sm text-red-600">{fetchError}</p>
                )}
            </div>
        </div>
    );
};

export default ImageUploader;