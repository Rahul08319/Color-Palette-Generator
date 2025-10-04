
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="text-center p-4 sm:p-6">
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 tracking-tight">
                Color Palette Generator <span role="img" aria-label="artist palette">🎨</span>
            </h1>
            <p className="mt-3 text-lg text-slate-600 max-w-2xl mx-auto">
                Instantly create beautiful color schemes from a mood or an image. Your next design inspiration is just a click away.
            </p>
        </header>
    );
};

export default Header;
