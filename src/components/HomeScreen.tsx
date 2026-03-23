import React from 'react';
import { Camera, Image as ImageIcon } from 'lucide-react';

export function HomeScreen({ onLaunch }: { onLaunch: (app: 'camera' | 'gallery') => void }) {
    return (
        <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000')] bg-cover bg-center flex flex-col p-6">
            <div className="mt-12 flex gap-6">
                <button onClick={() => onLaunch('camera')} className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 bg-neutral-200 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                        <Camera className="w-8 h-8 text-neutral-800" />
                    </div>
                    <span className="text-xs text-white font-medium drop-shadow-md">Camera</span>
                </button>
                
                <button onClick={() => onLaunch('gallery')} className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 via-red-500 to-purple-500 flex items-center justify-center">
                            <ImageIcon className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <span className="text-xs text-white font-medium drop-shadow-md">Gallery</span>
                </button>
            </div>
        </div>
    );
}
