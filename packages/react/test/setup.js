/**
 * setup.js - ambiente dos testes dos wrappers React.
 * Mesmas lacunas do jsdom cobertas no core (ver packages/core/test/setup.js).
 */
import {afterEach} from 'vitest';
import {cleanup} from '@testing-library/react';

if (typeof globalThis.localStorage === 'undefined') {
    const mapa = new Map();
    const storage = {
        getItem: (k) => (mapa.has(String(k)) ? mapa.get(String(k)) : null),
        setItem: (k, v) => mapa.set(String(k), String(v)),
        removeItem: (k) => mapa.delete(String(k)),
        clear: () => mapa.clear(),
        key: (i) => Array.from(mapa.keys())[i] ?? null,
        get length() {
            return mapa.size;
        }
    };
    globalThis.localStorage = storage;
    if (typeof globalThis.window !== 'undefined') {
        globalThis.window.localStorage = storage;
    }
}

Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    get: () => window.innerWidth
});
Object.defineProperty(document.documentElement, 'clientHeight', {
    configurable: true,
    get: () => window.innerHeight
});

afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
    localStorage.clear();
});
