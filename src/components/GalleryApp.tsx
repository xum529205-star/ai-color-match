import React, { useState, useRef } from 'react';
import { ChevronLeft, X, Crop, SlidersHorizontal, Palette, Wand2, Upload, Edit2, Eye } from 'lucide-react';
import { GALLERY_IMAGES, PRESET_STYLES, TRADITIONAL_FILTERS } from '../constants';
import { getFilterString } from '../utils';
import { XYPad } from './XYPad';
import { FakeGalleryPicker } from './FakeGalleryPicker';
import { RenameModal } from './RenameModal';
import { AILoadingOverlay } from './AILoadingOverlay';
import { SlotMenuModal } from './SlotMenuModal';
import { CustomSlot } from '../App';

interface GalleryAppProps {
    onExit: () => void;
    initialImage: string | null;
    customSlots: CustomSlot[];
    onAddSlot: (slot: CustomSlot) => void;
    onRenameSlot: (id: string, name: string) => void;
    onDeleteSlot: (id: string) => void;
    onReorderSlot: (id: string, direction: 'left' | 'right') => void;
}

export function GalleryApp({ onExit, initialImage, customSlots, onAddSlot, onRenameSlot, onDeleteSlot, onReorderSlot }: GalleryAppProps) {
    const [selectedImage, setSelectedImage] = useState<string | null>(initialImage);

    const handleBack = () => {
        if (initialImage && selectedImage === initialImage) {
            onExit();
        } else {
            setSelectedImage(null);
        }
    };

    if (selectedImage) {
        return (
            <GalleryEditor 
                image={selectedImage} 
                onBack={handleBack} 
                customSlots={customSlots}
                onAddSlot={onAddSlot}
                onRenameSlot={onRenameSlot}
                onDeleteSlot={onDeleteSlot}
                onReorderSlot={onReorderSlot}
            />
        );
    }

    return (
        <div className="w-full h-full bg-neutral-950 flex flex-col text-white">
            <div className="h-16 flex items-center px-4 border-b border-white/10 bg-neutral-900">
                <button onClick={onExit} className="p-2 -ml-2"><ChevronLeft className="w-6 h-6" /></button>
                <span className="ml-2 font-medium text-lg">Gallery</span>
            </div>
            <div className="flex-1 overflow-y-auto p-1 grid grid-cols-3 gap-1 content-start">
                {GALLERY_IMAGES.map((img, i) => (
                    <img 
                        key={i} 
                        src={img} 
                        className="w-full aspect-square object-cover active:opacity-70 transition-opacity" 
                        onClick={() => setSelectedImage(img)}
                    />
                ))}
            </div>
        </div>
    );
}

interface GalleryEditorProps {
    image: string;
    onBack: () => void;
    customSlots: CustomSlot[];
    onAddSlot: (slot: CustomSlot) => void;
    onRenameSlot: (id: string, name: string) => void;
    onDeleteSlot: (id: string) => void;
    onReorderSlot: (id: string, direction: 'left' | 'right') => void;
}

