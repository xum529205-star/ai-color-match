import React, { useState } from 'react';

interface RenameModalProps {
    onSubmit: (name: string) => void;
    onCancel: () => void;
    defaultName?: string;
    title?: string;
}

export function RenameModal({ onSubmit, onCancel, defaultName = 'Custom Style', title = 'Name your style' }: RenameModalProps) {
    const [name, setName] = useState(defaultName);

    return (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-neutral-900 border border-white/10 p-6 rounded-3xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
                <h3 className="text-lg font-medium text-white mb-4">{title}</h3>
                <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full bg-black/50 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 mb-6"
                    autoFocus
                />
                <div className="flex justify-end gap-3">
                    <button onClick={onCancel} className="px-5 py-2 rounded-full text-white/70 font-medium active:bg-white/10 transition-colors">Cancel</button>
                    <button onClick={() => onSubmit(name || 'Custom Style')} className="px-5 py-2 rounded-full bg-blue-500 text-white font-medium active:bg-blue-600 transition-colors">Save</button>
                </div>
            </div>
        </div>
    );
}
