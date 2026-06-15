import React, { forwardRef } from 'react';
import Ball from './Ball';

const BallGroup = forwardRef(({ balls, ballSize = '50px' }, ref) => {
    return (
        <div
            ref={ref}
            className="flex flex-wrap justify-center items-center gap-2 p-4 bg-transparent backdrop-blur-md rounded-lg"
        >
            {balls.map((number, idx) => (
                <Ball
                    key={idx}
                    number={number}
                    size={ballSize}
                />
            ))}
        </div>
    );
});

BallGroup.displayName = 'BallGroup';
export default BallGroup;