function GalleryEditor({ image, onBack, customSlots, onAddSlot, onRenameSlot, onDeleteSlot, onReorderSlot }: GalleryEditorProps) {
    const [showAIColor, setShowAIColor] = useState(false);
    const [selectedStyleId, setSelectedStyleId] = useState<string | undefined>();
    const [colorStrength, setColorStrength] = useState(0.8);
    const [toneStrength, setToneStrength] = useState(0.8);
    const [showPicker, setShowPicker] = useState(false);
    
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
        <div className="w-full h-full bg-black flex flex-col relative text-white">
            <div className="h-16 flex justify-between items-center px-4 z-10 bg-gradient-to-b from-black/60 to-transparent absolute top-0 w-full">
                <button onClick={onBack}><ChevronLeft className="w-6 h-6" /></button>
                <button className="text-sm font-medium bg-white text-black px-5 py-1.5 rounded-full active:scale-95 transition-transform">Save</button>
            </div>

            <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-neutral-950">
                <img 
                    src={image} 
                    className="w-full h-auto max-h-full object-contain transition-all duration-300"
                    style={{ filter: (!isProcessing && !showOriginal) ? getFilterString(selectedStyleId, colorStrength, toneStrength) : 'none' }}
                    alt="Editing"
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

                {isProcessing && selectedStyleId && (
                    <AILoadingOverlay 
                        key={selectedStyleId}
                        duration={6000} 
                        styleId={selectedStyleId} 
                        targetImage={getTargetImage(selectedStyleId)}
                        onComplete={() => setIsProcessing(false)} 
                        onCancel={() => {
                            setIsProcessing(false);
                            setSelectedStyleId(undefined);
                        }}
                    />
                )}

                {showAIColor && selectedStyleId && !selectedStyleId.startsWith('f_') && !isProcessing && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 animate-in fade-in zoom-in duration-300">
                        <XYPad x={colorStrength} y={toneStrength} onChange={(x,y) => {setColorStrength(x); setToneStrength(y);}} />
                    </div>
                )}
            </div>

            <div className="bg-neutral-900 pb-8 pt-4 flex flex-col relative z-10 border-t border-white/10">
                {showAIColor ? (
                    <div className="animate-in slide-in-from-bottom-4 duration-300">
                        <div className="flex justify-between items-center mb-4 px-4">
                            <span className="text-sm font-medium">AI Color Match</span>
                            <button onClick={() => setShowAIColor(false)} className="p-1 bg-white/10 rounded-full"><X className="w-4 h-4 text-white" /></button>
                        </div>
                        <div className="flex gap-4 overflow-x-auto pb-2 px-4 hide-scrollbar items-start">
                            {/* Custom Upload Button */}
                            <button onClick={() => setShowPicker(true)} className="shrink-0 flex flex-col items-center gap-2 opacity-60 hover:opacity-100">
                                <div className="w-14 h-14 rounded-full border-2 border-dashed border-white/50 flex items-center justify-center bg-white/5">
                                    <Upload className="w-5 h-5 text-white" />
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
                                        <div className={`w-14 h-14 rounded-full overflow-hidden border-2 flex items-center justify-center transition-colors ${selectedStyleId === slot.id ? 'border-blue-500' : 'border-transparent bg-white/10'}`}>
                                            <img src={slot.image} className="w-full h-full object-cover pointer-events-none" />
                                        </div>
                                    </button>
                                    <div className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-full">
                                        <span className={`text-[10px] max-w-[48px] truncate ${selectedStyleId === slot.id ? 'text-blue-400 font-medium' : 'text-white'}`}>{slot.name}</span>
                                    </div>
                                </div>
                            ))}

                            {/* Divider */}
                            {customSlots.length > 0 && <div className="w-px h-14 bg-white/10 shrink-0 mx-1"></div>}

                            {/* Presets */}
                            {PRESET_STYLES.filter(s => !s.isCustom).map(style => (
                                <button 
                                    key={style.id}
                                    onClick={() => handleStyleSelect(style.id)}
                                    className={`shrink-0 flex flex-col items-center gap-2 transition-opacity ${selectedStyleId === style.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
                                >
                                    <div className={`w-14 h-14 rounded-full overflow-hidden border-2 flex items-center justify-center transition-colors ${selectedStyleId === style.id ? 'border-blue-500' : 'border-transparent bg-white/10'}`}>
                                        <img src={style.image} className="w-full h-full object-cover" />
                                    </div>
                                    <span className={`text-[10px] ${selectedStyleId === style.id ? 'text-blue-400 font-medium' : 'text-white'}`}>{style.name}</span>
                                </button>
                            ))}

                            {/* Divider for Traditional Filters */}
                            <div className="w-px h-14 bg-white/10 shrink-0 mx-1"></div>

                            {/* Traditional Filters */}
                            {TRADITIONAL_FILTERS.map(filter => (
                                <button 
                                    key={filter.id}
                                    onClick={() => handleStyleSelect(filter.id)}
                                    className={`shrink-0 flex flex-col items-center gap-2 transition-opacity ${selectedStyleId === filter.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
                                >
                                    <div className={`w-14 h-14 rounded-full overflow-hidden border-2 flex items-center justify-center transition-colors ${selectedStyleId === filter.id ? 'border-blue-500' : 'border-transparent bg-white/10'}`}>
                                        <img src={filter.image} className="w-full h-full object-cover" style={{ filter: filter.filter }} />
                                    </div>
                                    <span className={`text-[10px] ${selectedStyleId === filter.id ? 'text-blue-400 font-medium' : 'text-white'}`}>{filter.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex justify-around items-center px-4">
                        <button className="flex flex-col items-center gap-1.5 text-white/50 hover:text-white transition-colors">
                            <Crop className="w-5 h-5" />
                            <span className="text-[10px]">Crop</span>
                        </button>
                        <button className="flex flex-col items-center gap-1.5 text-white/50 hover:text-white transition-colors">
                            <SlidersHorizontal className="w-5 h-5" />
                            <span className="text-[10px]">Adjust</span>
                        </button>
                        <button 
                            onClick={() => setShowAIColor(true)}
                            className="flex flex-col items-center gap-1.5 text-blue-400"
                        >
                            <Palette className="w-5 h-5" />
                            <span className="text-[10px] font-medium">AI Color</span>
                        </button>
                        <button className="flex flex-col items-center gap-1.5 text-white/50 hover:text-white transition-colors">
                            <Wand2 className="w-5 h-5" />
                            <span className="text-[10px]">Magic</span>
                        </button>
                    </div>
                )}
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
