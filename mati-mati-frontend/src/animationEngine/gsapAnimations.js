import gsap from 'gsap';

export const animateBallsIn = (elements, duration = 0.8, stagger = 0.3) => {
    return new Promise((resolve) => {
        gsap.to(elements, {
            opacity: 1,
            scale: 1,
            duration,
            stagger,
            ease: 'back.out',
            onComplete: resolve
        });
    });
};

export const animateGroupMove = (container, targetX, targetY, duration = 1.5) => {
    return new Promise((resolve) => {
        gsap.to(container, {
            x: targetX,
            y: targetY,
            duration,
            ease: 'power2.inOut',
            onComplete: resolve
        });
    });
};

export const animateBallsOut = (elements, duration = 0.6, stagger = 0.15) => {
    return new Promise((resolve) => {
        gsap.to(elements, {
            opacity: 0,
            scale: 0,
            duration,
            stagger,
            ease: 'back.in',
            onComplete: resolve
        });
    });
};

export const animateOperatorIn = (ref, duration = 0.8) => {
    if (!ref) return Promise.resolve();
    return new Promise((resolve) => {
        gsap.fromTo(
            ref,
            { opacity: 0, scale: 0.5 },
            {
                opacity: 1,
                scale: 1,
                duration,
                ease: 'elastic.out(1, 0.5)',
                onComplete: resolve
            }
        );
    });
};

export const animateOperatorOut = (ref, duration = 0.6) => {
    if (!ref) return Promise.resolve();
    return new Promise((resolve) => {
        gsap.to(ref, {
            opacity: 0,
            scale: 0.5,
            duration,
            ease: 'back.in',
            onComplete: resolve
        });
    });
};

export const animateResultIn = (ref, duration = 1.2) => {
    if (!ref) return Promise.resolve();
    return new Promise((resolve) => {
        gsap.fromTo(
            ref,
            { opacity: 0, y: 20 },
            {
                opacity: 1,
                y: 0,
                duration,
                ease: 'back.out(1.7)',
                onComplete: resolve
            }
        );
    });
};

export const animateCountBalls = (elements, duration = 0.5, stagger = 0.4) => {
    return new Promise((resolve) => {
        gsap.to(elements, {
            opacity: 1,
            duration,
            stagger,
            ease: 'power1.inOut',
            onComplete: resolve
        });
    });
};

// Turns the balls red 
export const animateTurnRed = (elements) => {
    return new Promise((resolve) => {
        gsap.to(elements, {
            backgroundImage: 'none',
            backgroundColor: '#ef4444', // Tailwind red-500
            duration: 0.5,
            onComplete: resolve
        });
    });
};

// Drops the balls off the bottom of the screen one by one
export const animateDropOut = (elements, stagger = 0.8) => {
    return new Promise((resolve) => {
        gsap.to(elements, {
            y: 150,
            opacity: 0,
            scale: 0.5,
            duration: 1.0,
            stagger: stagger,
            ease: 'back.in(1.2)',
            onComplete: resolve
        });
    });
};

