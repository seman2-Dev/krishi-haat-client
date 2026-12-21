import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

// jsdom has no IntersectionObserver (framer-motion's whileInView needs it). Stub: never reports intersection; content is still in the DOM.
class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
if (!('IntersectionObserver' in globalThis)) (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IO;
