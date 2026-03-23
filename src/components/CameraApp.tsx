import React, { useState, useRef } from 'react';
import { ChevronLeft, Settings, Palette, Upload, CircleDot, Edit2, Eye } from 'lucide-react';
import { PRESET_STYLES, TRADITIONAL_FILTERS } from '../constants';
import { getFilterString } from '../utils';
import { XYPad } from './XYPad';
import { FakeGalleryPicker } from './FakeGalleryPicker';
import { RenameModal } from './RenameModal';
import { AILoadingOverlay } from './AILoadingOverlay';
import { SlotMenuModal } from './SlotMenuModal';
import { CustomSlot } from '../App';

interface CameraAppProps {
    onExit: () => void;
    onOpenGallery: (img: string) => void;
    customSlots: CustomSlot[];
    onAddSlot: (slot: CustomSlot) => void;
    onRenameSlot: (id: string, name: string) => void;
    onDeleteSlot: (id: string) => void;
    onReorderSlot: (id: string, direction: 'left' | 'right') => void;
}

export function CameraApp({ onExit, onOpenGallery, customSlots, onAddSlot, onRenameSlot, onDeleteSlot, onReorderSlot }: CameraAppProps) {
    const [showAIColor, setShowAIColor] = useState(false);
    const [selectedStyleId, setSelectedStyleId] = useState<string | undefined>();
    const [colorStrength, setColorStrength] = useState(0.8);
    const [toneStrength, setToneStrength] = useState(0.8);
    const [showPicker, setShowPicker] = useState(false);
    
    const [livePhoto, setLivePhoto] = useState(false);
    const [pendingCustomImage, setPendingCustomImage] = useState<string | null>(null);
    const [renamingSlotId, setRenamingSlotId] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showOriginal, setShowOriginal] = useState(false);
    const [activeSlotMenu, setActiveSlotMenu] = useState<string | null>(null);
    const longPressTimer = useRef<NodeJS.Timeout | null>(null);

    const handlePointerDown = (id: string) => {
        longPressTimer.current = setTimeout(() => {
            setActiveSlotMenu(id);
            longPressTimer.current = null;
        }, 500);
    };

    const handlePointerUp = (id: string) => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
            handleStyleSelect(id);
        }
    };

    const handlePointerLeave = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    const getTargetImage = (id: string) => {
        const preset = PRESET_STYLES.find(s => s.id === id);
        if (preset) return preset.image;
        const custom = customSlots.find(s => s.id === id);
        if (custom) return custom.image;
        const trad = TRADITIONAL_FILTERS.find(s => s.id === id);
        if (trad) return trad.image;
        return '';
    };

    const handleStyleSelect = (id: string) => {
        setSelectedStyleId(id);
        setColorStrength(0.8);
        setToneStrength(0.8);
        
        if (!id.startsWith('f_')) {
            setIsProcessing(true);
        } else {
            setIsProcessing(false);
        }
    };

    const handleCustomSelect = (img: string) => {
        setShowPicker(false);
        setPendingCustomImage(img);
    };

    const handleSaveNewSlot = (name: string) => {
        const newId = 'custom_' + Date.now();
        onAddSlot({ id: newId, name, image: pendingCustomImage! });
        setSelectedStyleId(newId);
        setColorStrength(0.8);
        setToneStrength(0.8);
        setPendingCustomImage(null);
        setIsProcessing(true);
    };

    return (
        <div className="relative w-full h-full bg-black flex flex-col text-white">
            {/* Top Bar */}
            <div className="h-16 flex justify-between items-center px-4 z-10 bg-gradient-to-b from-black/60 to-transparent absolute top-0 w-full">
                <button onClick={onExit}><ChevronLeft className="w-6 h-6" /></button>
                <button 
                    onClick={() => setLivePhoto(!livePhoto)} 
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors ${livePhoto ? 'bg-yellow-500/20 text-yellow-400' : 'bg-black/20 text-white'}`}
                >
                    <CircleDot className="w-4 h-4" />
                    {livePhoto && <span className="text-[10px] font-medium uppercase tracking-wider">Live</span>}
                </button>
                <Settings className="w-5 h-5" />
            </div>

            {/* Viewfinder */}
            <div className="flex-1 relative overflow-hidden bg-neutral-900">
                <img 
                    src="https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=800&q=80" 
                    className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                    style={{ filter: (!isProcessing && !showOriginal) ? getFilterString(selectedStyleId, colorStrength, toneStrength) : 'none' }}
                    alt="Viewfinder"
                />
                
                {/* Compare Button */}
                {selectedStyleId && !isProcessing && (
                    <button 
                        onPointerDown={() => setShowOriginal(true)}
                        onPointerUp={() => setShowOriginal(false)}
                        onPointerLeave={() => setShowOriginal(false)}
                        className="absolute bottom-4 right-4 z-20 bg-black/40 backdrop-blur-md p-2.5 rounded-full text-white/80 hover:text-white hover:bg-black/60 transition-colors animate-in fade-in duration-300"
                    >
                        <Eye className="w-5 h-5" />
                    </button>
                )}

                {/* Loading Overlay */}
                {isProcessing && selectedStyleId && (
                    <AILoadingOverlay 
                        key={selectedStyleId}
                        duration={4000} 
                        styleId={selectedStyleId} 
                        targetImage={getTargetImage(selectedStyleId)}
                        onComplete={() => setIsProcessing(false)} 
                        onCancel={() => {
                            setIsProcessing(false);
                            setSelectedStyleId(undefined);
                        }}
                    />
                )}

                {/* XY Pad Overlay */}
                {showAIColor && selectedStyleId && !selectedStyleId.startsWith('f_') && !isProcessing && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 animate-in fade-in zoom-in duration-300">
                        <XYPad x={colorStrength} y={toneStrength} onChange={(x,y) => {setColorStrength(x); setToneStrength(y);}} />
                    </div>
                )}
            </div>

            {/* Bottom Controls */}
            <div className="bg-black pb-8 flex flex-col justify-end relative z-10">
                {/* AI Color Panel */}
                {showAIColor && (
                    <div className="w-full bg-neutral-900/90 backdrop-blur-xl p-4 border-t border-white/10 animate-in slide-in-from-bottom-4 duration-300">
                        <div className="flex justify-between items-center mb-3 px-2">
                            <span className="text-sm font-medium text-white/90">AI Color Match</span>
                            <span className="text-xs text-white/50">Adjust on screen</span>
                        </div>
                    <div className="flex gap-4 overflow-x-auto pb-2 px-2 hide-scrollbar items-start">
                        {/* Custom Upload Button */}
                        <button onClick={() => setShowPicker(true)} className="shrink-0 flex flex-col items-center gap-2 opacity-60 hover:opacity-100">
                            <div className="w-16 h-16 rounded-full border-2 border-dashed border-white/50 flex items-center justify-center bg-white/5">
                                <Upload className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-[10px] text-white">New Custom</span>
                        </button>

                        {/* Custom Slots */}
                        {customSlots.map(slot => (
                            <div key={slot.id} className="shrink-0 flex flex-col items-center gap-2 relative">
                                <button 
                                    onPointerDown={() => handlePointerDown(slot.id)}
                                    onPointerUp={() => handlePointerUp(slot.id)}
                                    onPointerLeave={handlePointerLeave}
                                    className={`transition-opacity ${selectedStyleId === slot.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
                                >
                                    <div className={`w-16 h-16 rounded-full overflow-hidden border-2 flex items-center justify-center transition-colors ${selectedStyleId === slot.id ? 'border-blue-500' : 'border-transparent bg-white/10'}`}>
                                        <img src={slot.image} className="w-full h-full object-cover pointer-events-none" />
                                    </div>
                                </button>
                                <div className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-full">
                                    <span className={`text-[10px] max-w-[48px] truncate ${selectedStyleId === slot.id ? 'text-blue-400 font-medium' : 'text-white'}`}>{slot.name}</span>
                                </div>
                            </div>
                        ))}

                        {/* Divider */}
                        {customSlots.length > 0 && <div className="w-px h-16 bg-white/10 shrink-0 mx-1"></div>}

                        {/* Presets */}
                        {PRESET_STYLES.filter(s => !s.isCustom).map(style => (
                            <button 
                                key={style.id}
                                onClick={() => handleStyleSelect(style.id)}
                                className={`shrink-0 flex flex-col items-center gap-2 transition-opacity ${selectedStyleId === style.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
                            >
                                <div className={`w-16 h-16 rounded-full overflow-hidden border-2 flex items-center justify-center transition-colors ${selectedStyleId === style.id ? 'border-blue-500' : 'border-transparent bg-white/10'}`}>
                                    <img src={style.image} className="w-full h-full object-cover" />
                                </div>
                                <span className={`text-[10px] ${selectedStyleId === style.id ? 'text-blue-400 font-medium' : 'text-white'}`}>{style.name}</span>
                            </button>
                        ))}

                        {/* Divider for Traditional Filters */}
                        <div className="w-px h-16 bg-white/10 shrink-0 mx-1"></div>

                        {/* Traditional Filters */}
                        {TRADITIONAL_FILTERS.map(filter => (
                            <button 
                                key={filter.id}
                                onClick={() => handleStyleSelect(filter.id)}
                                className={`shrink-0 flex flex-col items-center gap-2 transition-opacity ${selectedStyleId === filter.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
                            >
                                <div className={`w-16 h-16 rounded-full overflow-hidden border-2 flex items-center justify-center transition-colors ${selectedStyleId === filter.id ? 'border-blue-500' : 'border-transparent bg-white/10'}`}>
                                    <img src={filter.image} className="w-full h-full object-cover" style={{ filter: filter.filter }} />
                                </div>
                                <span className={`text-[10px] ${selectedStyleId === filter.id ? 'text-blue-400 font-medium' : 'text-white'}`}>{filter.name}</span>
                            </button>
                        ))}
                    </div>
                    </div>
                )}

                {/* Camera Modes */}
                <div className="flex justify-center gap-6 text-xs font-medium text-white/50 my-4 tracking-wider">
                    <span>VIDEO</span>
                    <span className="text-blue-400">PHOTO</span>
                    <span>PORTRAIT</span>
                </div>

                {/* Shutter Row */}
                <div className="flex justify-between items-center px-8">
                    <button 
                        onClick={() => onOpenGallery("https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=800&q=80")}
                        className="w-12 h-12 rounded-full bg-white/10 overflow-hidden active:scale-95 transition-transform border border-white/20"
                    >
                        <img 
                            src="https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=100&q=80" 
                            className="w-full h-full object-cover" 
                            style={{ filter: getFilterString(selectedStyleId, colorStrength, toneStrength) }}
                        />
                    </button>
                    
                    {/* Shutter Button */}
                    <button className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-95 transition-transform">
                        <div className="w-16 h-16 bg-white rounded-full"></div>
                    </button>

                    {/* AI Color Toggle */}
                    <button 
                        onClick={() => setShowAIColor(!showAIColor)}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${showAIColor ? 'bg-blue-500 text-white' : 'bg-white/10 text-white'}`}
                    >
                        <Palette className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {showPicker && <FakeGalleryPicker onSelect={handleCustomSelect} onClose={() => setShowPicker(false)} />}
            
            {pendingCustomImage && (
                <RenameModal 
                    onSubmit={handleSaveNewSlot} 
                    onCancel={() => setPendingCustomImage(null)} 
                    defaultName={`Style ${customSlots.length + 1}`}
                />
            )}

            {renamingSlotId && (
                <RenameModal 
                    title="Rename style"
                    defaultName={customSlots.find(s => s.id === renamingSlotId)?.name}
                    onSubmit={(name) => {
                        onRenameSlot(renamingSlotId, name);
                        setRenamingSlotId(null);
                    }} 
                    onCancel={() => setRenamingSlotId(null)} 
                />
            )}

            {activeSlotMenu && (
                <SlotMenuModal
                    onClose={() => setActiveSlotMenu(null)}
                    onRename={() => setRenamingSlotId(activeSlotMenu)}
                    onDelete={() => {
                        onDeleteSlot(activeSlotMenu);
                        if (selectedStyleId === activeSlotMenu) setSelectedStyleId(undefined);
                    }}
                    onMoveLeft={() => onReorderSlot(activeSlotMenu, 'left')}
                    onMoveRight={() => onReorderSlot(activeSlotMenu, 'right')}
                    canMoveLeft={customSlots.findIndex(s => s.id === activeSlotMenu) > 0}
                    canMoveRight={customSlots.findIndex(s => s.id === activeSlotMenu) < customSlots.length - 1}
                />
            )}
        </div>
    );
}
