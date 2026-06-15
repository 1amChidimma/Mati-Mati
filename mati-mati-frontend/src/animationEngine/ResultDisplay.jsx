import React, { forwardRef } from 'react';

const ResultDisplay = forwardRef(({ equation, answer }, ref) => {
    if (answer === null || answer === undefined) return null;

    return (
        <div ref={ref} className="flex flex-col items-center gap-4 p-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl text-white shadow-lg opacity-0" style={{ minWidth: '200px' }}>
            <div className="text-lg sm:text-xl font-semibold tracking-wide">{equation}</div>
            <div className="text-4xl sm:text-6xl font-bold" style={{ animation: 'pulse 0.6s ease-out' }}>
                {answer}
            </div>
        </div>
    );
});

ResultDisplay.displayName = 'ResultDisplay';
export default ResultDisplay;
