import React, { forwardRef } from 'react';

const Ball = forwardRef(({ number, size = '50px' }, ref) => {
    return (
        <div
            ref={ref}
            data-ball="true"
            className="flex items-center justify-center rounded-full bg-gradient-to-br from-blue-400 via-blue-500 to-purple-600 shadow-lg hover:scale-110 transition-transform cursor-pointer opacity-100 scale-100"
            style={{
                width: size,
                height: size,
                minWidth: size,
                minHeight: size
            }}
        >
            {number !== null && number !== undefined && (
                <span className="font-bold text-white text-center" style={{ fontSize: `clamp(12px, 2vw, ${parseInt(size) * 0.4}px)` }}>
                    {number}
                </span>
            )}
        </div>
    );
});

Ball.displayName = 'Ball';
export default Ball;
