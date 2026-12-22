import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { useKeyboardShortcuts } from './useKeyboardShortcuts';

describe('useKeyboardShortcuts', () => {
    let addEventListenerSpy: any;
    let removeEventListenerSpy: any;

    beforeEach(() => {
        addEventListenerSpy = vi.spyOn(window, 'addEventListener');
        removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
        vi.clearAllMocks();
    });

    it('adds and removes keydown event listener', () => {
        const { unmount } = renderHook(() => useKeyboardShortcuts([]));

        expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));

        unmount();

        expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    });

    it('triggers shortcut action when exact keys match', () => {
        const actionMock = vi.fn();
        const shortcuts = [{
            key: 's',
            ctrlKey: true,
            description: 'Save',
            action: actionMock
        }];

        renderHook(() => useKeyboardShortcuts(shortcuts));

        // Get the registered handler
        const handler = addEventListenerSpy.mock.calls[0][1];

        // Simulate Ctrl+S event
        const event = new KeyboardEvent('keydown', {
            key: 'S', // Testing case-insensitivity
            ctrlKey: true,
            altKey: false,
            shiftKey: false,
            metaKey: false
        });

        // Mock preventDefault
        event.preventDefault = vi.fn();

        // Fire the event handler manually
        const eventTarget = document.createElement('div');
        Object.defineProperty(event, 'target', { value: eventTarget });
        handler(event);

        expect(event.preventDefault).toHaveBeenCalled();
        expect(actionMock).toHaveBeenCalledTimes(1);
    });

    it('ignores input events occurring inside form elements', () => {
        const actionMock = vi.fn();
        const shortcuts = [{
            key: 'f',
            description: 'Find',
            action: actionMock
        }];

        renderHook(() => useKeyboardShortcuts(shortcuts));
        const handler = addEventListenerSpy.mock.calls[0][1];

        // Simulate typing "f" inside an input box
        const event = new KeyboardEvent('keydown', { key: 'f' });
        const inputElement = document.createElement('input');
        Object.defineProperty(event, 'target', { value: inputElement });

        handler(event);

        expect(actionMock).not.toHaveBeenCalled();
    });
});
