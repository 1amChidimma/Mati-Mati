import { useState, useRef } from 'react';

const INITIAL_STATE = {
    leftGroup: [],
    rightGroup: [],
    centerGroup: [],
    baskets: [],
    operator: null,
    result: null,
    currentStep: 0,
    totalSteps: 0,
    isAnimating: false,
    equation: null
};

export const useAnimationState = () => {
    const [state, setState] = useState(INITIAL_STATE);
    // Mirror of state that's always current — lets StepExecutor read live values
    const stateRef = useRef(INITIAL_STATE);

    const updateState = (updates) => {
        setState(prev => {
            const next = { ...prev, ...updates };
            stateRef.current = next; // keep ref in sync
            return next;
        });
    };

    const reset = () => {
        stateRef.current = INITIAL_STATE;
        setState(INITIAL_STATE);
    };

    return { state, stateRef, updateState, reset };
};