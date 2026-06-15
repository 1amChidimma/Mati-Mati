import {
    animateBallsIn,
    animateGroupMove,
    animateBallsOut,
    animateOperatorIn,
    animateOperatorOut,
    animateResultIn,
    animateCountBalls,
    animateTurnRed,
    animateDropOut
} from './gsapAnimations';

const MATH_SYMBOLS = {
    '*': '×',
    '/': '÷',
    '+': '+',
    '-': '−',
    'multiplication': '×',
    'division': '÷',
    'addition': '+',
    'subtraction': '−'
};

const BALL_INTERVAL = 500;
const ROW_PAUSE = 600;

export class StepExecutor {
    constructor(stateRef, updateState, refs) {
        this.stateRef = stateRef;
        this.updateState = updateState;
        this.refs = refs;
    }

    get state() {
        return this.stateRef.current;
    }

    getBallElements(containerRef) {
        if (!containerRef?.current) return [];
        return Array.from(
            containerRef.current.querySelectorAll('[data-ball="true"]')
        );
    }

    // ── Core helper: pop one ball at a time into a group ──────────

    async buildGroupOneByOne(groupId, count) {
        const ref =
            groupId === 'left' ? this.refs.leftGroupRef :
                groupId === 'right' ? this.refs.rightGroupRef :
                    this.refs.centerGroupRef;

        const stateKey =
            groupId === 'left' ? 'leftGroup' :
                groupId === 'right' ? 'rightGroup' :
                    'centerGroup';

        let current = [];

        for (let i = 1; i <= count; i++) {
            current = [...current, i];
            this.updateState({ [stateKey]: current });

            await new Promise(resolve => setTimeout(resolve, BALL_INTERVAL));

            const balls = this.getBallElements(ref);
            const newestBall = balls[balls.length - 1];

            if (newestBall) {
                await animateBallsIn([newestBall], 0.4, 0);
            }
        }
    }

    // ── Step handlers ─────────────────────────────────────────────

    async createGroup(groupId, count) {
        console.log(`🎯 createGroup: ${groupId} with ${count} balls`);
        await this.buildGroupOneByOne(groupId, count);
    }

    async showOperator(value) {
        const symbol = MATH_SYMBOLS[value] || value;
        console.log(`➕ showOperator: ${symbol}`);
        this.updateState({ operator: symbol });
        await new Promise(resolve => setTimeout(resolve, 300));
        await animateOperatorIn(this.refs.operatorRef.current);
    }

    async mergeGroups() {
        console.log('🔄 mergeGroups');
        await Promise.all([
            animateGroupMove(this.refs.leftGroupRef.current, -80, 0),
            animateGroupMove(this.refs.rightGroupRef.current, 80, 0)
        ]);

        const totalBalls = this.state.leftGroup.length + this.state.rightGroup.length;
        const combined = Array.from({ length: totalBalls }, (_, i) => i + 1);

        if (this.refs.operatorRef.current) {
            await animateOperatorOut(this.refs.operatorRef.current);
        }

        this.updateState({
            centerGroup: combined,
            leftGroup: [],
            rightGroup: [],
            operator: null
        });

        await new Promise(resolve => setTimeout(resolve, 300));

        if (this.refs.centerGroupRef.current) {
            await animateBallsIn(this.getBallElements(this.refs.centerGroupRef));
        }
    }

