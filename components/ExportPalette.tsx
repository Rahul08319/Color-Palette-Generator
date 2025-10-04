import React, { useState, useRef, useEffect } from 'react';
import { Color } from '../types';
import { generateCssContent, generateJsonContent, generateTxtContent, generateAseContent, downloadFile } from '../utils/exportUtils';

interface ExportPaletteProps {
    colors: Color[];
}

const DownloadIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 mr-2"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const ExportPalette: React.FC<ExportPaletteProps> = ({ colors }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const handleExport = (format: 'css' | 'json' | 'txt' | 'ase') => {
        let content: string | Blob;
        let filename: string;
        let mimeType: string | undefined;

        switch (format) {
            case 'css':
                content = generateCssContent(colors);
                filename = 'palette.css';
                mimeType = 'text/css';
                break;
            case 'json':
                content = generateJsonContent(colors);
                filename = 'palette.json';
                mimeType = 'application/json';
                break;
            case 'txt':
                content = generateTxtContent(colors);
                filename = 'palette.txt';
                mimeType = 'text/plain';
                break;
            case 'ase':
                content = generateAseContent(colors);
                filename = 'palette.ase';
                // mimeType is inherent to the blob, not needed here
                break;
        }

        downloadFile(content, filename, mimeType);
        setIsOpen(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 text-base font-medium rounded-full shadow-sm text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                aria-haspopup="true"
                aria-expanded={isOpen}
            >
                <DownloadIcon />
                Export Palette
            </button>

            {isOpen && (
                <div
                    className="origin-top absolute bottom-full mb-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none transition ease-out duration-100 transform opacity-100 scale-100"
                    role="menu"
                    aria-orientation="vertical"
                    aria-labelledby="menu-button"
                >
                    <div className="py-1" role="none">
                        <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); handleExport('css'); }}
                            className="text-slate-700 block px-4 py-2 text-sm hover:bg-slate-100"
                            role="menuitem"
                        >
                            Export as CSS
                        </a>
                        <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); handleExport('json'); }}
                            className="text-slate-700 block px-4 py-2 text-sm hover:bg-slate-100"
                            role="menuitem"
                        >
                            Export as JSON
                        </a>
                         <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); handleExport('ase'); }}
                            className="text-slate-700 block px-4 py-2 text-sm hover:bg-slate-100"
                            role="menuitem"
                        >
                            Export as ASE (Adobe)
                        </a>
                        <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); handleExport('txt'); }}
                            className="text-slate-700 block px-4 py-2 text-sm hover:bg-slate-100"
                            role="menuitem"
                        >
                            Export as Text (.txt)
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExportPalette;