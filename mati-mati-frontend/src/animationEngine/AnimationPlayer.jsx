import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useAnimationState } from './hooks/useAnimationState';
import { StepExecutor } from './StepExecutor';
import BallGroup from './BallGroup';
import Ball from './Ball';
import Operator from './Operator';
import ResultDisplay from './ResultDisplay';
import Basket from './Basket';

const clampSize = (minPx, vw, maxPx) => {
    const vwPx = (window.innerWidth * vw) / 100;
    return `${Math.min(maxPx, Math.max(minPx, vwPx))}px`;
};

const AnimationPlayer = ({ steps = [] }) => {
    const { state, stateRef, updateState, reset } = useAnimationState();
    const [isRunning, setIsRunning] = useState(false);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [gridColumns, setGridColumns] = useState(null);

    const leftGroupRef = useRef(null);
    const rightGroupRef = useRef(null);
    const centerGroupRef = useRef(null);
    const operatorRef = useRef(null);
    const resultRef = useRef(null);
    const basketContainerRef = useRef(null);

    const refs = {
        leftGroupRef,
        rightGroupRef,
        centerGroupRef,
        operatorRef,
        resultRef,
        basketContainerRef,
        setGridColumns
    };

    useEffect(() => {
        if (steps && steps.length > 0) {
            reset();
            setGridColumns(null);
            setCurrentStepIndex(0);
            setIsRunning(true);
        }
    }, [steps]); // eslint-disable-line react-hooks/exhaustive-deps

    const executeStep = useCallback(async (stepIndex) => {
        if (!steps || stepIndex >= steps.length) {
            setIsRunning(false);
            return;
        }

        const step = steps[stepIndex];
        const executor = new StepExecutor(stateRef, updateState, refs);

        try {
            switch (step.action) {
                case 'create_group': await executor.createGroup(step.groupId, step.count); break;
                case 'show_operator': await executor.showOperator(step.value); break;
                case 'merge_groups': await executor.mergeGroups(); break;
                case 'remove_objects': await executor.removeObjects(step.count); break;
                case 'count_remaining': await executor.count_remaining(); break;
                case 'create_rows': await executor.createRows(step.rows, step.columns); break;
                case 'split_into_groups': await executor.splitIntoGroups(step.total, step.groups); break;
                case 'show_each_group_count':
                case 'count_all': await executor.countAll(); break;
                case 'show_result': await executor.showResult(step.value, step.operation, step.left, step.right); break;
                default: console.warn('Unknown step action:', step.action); break;
            }
        } catch (error) {
            console.error('Animation step failed:', error);
        }

        setCurrentStepIndex(stepIndex + 1);
    }, [steps, stateRef, updateState]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (isRunning && steps && steps.length > 0) {
            executeStep(currentStepIndex);
        }
    }, [isRunning, currentStepIndex]); // eslint-disable-line react-hooks/exhaustive-deps

    const ballSize = clampSize(30, 5, 60);

    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">

                {state.leftGroup.length > 0 && (
                    <BallGroup
                        ref={leftGroupRef}
                        balls={state.leftGroup}
                        ballSize={ballSize}
                    />
                )}

                <Operator ref={operatorRef} value={state.operator} />

                {state.rightGroup.length > 0 && (
                    <BallGroup
                        ref={rightGroupRef}
                        balls={state.rightGroup}
                        ballSize={ballSize}
                    />
                )}

                {state.centerGroup.length > 0 && (
                    gridColumns ? (
                        // Multiplication: proper grid container owned by AnimationPlayer,
                        // not BallGroup, so React never fights the layout with flex classes
                        <div
                            ref={centerGroupRef}
                            style={{
                                display: 'grid',
                                gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
                                gap: '8px',
                                padding: '16px'
                            }}
                        >
                            {state.centerGroup.map((number, idx) => (
                                <Ball key={idx} number={number} size={ballSize} />
                            ))}
                        </div>
                    ) : (
                        <BallGroup
                            ref={centerGroupRef}
                            balls={state.centerGroup}
                            ballSize={ballSize}
                        />
                    )
                )}
            </div>

            {state.baskets.length > 0 && (
                <div ref={basketContainerRef} className="flex flex-wrap gap-4 justify-center">
                    {state.baskets.map((basketBalls, idx) => (
                        <Basket
                            key={idx}
                            balls={basketBalls}
                            ballSize={ballSize}
                            label={`${basketBalls.length}`}
                        />
                    ))}
                </div>
            )}

            {state.result !== null && (
                <ResultDisplay
                    ref={resultRef}
                    equation={state.equation}
                    answer={state.result}
                />
            )}
        </div>
    );
};

export default AnimationPlayer;