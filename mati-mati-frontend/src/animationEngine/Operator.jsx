import React, { forwardRef } from 'react';

const Operator = forwardRef(({ value }, ref) => {
    if (!value) return null;

    const symbolMap = {
        'addition': '+',
        'subtraction': '−',
        'multiplication': '×',
        'division': '÷'
    };

    const symbol = symbolMap[value] || value;

    return (
        <div ref={ref} className="text-4xl sm:text-5xl font-bold text-blue-600 opacity-0 scale-50" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.1)' }}>
            {symbol}
        </div>
    );
});

Operator.displayName = 'Operator';
export default Operator;
