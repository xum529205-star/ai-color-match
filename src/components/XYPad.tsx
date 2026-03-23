import React, { useRef, useState } from 'react';
import { Minimize2, Maximize2 } from 'lucide-react';

interface XYPadProps {
    x: number;
    y: number;
    onChange: (x: number, y: number) => void;
}

export function XYPad({ x, y, onChange }: XYPadProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);

    const updatePosition = (clientX: number, clientY: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        let newX = (clientX - rect.left) / rect.width;
        let newY = (clientY - rect.top) / rect.height;
        
        newX = Math.max(0, Math.min(1, newX));
        newY = Math.max(0, Math.min(1, newY));
        
        onChange(newX, 1 - newY);
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        setIsDragging(true);
        updatePosition(e.clientX, e.clientY);
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (isDragging) {
            updatePosition(e.clientX, e.clientY);
        }
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        setIsDragging(false);
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    };

    return (
        <div className={`relative transition-transform duration-300 origin-bottom ${isMinimized ? 'scale-[0.6]' : 'scale-100'}`}>
            <button 
                onClick={() => setIsMinimized(!isMinimized)}
                className="absolute -top-10 right-0 z-30 p-2 bg-black/40 backdrop-blur-md rounded-full text-white/80 hover:text-white transition-colors"
            >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            <div 
                ref={containerRef}
                className="relative w-48 h-48 bg-black/40 backdrop-blur-xl rounded-3xl border border-white/20 touch-none cursor-crosshair shadow-2xl"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
            >
                {/* Grid */}
                <div className="absolute inset-0 pointer-events-none flex flex-col p-4">
                    <div className="flex-1 border-b border-white/10 flex">
                        <div className="flex-1 border-r border-white/10"></div>
                        <div className="flex-1"></div>
                    </div>
                    <div className="flex-1 flex">
                        <div className="flex-1 border-r border-white/10"></div>
                        <div className="flex-1"></div>
                    </div>
                </div>
                
                {/* Labels */}
                <div className="absolute inset-0 pointer-events-none p-3 text-[10px] text-white/60 font-medium uppercase tracking-wider flex flex-col justify-between">
                    <div className="flex justify-between">
                        <span>Tone</span>
                        <span>+</span>
                    </div>
                    <div className="flex justify-between items-end">
                        <span>-</span>
                        <span>Color +</span>
                    </div>
                </div>

                {/* Thumb */}
                <div 
                    className="absolute w-10 h-10 -ml-5 -mt-5 rounded-full border-2 border-white shadow-[0_0_20px_rgba(255,255,255,0.6)] pointer-events-none flex items-center justify-center transition-transform"
                    style={{
                        left: `${x * 100}%`,
                        top: `${(1 - y) * 100}%`,
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        backdropFilter: 'blur(8px)',
                        transform: isDragging ? 'scale(1.1)' : 'scale(1)'
                    }}
                >
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
            </div>
        </div>
    );
}
