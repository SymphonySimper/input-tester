import { SvelteSet } from 'svelte/reactivity';

/** Very quick presses stay lit at least this long, so they can be seen. */
const MIN_VISIBLE = 110;

/** Which inputs of a device are down, in the order they were pressed. */
export class Pressed {
	#active = new SvelteSet<string>();
	#since = new Map<string, number>();
	#timers = new Map<string, ReturnType<typeof setTimeout>>();

	has(id: string) {
		return this.#active.has(id);
	}

	get list() {
		return [...this.#active];
	}

	press(id: string) {
		const releasing = this.#cancel(id);
		if (this.#active.has(id) && !releasing) return;
		this.#since.set(id, performance.now());
		this.#active.add(id);
	}

	release(id: string) {
		if (!this.#active.has(id) || this.#timers.has(id)) return;
		const left = MIN_VISIBLE - (performance.now() - (this.#since.get(id) ?? 0));
		if (left > 0) this.#removeIn(id, left);
		else this.#active.delete(id);
	}

	/** For inputs that have no release, such as a scroll step. */
	flash(id: string, duration = MIN_VISIBLE) {
		this.#cancel(id);
		this.#active.add(id);
		this.#removeIn(id, duration);
	}

	clear() {
		for (const id of [...this.#timers.keys()]) this.#cancel(id);
		this.#active.clear();
	}

	#removeIn(id: string, delay: number) {
		this.#timers.set(
			id,
			setTimeout(() => {
				this.#timers.delete(id);
				this.#active.delete(id);
			}, delay)
		);
	}

	#cancel(id: string) {
		clearTimeout(this.#timers.get(id));
		return this.#timers.delete(id);
	}
}
