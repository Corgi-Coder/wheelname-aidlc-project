# Units Generation Questions

Context:
- The six building blocks from Domain Design (`components.md`) all live in one file, `index.html`, with their tests in `tests/wheel.test.js`.
- There is nothing to deploy: the app is released by merging into `master` (`team.md`).
- One person builds it.

A Unit is a piece of the work that is designed and built as one step in Construction. Each Unit gets its own Functional Design and Code Generation.

Already fixed, so not asked:
- **Deployment model**: one file, opened from disk.
- **Integration between Units**: plain function calls inside the same file, through the `window.NameWheel` blocks (ADR-005).

## Q1. How should the work be split into Units?

A. **One Unit for the whole change**: every block is in one file and one person builds it, so one Unit avoids parallel work clashing in the same file, and avoids repeating the design and build steps three times. Inside the Unit, the build still goes test-first, one block at a time (recommended).
B. **Three Units by layer**:
   - U1, the rules: Roster, SpinEngine and SavedState.
   - U2, the wheel drawing: WheelView.
   - U3, the list editor and wiring: ListEditor and AppController, which depends on U1 and U2.
   U1 and U2 could be built in parallel, but both edit `index.html`, so merging would need care.
C. **Four Units by feature**: list editing; the wheel and spinning; removing the winner; remembering. These are closest to the stories, but each touches most blocks, so they form a chain and repeat work on the same code.
X. Other (please specify)

[Answer]: A
