import { describe, expect, it, vi, beforeEach } from 'vitest';
import { storage } from './storage';

describe('storage utility', () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.unstubAllGlobals();
    });

    it('sets and gets a value from localStorage', () => {
        storage.set('test_key', 'test_value');
        expect(storage.get('test_key')).toBe('test_value');
        expect(window.localStorage.getItem('test_key')).toBe('test_value');
    });

    it('removes a value from localStorage', () => {
        storage.set('test_key', 'test_value');
        storage.remove('test_key');
        expect(storage.get('test_key')).toBeNull();
    });

    it('returns null for non-existent keys', () => {
        expect(storage.get('non_existent')).toBeNull();
    });
});
