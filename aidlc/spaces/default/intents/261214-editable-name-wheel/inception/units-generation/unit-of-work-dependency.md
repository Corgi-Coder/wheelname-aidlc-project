# Unit Dependencies: Editable Name Wheel

There is a single Unit, U1 `u1-editable-name-wheel`, so the dependency graph has one node and no edges. It is trivially cycle-free.

## Dependency DAG

<!-- Text fallback: one unit, u1-editable-name-wheel, with no dependencies. -->

```mermaid
flowchart LR
  u1["U1 u1-editable-name-wheel (ui)"]
```

U1 depends on no other Unit. It builds and tests against the project as it stands (`index.html`, `tests/wheel.test.js`).

## Integration Points

- **Between Units**: none, because there is only one.
- **Inside U1**: the six blocks call each other as plain functions in the same file (`components.md`, ADR-005). The tests reach them through `window.NameWheel`.
- **External**: browser `localStorage` (SavedState), SVG and CSS transitions (WheelView), the DOM (ListEditor), and timers (AppController).

## Parallel Development Opportunities

None between Units. Inside U1 the pure blocks (Roster, SpinEngine, SavedState) and WheelView have no dependencies on each other (`components.md`). This is noted for whoever builds U1; the build order is decided in Delivery Planning and Code Generation.

## Walking Skeleton

The team does not use a walking skeleton (`team.md`), so no skeleton slice applies.

```yaml
units:
  - name: u1-editable-name-wheel
    kind: ui
    depends_on: []
```
