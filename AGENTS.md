# Input tester

Shows which inputs of a device are pressed, with one page per device: mouse (`/`) and keyboard (`/keyboard`). Controller support may follow.

- SvelteKit with `adapter-static`. Follow the official Svelte and SvelteKit docs for setup and conventions.
- To add a device, create its route and list it in `src/lib/devices.ts`. Keep what is down in a `Pressed` (`src/lib/pressed.svelte.ts`) and show it with `Readout.svelte`.
- Mouse state comes from `MouseEvent.buttons`, so simultaneous holds stay correct. Don't track buttons from individual down/up events.
- Keyboard keys are identified by `KeyboardEvent.code`, the physical key. The drawn layout is in `src/lib/keys.ts`.
- The look is minimal and subtle: soft shading, fine outlines, one quiet accent. Colours are variables in `src/app.css`, for light and dark.
- Build links with `resolve()` from `$app/paths`: the site is served from a subpath.
- Run `pnpm run lint`, `pnpm run check` and `pnpm run test` before committing, and test combinations in light and dark after visual changes.
- Pushing to `main` deploys.
- Dependabot opens weekly update PRs. `check.yml` runs the same checks on every PR.

## Commits

Linux kernel style: `subsystem: summary`. Use `repo` for repository setup and conventions (e.g. `repo: add readme`), `treewide` for changes spanning the whole tree, and `mouse`, `keyboard`, `ui`, `ci` or `deps` for those parts.
