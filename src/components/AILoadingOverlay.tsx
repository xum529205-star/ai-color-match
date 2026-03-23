import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';

export function AILoadingOverlay({ duration, styleId, targetImage, onComplete, onCancel }: { key?: string | number, duration: number, styleId: string, targetImage: string, onComplete: () => void, onCancel?: () => void }) {
    const [progress, setProgress] = useState(0);
    const [phase, setPhase] = useState('Extracting colors...');

    useEffect(() => {
        const startTime = Date.now();
        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const p = Math.min(100, (elapsed / duration) * 100);
            setProgress(p);

            if (p > 50) {
                setPhase('Mapping to image...');
            }

            if (p >= 100) {
                clearInterval(interval);
                onComplete();
            }
        }, 50);

        return () => clearInterval(interval);
    }, [duration, onComplete]);

    const getColorsForStyle = (id: string) => {
        if (id === 'cyberpunk') return ['bg-pink-500', 'bg-purple-500', 'bg-cyan-500', 'bg-blue-500'];
        if (id === 'vintage') return ['bg-amber-800', 'bg-orange-300', 'bg-yellow-600', 'bg-stone-500'];
        if (id === 'cinematic') return ['bg-teal-700', 'bg-cyan-600', 'bg-slate-800', 'bg-orange-500'];
        return ['bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-cyan-500'];
    };

    const colors = getColorsForStyle(styleId);

    return (
        <div className="absolute inset-0 z-30 bg-black/40 backdrop-blur-sm flex items-center justify-center animate-in fade-in duration-300">
            <div className="bg-neutral-900/95 border border-white/10 p-5 rounded-2xl flex flex-col items-center shadow-2xl w-56">
                {/* Target Image with Scanline */}
                <div className="relative w-20 h-20 rounded-xl overflow-hidden mb-4 shadow-lg border border-white/5">
                    <img src={targetImage} alt="Target Style" className="w-full h-full object-cover" />
                    {/* Scanning line */}
                    <div 
                        className="absolute left-0 right-0 h-12 bg-gradient-to-b from-transparent via-white/40 to-transparent"
                        style={{
                            top: `${(progress * 2) % 120 - 20}%`,
                            transform: 'translateY(-50%)'
                        }}
                    />
                </div>
                
                {/* Color Palette Animation */}
                <div className="flex gap-2 mb-4 h-6 items-center">
                    {colors.map((color, i) => {
                        const show = progress > (i * 15);
                        return (
                            <div 
                                key={i}
                                className={`w-6 h-6 rounded-full ${color} shadow-sm transition-all duration-500 ease-out`}
                                style={{ 
                                    opacity: show ? 1 : 0,
                                    transform: show ? 'scale(1) translateY(0)' : 'scale(0.5) translateY(10px)'
                                }}
                            />
                        );
                    })}
                </div>

                <div className="text-xs font-medium mb-3 tracking-wide text-white/90">{phase}</div>

                <div className="flex items-center w-full gap-3">
                    {/* Progress Bar */}
                    <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-blue-500 transition-all duration-75 ease-linear"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    {/* Cancel Button */}
                    {onCancel && (
                        <button 
                            onClick={onCancel}
                            className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
