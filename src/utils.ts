import { TRADITIONAL_FILTERS } from './constants';

export function getFilterString(styleId: string | undefined, colorStrength: number, toneStrength: number) {
    if (!styleId) return 'none';
    
    // Check if it's a traditional filter
    const tradFilter = TRADITIONAL_FILTERS.find(f => f.id === styleId);
    if (tradFilter) {
        return tradFilter.filter;
    }

    let filter = '';
    
    if (styleId === 'cyberpunk') {
        filter += `hue-rotate(${90 * colorStrength}deg) `;
        filter += `saturate(${100 + 100 * colorStrength}%) `;
        filter += `contrast(${100 + 50 * toneStrength}%) `;
    } else if (styleId === 'vintage') {
        filter += `sepia(${80 * colorStrength}%) `;
        filter += `saturate(${100 - 20 * colorStrength}%) `;
        filter += `contrast(${100 - 20 * toneStrength}%) `;
        filter += `brightness(${100 + 10 * toneStrength}%) `;
    } else if (styleId === 'cinematic') {
        filter += `hue-rotate(${-30 * colorStrength}deg) `;
        filter += `saturate(${100 + 20 * colorStrength}%) `;
        filter += `contrast(${100 + 30 * toneStrength}%) `;
        filter += `brightness(${100 - 10 * toneStrength}%) `;
    } else if (styleId?.startsWith('custom')) {
        // For custom, we just apply a noticeable generic filter to simulate the effect
        filter += `hue-rotate(${180 * colorStrength}deg) `;
        filter += `saturate(${100 + 50 * colorStrength}%) `;
        filter += `sepia(${30 * colorStrength}%) `;
        filter += `contrast(${100 + 20 * toneStrength}%) `;
    }

    return filter.trim() || 'none';
}
