import { useEffect } from 'react';

export interface Shortcut {
    key: string;
    ctrlKey?: boolean;
    altKey?: boolean;
    shiftKey?: boolean;
    metaKey?: boolean;
    description: string;
    action: () => void;
}

export const useKeyboardShortcuts = (shortcuts: Array<Shortcut>) => {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Don't trigger if focus is on form elements
            const target = event.target as HTMLElement;
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) {
                return;
            }

            for (const shortcut of shortcuts) {
                if (
                    event.key.toLowerCase() === shortcut.key.toLowerCase() &&
                    !!shortcut.ctrlKey === event.ctrlKey &&
                    !!shortcut.altKey === event.altKey &&
                    !!shortcut.shiftKey === event.shiftKey &&
                    !!shortcut.metaKey === event.metaKey
                ) {
                    event.preventDefault();
                    shortcut.action();
                    return;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts]);
};
