import React, { useState, useEffect } from 'react';
import { Color } from '../types';

interface PaletteDisplayProps {
    colors: Color[];
}

interface ColorCardProps {
    color: Color;
    index: number;
}

const ClipboardIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC<{className?: string}> = ({className}) => (
     <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);


const ColorCard: React.FC<ColorCardProps> = ({ color, index }) => {
    const [copied, setCopied] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Stagger the animation start time
        const timer = setTimeout(() => {
            setIsVisible(true);
        }, index * 100); // 100ms delay per card

        return () => clearTimeout(timer);
    }, [index]);

    const handleCopy = () => {
        navigator.clipboard.writeText(color.hex);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`flex-1 min-w-[120px] group transition-all duration-500 ease-out ${isVisible ? 'opacity-100 transform scale-100' : 'opacity-0 transform scale-95'}`}>
            <div
                className="h-48 md:h-64 rounded-t-lg transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-xl"
                style={{ backgroundColor: color.hex }}
            ></div>
            <div className="bg-white p-4 rounded-b-lg shadow-sm">
                <p className="font-semibold text-slate-800 truncate">{color.name}</p>
                <div className="flex justify-between items-center mt-1">
                    <p className="text-slate-500 font-mono text-sm">{color.hex}</p>
                    <button
                        onClick={handleCopy}
                        className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                        aria-label={`Copy hex code ${color.hex}`}
                    >
                        {copied ? <CheckIcon className="h-5 w-5 text-green-500" /> : <ClipboardIcon className="h-5 w-5" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

const PaletteDisplay: React.FC<PaletteDisplayProps> = ({ colors }) => {
    return (
        <div className="w-full mt-8">
            <div className="flex flex-col md:flex-row gap-4">
                {colors.map((color, index) => (
                    <ColorCard key={`${color.hex}-${index}`} color={color} index={index} />
                ))}
            </div>
        </div>
    );
};

export default PaletteDisplay;