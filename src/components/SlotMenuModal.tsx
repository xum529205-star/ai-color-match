import React from 'react';
import { Edit2, Trash2, ArrowLeft, ArrowRight, X } from 'lucide-react';

export function SlotMenuModal({ 
    onClose, onRename, onDelete, onMoveLeft, onMoveRight, canMoveLeft, canMoveRight 
}: { 
    onClose: () => void, onRename: () => void, onDelete: () => void, 
    onMoveLeft: () => void, onMoveRight: () => void, 
    canMoveLeft: boolean, canMoveRight: boolean 
}) {
    return (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-neutral-900 rounded-2xl w-64 overflow-hidden shadow-2xl border border-white/10" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-white/10 flex justify-between items-center">
                    <span className="font-medium text-white">Style Options</span>
                    <button onClick={onClose}><X className="w-5 h-5 text-white/50 hover:text-white transition-colors" /></button>
                </div>
                <div className="flex flex-col">
                    <button onClick={() => { onRename(); onClose(); }} className="flex items-center gap-3 p-4 hover:bg-white/5 text-white text-left transition-colors">
                        <Edit2 className="w-4 h-4" /> Rename Style
                    </button>
                    <div className="flex border-y border-white/5">
                        <button disabled={!canMoveLeft} onClick={() => { onMoveLeft(); onClose(); }} className="flex-1 flex justify-center items-center p-4 hover:bg-white/5 disabled:opacity-30 text-white transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div className="w-px bg-white/5" />
                        <button disabled={!canMoveRight} onClick={() => { onMoveRight(); onClose(); }} className="flex-1 flex justify-center items-center p-4 hover:bg-white/5 disabled:opacity-30 text-white transition-colors">
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                    <button onClick={() => { onDelete(); onClose(); }} className="flex items-center gap-3 p-4 hover:bg-white/5 text-red-500 text-left transition-colors">
                        <Trash2 className="w-4 h-4" /> Delete Style
                    </button>
                </div>
            </div>
        </div>
    );
}
