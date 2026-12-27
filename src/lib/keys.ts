export interface Key {
	/** `KeyboardEvent.code`: the physical key, whatever the layout. */
	code: string;
	/** Short text on the keycap. */
	label: string;
	/** Full name in the readout. */
	name: string;
	/** Position and size, in key widths. */
	x: number;
	y: number;
	w: number;
	h: number;
}

/** A number is a gap. Otherwise: code, label, name (default: the label), width, height. */
type Item = number | [code: string, label: string, name?: string, w?: number, h?: number];

function row(x: number, y: number, items: Item[]): Key[] {
	const keys: Key[] = [];
	for (const item of items) {
		if (typeof item === 'number') {
			x += item;
			continue;
		}
		const [code, label, name = label, w = 1, h = 1] = item;
		keys.push({ code, label, name, x, y, w, h });
		x += w;
	}
	return keys;
}

const letters = (text: string): Item[] => [...text].map((c) => [`Key${c}`, c]);
const digits = (text: string): Item[] => [...text].map((c) => [`Digit${c}`, c]);
const pad = (text: string): Item[] => [...text].map((c) => [`Numpad${c}`, c, `Num ${c}`]);
const f = (from: number): Item[] => [0, 1, 2, 3].map((i): Item => [`F${from + i}`, `F${from + i}`]);

const NAV = 15.25;
const PAD = 18.5;

/** A full-size ANSI keyboard. */
export const keys: Key[] = [
	...row(0, 0, [['Escape', 'Esc'], 1, ...f(1), 0.5, ...f(5), 0.5, ...f(9)]),
	...row(0, 1.25, [
		['Backquote', '`'],
		...digits('1234567890'),
		['Minus', '-'],
		['Equal', '='],
		['Backspace', 'Backspace', undefined, 2]
	]),
	...row(0, 2.25, [
		['Tab', 'Tab', undefined, 1.5],
		...letters('QWERTYUIOP'),
		['BracketLeft', '['],
		['BracketRight', ']'],
		['Backslash', '\\', undefined, 1.5]
	]),
	...row(0, 3.25, [
		['CapsLock', 'Caps', 'Caps Lock', 1.75],
		...letters('ASDFGHJKL'),
		['Semicolon', ';'],
		['Quote', "'"],
		['Enter', 'Enter', undefined, 2.25]
	]),
	...row(0, 4.25, [
		['ShiftLeft', 'Shift', 'Left Shift', 2.25],
		...letters('ZXCVBNM'),
		['Comma', ','],
		['Period', '.'],
		['Slash', '/'],
		['ShiftRight', 'Shift', 'Right Shift', 2.75]
	]),
	...row(0, 5.25, [
		['ControlLeft', 'Ctrl', 'Left Ctrl', 1.25],
		['MetaLeft', 'Meta', 'Left Meta', 1.25],
		['AltLeft', 'Alt', 'Left Alt', 1.25],
		['Space', '', 'Space', 6.25],
		['AltRight', 'Alt', 'Right Alt', 1.25],
		['MetaRight', 'Meta', 'Right Meta', 1.25],
		['ContextMenu', 'Menu', undefined, 1.25],
		['ControlRight', 'Ctrl', 'Right Ctrl', 1.25]
	]),
	...row(NAV, 0, [
		['PrintScreen', 'PrtSc', 'Print Screen'],
		['ScrollLock', 'ScrLk', 'Scroll Lock'],
		['Pause', 'Pause']
	]),
	...row(NAV, 1.25, [
		['Insert', 'Ins', 'Insert'],
		['Home', 'Home'],
		['PageUp', 'PgUp', 'Page Up']
	]),
	...row(NAV, 2.25, [
		['Delete', 'Del', 'Delete'],
		['End', 'End'],
		['PageDown', 'PgDn', 'Page Down']
	]),
	...row(NAV + 1, 4.25, [['ArrowUp', '↑', 'Up']]),
	...row(NAV, 5.25, [
		['ArrowLeft', '←', 'Left'],
		['ArrowDown', '↓', 'Down'],
		['ArrowRight', '→', 'Right']
	]),
	...row(PAD, 1.25, [
		['NumLock', 'Num', 'Num Lock'],
		['NumpadDivide', '/', 'Num /'],
		['NumpadMultiply', '*', 'Num *'],
		['NumpadSubtract', '-', 'Num -']
	]),
	...row(PAD, 2.25, [...pad('789'), ['NumpadAdd', '+', 'Num +', 1, 2]]),
	...row(PAD, 3.25, pad('456')),
	...row(PAD, 4.25, [...pad('123'), ['NumpadEnter', 'Enter', 'Num Enter', 1, 2]]),
	...row(PAD, 5.25, [
		['Numpad0', '0', 'Num 0', 2],
		['NumpadDecimal', '.', 'Num .']
	])
];

export const WIDTH = 22.5;
export const HEIGHT = 6.25;
