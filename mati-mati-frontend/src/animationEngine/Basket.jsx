import React, { forwardRef } from 'react';
import Ball from './Ball';

const Basket = forwardRef(({ balls, ballSize = '40px', label }, ref) => {
    return (
        <div ref={ref} className="basket-item flex flex-col items-center gap-3 opacity-100">
            <div
                className="flex flex-col items-center gap-2 p-5 border-4 border-blue-500 rounded-lg bg-blue-50"
                style={{ minWidth: '120px' }}
            >
                {balls.map((number, idx) => (
                    <Ball key={idx} number={number} size={ballSize} />
                ))}
            </div>
            {label && <div className="font-bold text-base text-blue-600">{label}</div>}
        </div>
    );
});

Basket.displayName = 'Basket';
export default Basket;