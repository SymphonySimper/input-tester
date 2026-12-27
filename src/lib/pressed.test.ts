import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Pressed } from './pressed.svelte.ts';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

test('holds several inputs and releases them one by one', () => {
	const pressed = new Pressed();
	pressed.press('a');
	pressed.press('b');
	vi.advanceTimersByTime(5000);
	expect(pressed.list).toEqual(['a', 'b']);
	pressed.release('a');
	expect(pressed.list).toEqual(['b']);
});

test('keeps a quick press visible for a moment', () => {
	const pressed = new Pressed();
	pressed.press('a');
	pressed.release('a');
	expect(pressed.has('a')).toBe(true);
	vi.advanceTimersByTime(200);
	expect(pressed.has('a')).toBe(false);
});

test('a second press during that moment is not cut short', () => {
	const pressed = new Pressed();
	pressed.press('a');
	pressed.release('a');
	pressed.press('a');
	vi.advanceTimersByTime(5000);
	expect(pressed.has('a')).toBe(true);
});

test('flash ends by itself and clear drops everything', () => {
	const pressed = new Pressed();
	pressed.flash('scroll', 300);
	vi.advanceTimersByTime(200);
	pressed.flash('scroll', 300);
	vi.advanceTimersByTime(200);
	expect(pressed.has('scroll')).toBe(true);
	vi.advanceTimersByTime(200);
	expect(pressed.list).toEqual([]);
	pressed.press('a');
	pressed.clear();
	expect(pressed.list).toEqual([]);
});
