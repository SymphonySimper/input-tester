# Mouse tester

A single-page mouse tester: `index.html` holds all markup, styles and script. No dependencies and no build step.

- Button state comes from `MouseEvent.buttons` in `sync()`, so simultaneous holds stay correct. Don't track buttons from individual down/up events.
- Test chords (left + right + wheel), holds, scrolling, and light and dark mode after changes.
- GitHub Pages serves the root of the default branch, so pushing there deploys.

## Commits

Linux kernel style: `subsystem: summary`. Use `repo` for repository setup and conventions (e.g. `repo: add readme`), `treewide` for changes spanning the whole tree, and `ui` for the page.
