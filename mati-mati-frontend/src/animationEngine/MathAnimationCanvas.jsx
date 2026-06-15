import React from 'react';
import AnimationPlayer from './AnimationPlayer';

const MathAnimationCanvas = ({ steps = [], language = 'en' }) => {

    if (steps.length === 0) {
        return (
            <div className="flex items-center justify-center w-full h-full">
                <div className="text-center">
                    <p className="text-slate-400 text-sm">
                        {language === 'ig'
                            ? '👀 Ihe ngosipụta gị ga-apụta ebe a'
                            : '👀 Your animation will appear here'}
                    </p>
                    <p className="text-slate-300 text-xs mt-1">
                        {language === 'ig'
                            ? 'Jụọ ajụjụ mgbakọ iji malite'
                            : 'Ask a math question to get started'}
                    </p>
                </div>
            </div>
        );
    }

    return <AnimationPlayer steps={steps} />;
};

export default MathAnimationCanvas;