    async removeObjects(count) {
        console.log(`🗑️ removeObjects: ${count}`);

        if (this.state.leftGroup.length > 0) {
            if (this.refs.rightGroupRef.current) {
                animateBallsOut(this.getBallElements(this.refs.rightGroupRef));
            }
            if (this.refs.operatorRef.current) {
                animateOperatorOut(this.refs.operatorRef.current);
            }

            await new Promise(resolve => setTimeout(resolve, 500));

            this.updateState({
                centerGroup: this.state.leftGroup,
                leftGroup: [],
                rightGroup: [],
                operator: null
            });

            await new Promise(resolve => setTimeout(resolve, 300));

            if (this.refs.centerGroupRef.current) {
                await animateBallsIn(this.getBallElements(this.refs.centerGroupRef));
            }

            await new Promise(resolve => setTimeout(resolve, 500));
        }

        if (this.refs.centerGroupRef.current) {
            const allBalls = this.getBallElements(this.refs.centerGroupRef);
            const ballsToRemove = allBalls.slice(-count);

            if (ballsToRemove.length > 0) {
                await animateTurnRed(ballsToRemove);
                await new Promise(resolve => setTimeout(resolve, 500));
                await animateDropOut(ballsToRemove);
            }
        }

        const newCenter = this.state.centerGroup.slice(
            0,
            this.state.centerGroup.length - count
        );
        this.updateState({ centerGroup: newCenter });
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    async count_remaining() {
        console.log('🔢 count_remaining');
        if (this.refs.centerGroupRef.current) {
            const balls = this.getBallElements(this.refs.centerGroupRef);
            if (balls.length > 0) await animateCountBalls(balls);
        }
    }

    // ── Multiplication: fade operands, then build grid row by row ─

    async createRows(rows, columns) {
        console.log(`📊 createRows: ${rows}×${columns}`);

        // Step 1: Fade out both operand groups and the operator
        // so the child understands we are now showing what rows × columns means
        const fadeOuts = [];
        if (this.refs.leftGroupRef.current) {
            fadeOuts.push(animateBallsOut(this.getBallElements(this.refs.leftGroupRef)));
        }
        if (this.refs.rightGroupRef.current) {
            fadeOuts.push(animateBallsOut(this.getBallElements(this.refs.rightGroupRef)));
        }
        if (this.refs.operatorRef.current) {
            fadeOuts.push(animateOperatorOut(this.refs.operatorRef.current));
        }
        await Promise.all(fadeOuts);

        // Clear operand state so React unmounts those groups
        this.updateState({
            leftGroup: [],
            rightGroup: [],
            operator: null
        });

        // Brief pause so the screen is clear before the grid appears
        await new Promise(resolve => setTimeout(resolve, 400));

        // Step 2: Tell AnimationPlayer to switch to grid layout
        this.refs.setGridColumns(columns);
        await new Promise(resolve => setTimeout(resolve, 100));

        // Step 3: Add one ball at a time, pausing at the end of each row
        let current = [];

        for (let i = 1; i <= rows * columns; i++) {
            current = [...current, i];
            this.updateState({ centerGroup: current });

            await new Promise(resolve => setTimeout(resolve, BALL_INTERVAL));

            const balls = this.getBallElements(this.refs.centerGroupRef);
            const newestBall = balls[balls.length - 1];

            if (newestBall) {
                await animateBallsIn([newestBall], 0.4, 0);
            }

            // Pause after each completed row so the child can register it
            if (i % columns === 0 && i < rows * columns) {
                await new Promise(resolve => setTimeout(resolve, ROW_PAUSE));
            }
        }
    }

    // ── Division: distribute balls into baskets one by one ────────

    async splitIntoGroups(total, groupCount) {
        console.log(`🔀 splitIntoGroups: ${total} into ${groupCount}`);
        await this.distributeIntoBaskets(total, groupCount);
    }

    async distributeIntoBaskets(total, divisor) {
        const initialBaskets = Array.from({ length: divisor }, () => []);
        this.updateState({ baskets: initialBaskets, centerGroup: [] });
        await new Promise(resolve => setTimeout(resolve, 300));

        let currentBaskets = initialBaskets;

        for (let i = 0; i < total; i++) {
            const basketIndex = i % divisor;
            const updatedBaskets = currentBaskets.map((basket, idx) =>
                idx === basketIndex ? [...basket, i + 1] : basket
            );
            currentBaskets = updatedBaskets;
            this.updateState({ baskets: updatedBaskets });

            await new Promise(resolve => setTimeout(resolve, 100));

            const allBalls = this.getBallElements(this.refs.basketContainerRef);
            const lastBall = allBalls[allBalls.length - 1];

            if (lastBall) {
                await animateBallsIn([lastBall], 0.3, 0);
            }
        }
    }

    async countAll() {
        console.log('🔢 countAll');
        if (this.refs.centerGroupRef.current) {
            const balls = this.getBallElements(this.refs.centerGroupRef);
            await animateCountBalls(balls);
        }
    }

    async showResult(answer, operation, left, right) {
        const symbol = MATH_SYMBOLS[operation] || operation;
        console.log(`🏁 showResult: ${left} ${symbol} ${right} = ${answer}`);

        this.updateState({
            result: answer,
            equation: `${left} ${symbol} ${right} = ${answer}`,
            centerGroup: operation === 'subtraction' ? this.state.centerGroup : [],
            baskets: operation === 'division' ? this.state.baskets : [],
            operator: null,
            leftGroup: [],
            rightGroup: []
        });

        await new Promise(resolve => setTimeout(resolve, 600));

        if (this.refs.resultRef.current) {
            await animateResultIn(this.refs.resultRef.current);
        }
    }
}
