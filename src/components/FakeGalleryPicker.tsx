import React from 'react';
import { X } from 'lucide-react';
import { GALLERY_IMAGES } from '../constants';

interface FakeGalleryPickerProps {
    onSelect: (img: string) => void;
    onClose: () => void;
}

export function FakeGalleryPicker({ onSelect, onClose }: FakeGalleryPickerProps) {
    return (
        <div className="absolute inset-0 bg-neutral-950 z-50 flex flex-col animate-in slide-in-from-bottom-full duration-300">
            <div className="h-16 flex justify-between items-center px-4 border-b border-white/10 bg-neutral-900">
                <button onClick={onClose} className="p-2 -ml-2"><X className="w-6 h-6 text-white" /></button>
                <span className="font-medium text-white">Select Target Style</span>
                <div className="w-10"></div>
            </div>
            <div className="flex-1 overflow-y-auto p-1 grid grid-cols-3 gap-1 content-start">
                {GALLERY_IMAGES.map((img, i) => (
                    <img 
                        key={i} 
                        src={img} 
                        className="w-full aspect-square object-cover active:opacity-70 transition-opacity" 
                        onClick={() => onSelect(img)}
                    />
                ))}
            </div>
        </div>
    );
}
