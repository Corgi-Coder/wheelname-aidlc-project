/*
 * Name Wheel tests. Loaded only when index.html is opened with "?test".
 * Run headlessly with the command in unit-test-instructions.md, or open
 * index.html?test in a browser and read the results at the bottom of the page.
 */
(function () {
  'use strict';

  // ---- Minimal test runner -------------------------------------------------
  var out = document.getElementById('test-results');
  if (!out) {
    out = document.createElement('pre');
    out.id = 'test-results';
    document.body.appendChild(out);
  }
  var tests = [];
  var hadUncaughtError = false;

  function test(name, fn) { tests.push({ name: name, fn: fn }); }
  function assert(condition, message) {
    if (!condition) throw new Error(message || 'assertion failed');
  }
  function assertEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error((message ? message + ': ' : '') + 'expected ' +
        JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
    }
  }
  function writeLine(text) { out.textContent += text + '\n'; }

  window.addEventListener('error', function (event) {
    hadUncaughtError = true;
    writeLine('FAIL uncaught error: ' + event.message);
    out.setAttribute('data-status', 'fail');
  });

  function runAll() {
    var passed = 0;
    tests.forEach(function (t) {
      try {
        var note = t.fn();
        passed += 1;
        writeLine('PASS ' + t.name + (note ? ' (' + note + ')' : ''));
      } catch (err) {
        writeLine('FAIL ' + t.name + ': ' + (err && err.message ? err.message : String(err)));
      }
    });
    var ok = passed === tests.length && tests.length > 0 && !hadUncaughtError;
    writeLine(ok ? 'ALL TESTS PASSED (' + passed + '/' + tests.length + ')'
      : 'TESTS FAILED (' + passed + '/' + tests.length + ')');
    out.setAttribute('data-status', ok ? 'pass' : 'fail');
  }

  // ---- Helpers -------------------------------------------------------------
  var NW = window.NameWheel;
  assert(NW, 'window.NameWheel is missing');

  // Returns a random function that yields the listed numbers in turn and
  // fails loudly once they run out, so an unexpected extra spin is caught.
  function fixedRandom(values) {
    let i = 0;
    const fn = () => {
      if (i >= values.length) throw new Error('fixedRandom exhausted after ' + values.length + ' values');
      fn.calls += 1;
      return values[i++];
    };
    fn.calls = 0;
    return fn;
  }

  // Calls fn(stub, getter) with a Map-backed stand-in for localStorage, so the
  // real saved list is never read or written by a test. `variant` makes it
  // fail like a blocked browser: 'throw-on-read', 'throw-on-write' or
  // 'throw-from-getter' (reading window.localStorage itself throws).
  function withStorageStub(fn, variant) {
    const map = new Map();
    const stub = {
      map: map,
      setCalls: 0,
      getItem: (key) => {
        if (variant === 'throw-on-read') throw new Error('stub: reading storage is blocked');
        return map.has(String(key)) ? map.get(String(key)) : null;
      },
      setItem: (key, value) => {
        if (variant === 'throw-on-write') throw new Error('stub: writing storage is blocked');
        stub.setCalls += 1;
        map.set(String(key), String(value));
      },
      removeItem: (key) => { map.delete(String(key)); }
    };
    const getter = () => {
      if (variant === 'throw-from-getter') throw new Error('stub: storage is not available');
      return stub;
    };
    return fn(stub, getter);
  }

  function assertThrows(fn, message) {
    var threw = false;
    try { fn(); } catch (e) { threw = true; }
    assert(threw, message || 'expected an error to be thrown');
  }

  // ---- Roster: pure list rules (R1-R8) -------------------------------------
  const DEFAULT_NAMES = ['Adam', 'Brett', 'Charlie', 'Derek', 'Eric'];
  const namesOf = (roster) => roster.getEntries().map((e) => e.name);
  const idOf = (roster, name, nth) => {
    const matches = roster.getEntries().filter((e) => e.name === name);
    const entry = matches[nth || 0];
    assert(entry, 'no entry named ' + JSON.stringify(name));
    return entry.id;
  };
  const assertList = (actual, expected, message) => {
    assertEqual(JSON.stringify(actual), JSON.stringify(expected), message);
  };
  const assertRefused = (result, code, message) => {
    assert(result && result.ok === false, (message || 'result') + ': expected a refusal, got ' + JSON.stringify(result));
    assertEqual(result.code, code, message || 'refusal code');
  };

  test('R1 a new roster starts with Adam..Eric in order 1-5, removal off, nothing waiting (BR5.2, FR7.2, AC4.2.1)', () => {
    const roster = NW.createRoster();
    const state = roster.getState();
    assertList(state.entries.map((e) => e.name), DEFAULT_NAMES, 'names');
    assertList(state.entries.map((e) => e.order), [1, 2, 3, 4, 5], 'orders');
    assertEqual(state.removeWinner, false, 'removeWinner');
    assertEqual(state.waiting.length, 0, 'waiting');
    assertEqual(state.locked, false, 'locked');
    const ids = state.entries.map((e) => e.id);
    assertEqual(new Set(ids).size, 5, 'every entry has its own id');
  });

  test('R2 add trims and appends with the next order; refuses EMPTY, TOO_LONG (code points) and TOO_MANY (BR1.1, BR1.2, AC1.1.1-AC1.1.5)', () => {
    const roster = NW.createRoster();
    const added = roster.add('  Al  ');
    assertEqual(added.ok, true, 'add "  Al  "');
    assertList(namesOf(roster), DEFAULT_NAMES.concat(['Al']), 'Al appended, trimmed');
    assertEqual(roster.getEntries()[5].order, 6, 'next order');
    assertRefused(roster.add(''), 'EMPTY', 'empty');
    assertRefused(roster.add('   '), 'EMPTY', 'spaces only');
    assertRefused(roster.add('a'.repeat(21)), 'TOO_LONG', '21 characters');
    assertRefused(roster.add('\u{1F600}'.repeat(21)), 'TOO_LONG', '21 emoji');
    assertEqual(roster.add('\u{1F600}'.repeat(20)).ok, true, '20 emoji count as 20 characters');
    assertEqual(roster.add('b'.repeat(20)).ok, true, '20 characters');
    assertEqual(roster.add('Adam').ok, true, 'a repeated name is its own entry');
    assertEqual(namesOf(roster).filter((n) => n === 'Adam').length, 2, 'two Adam entries');
    while (roster.getEntries().length < 12) assertEqual(roster.add('X').ok, true, 'fill to 12');
    const before = JSON.stringify(roster.getState());
    assertRefused(roster.add('Zed'), 'TOO_MANY', 'add at 12');
    assertEqual(JSON.stringify(roster.getState()), before, 'state unchanged after TOO_MANY');
    assertThrows(() => roster.add(42), 'a non-text name must be rejected');
  });

  test('R3 edit by id keeps id and order; a refused edit leaves the entry unchanged (BR1.3, AC1.2.1, AC1.2.4)', () => {
    const roster = NW.createRoster();
    const id = idOf(roster, 'Charlie');
    assertEqual(roster.edit(id, ' Charlotte ').ok, true, 'edit');
    const entry = roster.getEntries()[2];
    assertEqual(entry.name, 'Charlotte', 'new name, trimmed, same place');
    assertEqual(entry.id, id, 'same id');
    assertEqual(entry.order, 3, 'same order');
    const brett = idOf(roster, 'Brett');
    assertRefused(roster.edit(brett, ''), 'EMPTY', 'cleared');
    assertRefused(roster.edit(brett, 'x'.repeat(21)), 'TOO_LONG', '21 characters');
    assertEqual(roster.getEntries()[1].name, 'Brett', 'Brett unchanged');
    assertEqual(roster.edit(brett, 'Adam').ok, true, 'editing to match another name is allowed (FR1.7)');
    assertThrows(() => roster.edit(9999, 'Nobody'), 'an unknown id must be rejected');
  });

  test('R4 remove by id; TOO_FEW at 2; repeated names stay separate entries (BR1.4, BR1.5, AC1.3.1-AC1.3.3)', () => {
    const roster = NW.createRoster();
    roster.add('Adam');
    const secondAdam = idOf(roster, 'Adam', 1);
    assertEqual(roster.remove(secondAdam).ok, true, 'remove the second Adam');
    assertList(namesOf(roster), DEFAULT_NAMES, 'only the second Adam went');
    assertEqual(roster.getEntries()[0].id !== secondAdam, true, 'the first Adam stays');
    assertEqual(roster.remove(idOf(roster, 'Brett')).ok, true, 'remove Brett');
    assertList(namesOf(roster), ['Adam', 'Charlie', 'Derek', 'Eric'], 'Brett gone');
    roster.remove(idOf(roster, 'Derek'));
    roster.remove(idOf(roster, 'Eric'));
    assertList(namesOf(roster), ['Adam', 'Charlie'], 'two left');
    assertRefused(roster.remove(idOf(roster, 'Adam')), 'TOO_FEW', 'remove at 2');
    assertList(namesOf(roster), ['Adam', 'Charlie'], 'nothing removed at 2');
  });

  test('R5 while locked every change is refused with LOCKED; unlocked, adding works again (BR1.2-BR1.4, FR1.9, AC1.5.1, AC1.5.2)', () => {
    const roster = NW.createRoster();
    roster.setLocked(true);
    assertEqual(roster.isLocked(), true, 'isLocked');
    const before = JSON.stringify(roster.getState().entries);
    assertRefused(roster.add('Fiona'), 'LOCKED', 'add');
    assertRefused(roster.edit(idOf(roster, 'Adam'), 'Al'), 'LOCKED', 'edit');
    assertRefused(roster.remove(idOf(roster, 'Adam')), 'LOCKED', 'remove');
    assertRefused(roster.setRemoveWinner(true), 'LOCKED', 'setting');
    assertEqual(JSON.stringify(roster.getState().entries), before, 'entries unchanged');
    assertEqual(roster.getState().removeWinner, false, 'setting unchanged');
    roster.setLocked(false);
    assertEqual(roster.add('Fiona').ok, true, 'add after unlock');
  });

  test('R6 with removal on and more than 2 entries the winner moves to waiting with the next takenOffSeq (BR4.1, BR4.2, AC3.1.2-AC3.1.4)', () => {
    const off = NW.createRoster();
    assertEqual(off.outcomeFor(idOf(off, 'Brett')), 'keep', 'removal off: outcome');
    assertEqual(off.applySpinResult(idOf(off, 'Brett')).ok, true, 'removal off: apply');
    assertList(namesOf(off), DEFAULT_NAMES, 'removal off leaves the list unchanged');

    const roster = NW.createRoster();
    assertEqual(roster.setRemoveWinner(true).ok, true, 'turn removal on');
    roster.add('Adam');
    const secondAdam = idOf(roster, 'Adam', 1);
    assertEqual(roster.outcomeFor(secondAdam), 'remove', 'outcome');
    const result = roster.applySpinResult(secondAdam);
    assertEqual(result.ok, true, 'apply');
    assertEqual(result.outcome, 'removed', 'outcome reported');
    assertList(namesOf(roster), DEFAULT_NAMES, 'only the second Adam left the list');
    roster.applySpinResult(idOf(roster, 'Brett'));
    assertList(namesOf(roster), ['Adam', 'Charlie', 'Derek', 'Eric'], 'Brett left the list');
    assertList(roster.getState().waiting, [
      { name: 'Adam', order: 6, takenOffSeq: 1 },
      { name: 'Brett', order: 2, takenOffSeq: 2 }
    ], 'waiting entries keep their order and get rising takenOffSeq');
    roster.setRemoveWinner(false);
    roster.applySpinResult(idOf(roster, 'Charlie'));
    assertEqual(roster.getState().waiting.length, 2, 'turning removal off keeps the waiting entries waiting (FR6.5)');
  });

  test('R7 returns follow the original order: E1, E1b, E2, E3 and E4 (BR4.3, AC3.2.1, AC3.2.3, AC3.2.4)', () => {
    // E1 / E1b: Brett and Derek are taken off, Fiona added, Adam removed by the user.
    const e1 = NW.createRoster();
    e1.setRemoveWinner(true);
    e1.applySpinResult(idOf(e1, 'Brett'));
    e1.applySpinResult(idOf(e1, 'Derek'));
    e1.add('Fiona');
    e1.remove(idOf(e1, 'Adam'));
    assertList(namesOf(e1), ['Charlie', 'Eric', 'Fiona'], 'E1 list before the return');
    e1.remove(idOf(e1, 'Charlie'));
    assertEqual(e1.outcomeFor(idOf(e1, 'Eric')), 'return', 'E1b outcome');
    const e1b = e1.applySpinResult(idOf(e1, 'Eric'));
    assertEqual(e1b.outcome, 'returned', 'E1b returned');
    assertEqual(e1b.code, 'ALL_BACK', 'E1b message');
    assertList(namesOf(e1), ['Brett', 'Derek', 'Eric', 'Fiona'], 'E1b list');
    assertEqual(e1.getState().waiting.length, 0, 'E1b nothing waiting');

    // E1 proper: the same, but Fiona is the third winner, so Charlie stays.
    const e1p = NW.createRoster();
    e1p.setRemoveWinner(true);
    e1p.applySpinResult(idOf(e1p, 'Brett'));
    e1p.applySpinResult(idOf(e1p, 'Derek'));
    e1p.add('Fiona');
    e1p.remove(idOf(e1p, 'Adam'));
    e1p.applySpinResult(idOf(e1p, 'Fiona'));
    e1p.applySpinResult(idOf(e1p, 'Eric'));
    assertList(namesOf(e1p), ['Brett', 'Charlie', 'Derek', 'Eric', 'Fiona'], 'E1 list after the return');

    // E2: no edits; Charlie, Adam, Eric taken off; the next spin lands on Derek.
    const e2 = NW.createRoster();
    e2.setRemoveWinner(true);
    ['Charlie', 'Adam', 'Eric'].forEach((name) => e2.applySpinResult(idOf(e2, name)));
    assertList(namesOf(e2), ['Brett', 'Derek'], 'E2 two left');
    assertEqual(e2.applySpinResult(idOf(e2, 'Derek')).code, 'ALL_BACK', 'E2 message');
    assertList(namesOf(e2), DEFAULT_NAMES, 'E2 exactly Adam..Eric again');

    // E3: 2 entries and 15 waiting; the 10 lowest takenOffSeq return.
    const waiting = [];
    for (let i = 0; i < 15; i++) {
      waiting.push({ name: 'W' + (i + 1), order: 3 + i, takenOffSeq: 15 - i });
    }
    const e3 = NW.createRoster({
      entries: [{ name: 'A', order: 1 }, { name: 'B', order: 2 }],
      waiting: waiting,
      removeWinner: true
    });
    const r3 = e3.applySpinResult(idOf(e3, 'A'));
    assertEqual(r3.code, 'SOME_BACK', 'E3 code');
    assertEqual(r3.count, 10, 'E3 count');
    assertEqual(r3.left, 5, 'E3 left');
    assertEqual(e3.getEntries().length, 12, 'E3 12 entries');
    // takenOffSeq 1..10 belong to W15..W6 (orders 17..8); W1..W5 keep waiting.
    assertList(namesOf(e3), ['A', 'B', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12', 'W13', 'W14', 'W15'], 'E3 sorted by order');
    assertList(e3.getState().waiting.map((w) => w.name).sort(), ['W1', 'W2', 'W3', 'W4', 'W5'], 'E3 still waiting');

    // E4: Adam(1), Charlie(3) left, Brett(2) waiting; Charlie wins and keeps its id.
    const e4 = NW.createRoster({
      entries: [{ name: 'Adam', order: 1 }, { name: 'Charlie', order: 3 }],
      waiting: [{ name: 'Brett', order: 2, takenOffSeq: 1 }],
      removeWinner: true
    });
    const charlie = idOf(e4, 'Charlie');
    e4.applySpinResult(charlie);
    assertList(namesOf(e4), ['Adam', 'Brett', 'Charlie'], 'E4 list');
    assertEqual(e4.getEntries()[2].id, charlie, 'E4 Charlie keeps its id at index 2');
  });

  test('R8 2 left with none waiting gives TOO_FEW and no change; user changes never touch waiting (BR4.4, BR4.5, AC3.2.2, AC3.2.5)', () => {
    const roster = NW.createRoster({ entries: [{ name: 'Adam', order: 1 }, { name: 'Brett', order: 2 }], waiting: [], removeWinner: true });
    assertEqual(roster.outcomeFor(idOf(roster, 'Adam')), 'too-few', 'outcome');
    const before = JSON.stringify(roster.getState());
    assertRefused(roster.applySpinResult(idOf(roster, 'Adam')), 'TOO_FEW', 'apply');
    assertEqual(JSON.stringify(roster.getState()), before, 'no change');

    const mixed = NW.createRoster();
    mixed.setRemoveWinner(true);
    mixed.applySpinResult(idOf(mixed, 'Brett'));
    const waitingBefore = JSON.stringify(mixed.getState().waiting);
    mixed.add('Fiona');
    mixed.edit(idOf(mixed, 'Charlie'), 'Charlotte');
    mixed.remove(idOf(mixed, 'Derek'));
    assertEqual(JSON.stringify(mixed.getState().waiting), waitingBefore, 'waiting untouched by user changes');
    mixed.remove(idOf(mixed, 'Adam'));
    mixed.remove(idOf(mixed, 'Eric'));
    assertList(namesOf(mixed), ['Charlotte', 'Fiona'], 'user changes kept');
    mixed.applySpinResult(idOf(mixed, 'Fiona'));
    assertList(namesOf(mixed), ['Brett', 'Charlotte', 'Fiona'], 'only Brett returns; Derek, Adam and Eric stay gone');
  });

  // ---- SpinEngine: fair pick and left-pointer angles (T1-T6, S1-S6) --------
  // BR2.1, written out independently of the app: with n slices of s = 360/n
  // degrees and the wheel turned clockwise by `rotation`, the wheel angle under
  // the left pointer (270 degrees) is a = (270 - rotation) mod 360, and slice i
  // covers wheel angles [270 - s/2 + i*s, 270 + s/2 + i*s).
  const mod360 = (deg) => ((deg % 360) + 360) % 360;
  const sliceUnderPointer = (rotation, n) => {
    const s = 360 / n;
    const a = mod360(270 - rotation);
    return Math.floor(mod360(a - 270 + s / 2) / s) % n;
  };
  // Degrees from the slice's leading edge to the pointer (0..s).
  const offsetInSlice = (rotation, n, index) => {
    const s = 360 / n;
    return mod360(mod360(270 - rotation) - (270 - s / 2 + index * s));
  };
  const assertClearOfEdges = (rotation, n, index, label) => {
    const s = 360 / n;
    const offset = offsetInSlice(rotation, n, index);
    assert(offset >= 5, label + ': only ' + offset.toFixed(3) + ' degrees from the leading edge');
    assert(s - offset >= 5, label + ': only ' + (s - offset).toFixed(3) + ' degrees from the trailing edge');
  };
  const sharesOf = (n, picks) => {
    const counts = new Array(n).fill(0);
    for (let i = 0; i < picks; i++) counts[NW.pickIndex(Math.random(), n)] += 1;
    return counts.map((c) => c / picks);
  };

  test('T1 (rewritten for n names) with 5 names each slice gets 18-22% of 10,000 picks (BR3.2, FR4.1, AC2.4.1)', () => {
    const shares = sharesOf(5, 10000);
    shares.forEach((share, index) => {
      assert(share >= 0.18 && share <= 0.22, 'slice ' + index + ' won ' + (share * 100).toFixed(2) + '% of picks, outside 18-22%');
    });
    return shares.map((s) => (s * 100).toFixed(1) + '%').join(', ');
  });

  test('T2 (rewritten for n names) pickIndex clamps out-of-range numbers and rejects bad input (BR3.2 edge)', () => {
    assertEqual(NW.pickIndex(1, 5), 4, 'rand 1 is clamped');
    assertEqual(NW.pickIndex(-0.1, 5), 0, 'negative rand is clamped');
    for (let i = 0; i < 1000; i++) {
      const index = NW.pickIndex(Math.random(), 7);
      assert(index >= 0 && index <= 6 && index % 1 === 0, 'index out of range: ' + index);
    }
    assertThrows(() => NW.pickIndex(NaN, 5), 'NaN must be rejected');
    assertThrows(() => NW.pickIndex('0.5', 5), 'a string must be rejected');
    assertThrows(() => NW.pickIndex(0.5, 1), 'n = 1 must be rejected');
    assertThrows(() => NW.pickIndex(0.5, 13), 'n = 13 must be rejected');
    assertThrows(() => NW.pickIndex(0.5, 2.5), 'a fractional n must be rejected');
  });

  test('T3 (rewritten for n names) with 5 names targetRotation lands inside the slice, at least 5 degrees from both edges (BR3.3, FR4.2)', () => {
    for (let index = 0; index < 5; index++) {
      [0, 0.5, 0.999999].forEach((rand) => {
        const rotation = NW.targetRotation(index, 5, 0, rand);
        assertEqual(NW.indexAtPointer(rotation, 5), index, 'index ' + index + ' rand ' + rand + ' indexAtPointer');
        assertClearOfEdges(rotation, 5, index, 'index ' + index + ' rand ' + rand);
      });
    }
    assertThrows(() => NW.targetRotation(5, 5, 0, 0.5), 'index 5 of 5 must be rejected');
    assertThrows(() => NW.targetRotation(1.5, 5, 0, 0.5), 'a fractional index must be rejected');
    assertThrows(() => NW.targetRotation(1, 5, NaN, 0.5), 'a bad current rotation must be rejected');
  });

  test('T4 targetRotation includes at least 5 full turns (FR3.3 feel)', () => {
    assert(NW.EXTRA_TURNS >= 5, 'EXTRA_TURNS is ' + NW.EXTRA_TURNS);
    for (let index = 0; index < 5; index++) {
      [0, 0.5, 0.999999].forEach((rand) => {
        const rotation = NW.targetRotation(index, 5, 0, rand);
        assert(rotation >= 5 * 360, 'index ' + index + ' rand ' + rand + ': rotation ' + rotation + ' is under 5 turns');
      });
    }
  });

  test('T5 spin engine: start() from idle returns the winner and moves to spinning (happy path)', () => {
    const engine = NW.createSpinEngine(fixedRandom([0.5, 0.25]));
    assertEqual(engine.getPhase(), 'idle', 'initial phase');
    const result = engine.start(5);
    assert(result, 'start() returned nothing');
    assertEqual(result.index, 2, 'winner index for rand 0.5 (Charlie in the default list)');
    assertEqual(NW.indexAtPointer(result.rotation, 5), result.index, 'rotation stops on the winner');
    assertEqual(engine.getPhase(), 'spinning', 'phase after start');
    assertEqual(engine.stop(false), result, 'stop() returns the same result');
    assertEqual(engine.getPhase(), 'stopped', 'phase after stop');
  });

  test('T6 spin engine: a second start() while spinning is refused and the winner does not change (BR3.1, FR3.2)', () => {
    const randomFn = fixedRandom([0.1, 0.5, 0.9, 0.9]);
    const engine = NW.createSpinEngine(randomFn);
    const first = engine.start(5);
    assertEqual(engine.start(5), null, 'second start() while spinning');
    assertEqual(engine.getPhase(), 'spinning', 'still spinning');
    assertEqual(engine.getResult(), first, 'result object unchanged');
    assertEqual(engine.getResult().index, 0, 'winner unchanged (Adam)');
    assertEqual(randomFn.calls, 2, 'refused start() must not draw new random numbers');
  });

  test('S1 pickIndex spreads evenly for n = 2, 7 and 12: each within 2 points of 1/n over 10,000 picks (BR3.2, AC2.4.1)', () => {
    const notes = [];
    [2, 7, 12].forEach((n) => {
      const shares = sharesOf(n, 10000);
      shares.forEach((share, index) => {
        assert(Math.abs(share - 1 / n) <= 0.02,
          'n=' + n + ' slice ' + index + ' won ' + (share * 100).toFixed(2) + '%, expected ' + (100 / n).toFixed(2) + '% +/- 2');
      });
      notes.push('n=' + n + ' min ' + (Math.min.apply(null, shares) * 100).toFixed(1) + '% max ' + (Math.max.apply(null, shares) * 100).toFixed(1) + '%');
    });
    return notes.join('; ');
  });

  test('S2 edge values 0 and 0.999999 give indexes 0 and n-1 for every n from 2 to 12 (BR3.2 edge)', () => {
    for (let n = 2; n <= 12; n++) {
      assertEqual(NW.pickIndex(0, n), 0, 'n=' + n + ' rand 0');
      assertEqual(NW.pickIndex(0.999999, n), n - 1, 'n=' + n + ' rand 0.999999');
    }
  });

  test('S3 the target puts the left pointer inside slice `index`, at least 5 degrees from both edges, for every n and index (BR2.1, BR3.3, AC2.4.2)', () => {
    assertEqual(NW.POINTER_DEG, 270, 'the pointer sits at 9 o\'clock');
    for (let n = 2; n <= 12; n++) {
      for (let index = 0; index < n; index++) {
        [0, 0.25, 0.5, 0.75, 0.999999].forEach((rand) => {
          const rotation = NW.targetRotation(index, n, 0, rand);
          const label = 'n=' + n + ' index ' + index + ' rand ' + rand;
          assertEqual(sliceUnderPointer(rotation, n), index, label + ' (BR2.1 formula)');
          assertClearOfEdges(rotation, n, index, label);
        });
      }
    }
    for (let n = 2; n <= 12; n++) {
      assertEqual(NW.indexAtPointer(0, n), 0, 'n=' + n + ': slice 0 is under the pointer at rotation 0');
    }
  });

  test('S4 the target is at least current + 5 x 360 from any starting rotation, and the smallest such (BR3.3, E5, AC2.3.3)', () => {
    [0, 359.99, 1234.5, -77, 99999.9].forEach((current) => {
      [2, 7, 12].forEach((n) => {
        [0, n - 1].forEach((index) => {
          const target = NW.targetRotation(index, n, current, 0.5);
          const label = 'current ' + current + ' n=' + n + ' index ' + index;
          assert(target >= current + 1800, label + ': target ' + target + ' is under 5 turns');
          assert(target < current + 1800 + 360, label + ': target ' + target + ' is more than one extra turn past the minimum');
          assertEqual(sliceUnderPointer(target, n), index, label + ' slice under the pointer');
        });
      });
    });
    // E5: rotation 1234.5, n = 7, index 3, second random 0.5 lands on the centre of slice 3.
    const e5 = NW.targetRotation(3, 7, 1234.5, 0.5);
    assert(e5 >= 1234.5 + 1800, 'E5 target ' + e5);
    assertEqual(NW.indexAtPointer(e5, 7), 3, 'E5 index under the pointer');
    assert(Math.abs(offsetInSlice(e5, 7, 3) - 180 / 7) < 1e-6, 'E5 lands on the centre of slice 3');
  });

  test('S5 phases: idle -> spinning -> settling or stopped -> spinning; requests while spinning or settling are ignored (BR3.1, FR3.1, FR3.2)', () => {
    const randomFn = fixedRandom([0.1, 0.5, 0.6, 0.5, 0.9, 0.5]);
    const engine = NW.createSpinEngine(randomFn);
    assertEqual(engine.getPhase(), 'idle', 'start');
    assertEqual(engine.getRotation(), 0, 'rotation starts at 0');
    assertEqual(engine.stop(false), null, 'stop() while idle does nothing');
    const first = engine.start(5);
    assertEqual(engine.getPhase(), 'spinning', 'after start');
    assertEqual(engine.getRotation(), 0, 'rotation changes only at the stop');
    assertEqual(engine.stop(true), first, 'stop into settling');
    assertEqual(engine.getPhase(), 'settling', 'settling');
    assertEqual(engine.getRotation(), first.rotation, 'rotation becomes the target at the stop');
    assertEqual(engine.start(5), null, 'start() while settling is ignored');
    assertEqual(randomFn.calls, 2, 'ignored start() draws no numbers');
    assertEqual(engine.finishSettling(), true, 'finish settling');
    assertEqual(engine.getPhase(), 'stopped', 'stopped after settling');
    assertEqual(engine.finishSettling(), false, 'finishSettling() only from settling');
    const second = engine.start(4);
    assert(second, 'a spin starts again from stopped, with no reload (FR3.1)');
    assertEqual(engine.getPhase(), 'spinning', 'spinning again');
    assert(second.rotation >= first.rotation + 1800, 'the second spin turns 5 more turns from where the first stopped');
    engine.stop(false);
    assertEqual(engine.getPhase(), 'stopped', 'stop without settling');
    assert(engine.start(12), 'and again');
    assertThrows(() => NW.createSpinEngine(), 'createSpinEngine without a random function must be rejected');
    assertThrows(() => NW.createSpinEngine(Math.random).start(1), 'a spin of 1 slice must be rejected');
  });

  test('S6 the slice under the pointer at each stop equals the picked index, spin after spin, for n from 2 to 12 (FR4.2, AC2.4.2)', () => {
    const values = [];
    for (let i = 0; i < 400; i++) values.push(((i * 0.6180339887) % 1));
    const engine = NW.createSpinEngine(fixedRandom(values));
    for (let spin = 0; spin < 200; spin++) {
      const n = 2 + (spin % 11);
      const result = engine.start(n);
      engine.stop(false);
      assertEqual(NW.indexAtPointer(engine.getRotation(), n), result.index, 'spin ' + spin + ' n=' + n);
      assertEqual(sliceUnderPointer(engine.getRotation(), n), result.index, 'spin ' + spin + ' n=' + n + ' (BR2.1 formula)');
      assertClearOfEdges(engine.getRotation(), n, result.index, 'spin ' + spin + ' n=' + n);
    }
  });

  // ---- SavedState: saving in the browser, always on a stub (V1-V7) ----------
  const STORAGE_KEY = 'nameWheel.v1';
  const validSnapshot = () => ({
    version: 1,
    entries: [{ name: 'Adam', order: 1 }, { name: 'Charlie', order: 3 }, { name: 'Fiona', order: 6 }],
    waiting: [{ name: 'Brett', order: 2, takenOffSeq: 1 }],
    removeWinner: true,
    lastWinnerName: 'Brett'
  });
  const assertDefaults = (loaded, label) => {
    assertList(namesOf(loaded.roster), DEFAULT_NAMES, label + ': default names');
    assertEqual(loaded.roster.getState().removeWinner, false, label + ': removal off');
    assertEqual(loaded.roster.getState().waiting.length, 0, label + ': nothing waiting');
    assertEqual(loaded.lastWinnerName, null, label + ': no winner');
  };

  test('V1 save then load round-trips entries, waiting, the setting and the last winner name (BR5.1, FR7.1, AC4.1.1, AC4.1.2)', () => {
    withStorageStub((stub, getter) => {
      const roster = NW.createRoster();
      roster.add('Fiona');
      roster.setRemoveWinner(true);
      roster.applySpinResult(idOf(roster, 'Brett'));
      const saved = NW.createSavedState(getter).save(roster.getState(), 'Brett');
      assertEqual(saved.ok, true, 'save');
      const loaded = NW.createSavedState(getter).load();
      assertEqual(loaded.code, null, 'no message');
      assertList(namesOf(loaded.roster), ['Adam', 'Charlie', 'Derek', 'Eric', 'Fiona'], 'entries');
      assertList(loaded.roster.getEntries().map((e) => e.order), [1, 3, 4, 5, 6], 'orders');
      assertList(loaded.roster.getState().waiting, [{ name: 'Brett', order: 2, takenOffSeq: 1 }], 'waiting');
      assertEqual(loaded.roster.getState().removeWinner, true, 'setting');
      assertEqual(loaded.lastWinnerName, 'Brett', 'last winner');
      // The loaded waiting entry still comes back in its old place (AC4.1.2).
      loaded.roster.remove(idOf(loaded.roster, 'Adam'));
      loaded.roster.remove(idOf(loaded.roster, 'Derek'));
      loaded.roster.remove(idOf(loaded.roster, 'Eric'));
      loaded.roster.applySpinResult(idOf(loaded.roster, 'Charlie'));
      assertList(namesOf(loaded.roster), ['Brett', 'Charlie', 'Fiona'], 'Brett returns after a reload');
    });
  });

  test('V2 nothing saved gives the default names, removal off, no winner and no message (BR5.2, FR7.2, AC4.2.1)', () => {
    withStorageStub((stub, getter) => {
      const loaded = NW.createSavedState(getter).load();
      assertDefaults(loaded, 'empty storage');
      assertEqual(loaded.code, null, 'no message');
      assertEqual(stub.setCalls, 0, 'loading writes nothing');
    });
  });

  test('V3 every bad snapshot gives the defaults with LOAD_FAILED; unknown extra keys are ignored (BR5.3, NFR4.3, AC4.3.1)', () => {
    const tweak = (change) => { const s = validSnapshot(); change(s); return JSON.stringify(s); };
    const thirteen = [];
    for (let i = 1; i <= 13; i++) thirteen.push({ name: 'N' + i, order: i });
    const bad = {
      'invalid JSON': '{"version":1,',
      'null': 'null',
      'a list at the top': '[]',
      'a string at the top': '"names"',
      'wrong version': tweak((s) => { s.version = 2; }),
      'version as text': tweak((s) => { s.version = '1'; }),
      'no version': tweak((s) => { delete s.version; }),
      'entries not a list': tweak((s) => { s.entries = { name: 'Adam', order: 1 }; }),
      'waiting not a list': tweak((s) => { s.waiting = null; }),
      '13 names': tweak((s) => { s.entries = thirteen; s.waiting = []; }),
      '1 name': tweak((s) => { s.entries = [{ name: 'Adam', order: 1 }]; }),
      'a 21-character name': tweak((s) => { s.entries[0].name = 'x'.repeat(21); }),
      'a number instead of a name': tweak((s) => { s.entries[0].name = 42; }),
      'an empty name': tweak((s) => { s.entries[0].name = ''; }),
      'a spaces-only name': tweak((s) => { s.entries[0].name = '   '; }),
      'a bad waiting name': tweak((s) => { s.waiting[0].name = 'y'.repeat(21); }),
      'an entry that is not an object': tweak((s) => { s.entries[0] = 'Adam'; }),
      'a duplicate order': tweak((s) => { s.entries[1].order = 1; }),
      'an order repeated across entries and waiting': tweak((s) => { s.waiting[0].order = 3; }),
      'order 0': tweak((s) => { s.entries[0].order = 0; }),
      'a fractional order': tweak((s) => { s.entries[0].order = 1.5; }),
      'order as text': tweak((s) => { s.entries[0].order = '1'; }),
      'a repeated takenOffSeq': tweak((s) => { s.waiting.push({ name: 'Derek', order: 4, takenOffSeq: 1 }); }),
      'takenOffSeq missing': tweak((s) => { delete s.waiting[0].takenOffSeq; }),
      'removeWinner as text': tweak((s) => { s.removeWinner = 'yes'; }),
      'lastWinnerName a number': tweak((s) => { s.lastWinnerName = 7; }),
      'lastWinnerName empty': tweak((s) => { s.lastWinnerName = ''; }),
      'lastWinnerName missing': tweak((s) => { delete s.lastWinnerName; }),
      'over 5,000,000 characters': JSON.stringify(validSnapshot()) + ' '.repeat(5000001)
    };
    Object.keys(bad).forEach((label) => {
      withStorageStub((stub, getter) => {
        stub.map.set(STORAGE_KEY, bad[label]);
        const loaded = NW.createSavedState(getter).load();
        assertEqual(loaded.code, 'LOAD_FAILED', label);
        assertDefaults(loaded, label);
      });
    });
    withStorageStub((stub, getter) => {
      const extra = validSnapshot();
      extra.theme = 'dark';
      extra.entries[0].colour = 'red';
      stub.map.set(STORAGE_KEY, JSON.stringify(extra));
      const loaded = NW.createSavedState(getter).load();
      assertEqual(loaded.code, null, 'extra keys are not an error');
      assertList(namesOf(loaded.roster), ['Adam', 'Charlie', 'Fiona'], 'extra keys ignored');
    });
    return Object.keys(bad).length + ' bad snapshots refused';
  });

  test('V4 reading storage that throws, or a storage getter that throws, gives SAVE_BLOCKED, never LOAD_FAILED (BR5.4, FR7.4, AC4.3.2)', () => {
    ['throw-on-read', 'throw-from-getter'].forEach((variant) => {
      withStorageStub((stub, getter) => {
        stub.map.set(STORAGE_KEY, 'not json');
        const loaded = NW.createSavedState(getter).load();
        assertEqual(loaded.code, 'SAVE_BLOCKED', variant);
        assertDefaults(loaded, variant);
      }, variant);
    });
    const missing = NW.createSavedState(() => null).load();
    assertEqual(missing.code, 'SAVE_BLOCKED', 'no storage at all');
    assertDefaults(missing, 'no storage at all');
  });

  test('V5 a save that throws returns SAVE_BLOCKED and the roster keeps working (BR5.4, FR7.4)', () => {
    ['throw-on-write', 'throw-from-getter'].forEach((variant) => {
      withStorageStub((stub, getter) => {
        const savedState = NW.createSavedState(getter);
        const roster = savedState.load().roster;
        const result = savedState.save(roster.getState(), null);
        assertEqual(result.ok, false, variant + ': save refused');
        assertEqual(result.code, 'SAVE_BLOCKED', variant + ': code');
        assertEqual(roster.add('Fiona').ok, true, variant + ': the roster still works in memory');
        assertEqual(stub.map.size, 0, variant + ': nothing stored');
      }, variant);
    });
  });

  test('V6 exactly one key, nameWheel.v1, holding only the snapshot fields and no entry ids (BR5.6, NFR4.4, AC4.1.4)', () => {
    withStorageStub((stub, getter) => {
      const roster = NW.createRoster();
      roster.setRemoveWinner(true);
      roster.applySpinResult(idOf(roster, 'Derek'));
      NW.createSavedState(getter).save(roster.getState(), 'Derek');
      assertList(Array.from(stub.map.keys()), [STORAGE_KEY], 'storage keys');
      assertEqual(stub.setCalls, 1, 'one write per save');
      const raw = stub.map.get(STORAGE_KEY);
      const snapshot = JSON.parse(raw);
      assertList(Object.keys(snapshot).sort(), ['entries', 'lastWinnerName', 'removeWinner', 'version', 'waiting'], 'top-level fields');
      assertEqual(snapshot.version, 1, 'version');
      snapshot.entries.forEach((e) => assertList(Object.keys(e).sort(), ['name', 'order'], 'entry fields'));
      snapshot.waiting.forEach((w) => assertList(Object.keys(w).sort(), ['name', 'order', 'takenOffSeq'], 'waiting fields'));
      assert(!/"id"/.test(raw), 'entry ids must not be saved');
    });
  });

  test('V7 the snapshot at 12 names plus 12 waiting stays under 4 KB (NFR3.5)', () => {
    const entries = [];
    const waiting = [];
    for (let i = 0; i < 12; i++) entries.push({ name: '\u{1F600}'.repeat(19) + String.fromCharCode(65 + i), order: i + 1 });
    for (let i = 0; i < 12; i++) waiting.push({ name: 'W'.repeat(19) + String.fromCharCode(65 + i), order: 13 + i, takenOffSeq: i + 1 });
    const roster = NW.createRoster({ entries: entries, waiting: waiting, removeWinner: true });
    return withStorageStub((stub, getter) => {
      assertEqual(NW.createSavedState(getter).save(roster.getState(), entries[0].name).ok, true, 'save');
      const bytes = new TextEncoder().encode(stub.map.get(STORAGE_KEY)).length;
      assert(bytes < 4096, 'snapshot is ' + bytes + ' bytes');
      return bytes + ' bytes (UTF-8)';
    });
  });

  // ---- ListEditor: the list column (L1-L7) ----------------------------------
  // The editor only raises intents; this small stand-in plays the controller
  // (Roster + message + edit state + a stub save), like AppController will.
  function withEditor(fn, initial) {
    return withStorageStub((stub, getter) => inHiddenBox((box) => {
      const roster = NW.createRoster(initial);
      const savedState = NW.createSavedState(getter);
      const ui = { message: null, editingId: null, editDraft: '' };
      let editor = null;
      const draw = () => editor.render({
        entries: roster.getEntries(),
        removeWinner: roster.getState().removeWinner,
        locked: roster.isLocked(),
        message: ui.message,
        editingId: ui.editingId,
        editDraft: ui.editDraft
      });
      const settle = (result) => {
        ui.message = result.ok ? null : { code: result.code };
        draw();
        return result;
      };
      const calls = [];
      editor = NW.createListEditor({
        add: (text) => { calls.push('add'); return settle(roster.add(text)); },
        beginEdit: (id) => {
          calls.push('beginEdit');
          ui.editingId = id;
          ui.editDraft = roster.getEntries().filter((e) => e.id === id)[0].name;
          draw();
        },
        commitEdit: (id, text, how) => {
          calls.push('commitEdit:' + how);
          const result = roster.edit(id, text);
          if (result.ok || how === 'blur') ui.editingId = null; else ui.editDraft = text;
          return settle(result);
        },
        cancelEdit: () => { calls.push('cancelEdit'); ui.editingId = null; ui.message = null; draw(); },
        remove: (id) => { calls.push('remove'); return settle(roster.remove(id)); },
        toggleRemoveWinner: (on) => {
          calls.push('toggle:' + on);
          const result = roster.setRemoveWinner(on);
          savedState.save(roster.getState(), null);
          draw();
          return result;
        }
      });
      box.appendChild(editor.el);
      draw();
      return fn({ editor: editor, roster: roster, ui: ui, draw: draw, calls: calls, stub: stub });
    }));
  }
  const byTestId = (root, id) => root.querySelector('[data-testid="' + id + '"]');
  const allByTestId = (root, id) => Array.from(root.querySelectorAll('[data-testid="' + id + '"]'));
  const rowEls = (editor) => allByTestId(editor.el, 'name-row');
  const rowNames = (editor) => rowEls(editor).map((row) => {
    const input = byTestId(row, 'name-input');
    return input ? '[' + input.value + ']' : row.querySelector('.name-text').textContent;
  });
  const messageOf = (editor) => byTestId(editor.el, 'message').textContent;
  const press = (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key: key, bubbles: true, cancelable: true }));
  const typeInto = (input, text) => { input.value = text; input.dispatchEvent(new Event('input', { bubbles: true })); };

  test('L1 one row per entry with a name button and a x button, in list order; heading "Names (n of 2-12)"; names stay text (US1.1-US1.4, FR1.1, FR1.8, NFR4.1, NFR4.2)', () => {
    withEditor(({ editor, roster }) => {
      assertList(rowNames(editor), DEFAULT_NAMES, 'rows in list order');
      assertEqual(byTestId(editor.el, 'list-heading').textContent, 'Names (5 of 2-12)', 'heading');
      const list = byTestId(editor.el, 'name-list');
      assertEqual(list.tagName, 'UL', 'a list');
      assertEqual(list.getAttribute('aria-label'), 'Names on the wheel', 'list label');
      rowEls(editor).forEach((row, i) => {
        assertEqual(row.tagName, 'LI', 'row ' + i + ' is a list item');
        const nameButton = byTestId(row, 'name-button');
        const removeButton = byTestId(row, 'remove-button');
        assertEqual(nameButton.tagName, 'BUTTON', 'name button');
        assertEqual(removeButton.tagName, 'BUTTON', 'remove button');
        assertEqual(nameButton.textContent, 'Edit ' + DEFAULT_NAMES[i], 'name button accessible text');
        assert(removeButton.textContent.indexOf('×') === 0, 'the remove button shows x');
        assertEqual(removeButton.textContent, '×Remove ' + DEFAULT_NAMES[i], 'remove button accessible text');
      });
      const addInput = byTestId(editor.el, 'add-input');
      assertEqual(addInput.getAttribute('placeholder'), 'Type a name…', 'placeholder');
      assertEqual(addInput.hasAttribute('maxlength'), false, 'no maxlength, so long names reach the message');
      assert(addInput.closest('label') && /New name/.test(addInput.closest('label').textContent), 'the add box has the label "New name"');
      assertEqual(byTestId(editor.el, 'add-button').textContent, 'Add', 'Add button');
      const toggle = byTestId(editor.el, 'remove-winner-toggle');
      assertEqual(toggle.type, 'checkbox', 'tick box');
      assertEqual(toggle.checked, false, 'off by default (AC3.1.1)');
      assertEqual(toggle.closest('label').textContent.trim(), 'Remove the winner after each spin', 'tick box label');
      assertEqual(byTestId(editor.el, 'message').getAttribute('role'), 'status', 'message line role');

      const odd = ['<b>Al</b>', 'O"Brien', 'a"]', 'a\\b', '[x]'];
      odd.forEach((name) => roster.add(name));
      roster.remove(idOf(roster, 'Adam'));
      roster.remove(idOf(roster, 'Brett'));
      editor.render({ entries: roster.getEntries(), removeWinner: false, locked: false, message: null, editingId: null, editDraft: '' });
      assertList(rowNames(editor).slice(3), odd, 'unusual names shown exactly');
      assertEqual(byTestId(editor.el, 'list-heading').textContent, 'Names (8 of 2-12)', 'heading count');
      assertEqual(editor.el.querySelectorAll('b').length, 0, 'no <b> element was made');
      Array.from(editor.el.querySelectorAll('*')).forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          odd.concat(['Charlie']).forEach((name) => assert(attr.value.indexOf(name) < 0, 'attribute ' + attr.name + ' holds the name ' + name));
        });
      });
    });
  });

  test('L2 add by Enter and by the Add button empties the box; a refusal keeps the text and shows the exact message (BR1.1, BR1.2, AC1.1.1, AC1.1.3, AC1.1.4)', () => {
    withEditor(({ editor }) => {
      const input = byTestId(editor.el, 'add-input');
      input.focus();
      typeInto(input, 'Fiona');
      press(input, 'Enter');
      assertList(rowNames(editor), DEFAULT_NAMES.concat(['Fiona']), 'added by Enter, last');
      assertEqual(input.value, '', 'box empty after Enter');
      assertEqual(document.activeElement, input, 'focus stays in the box');
      typeInto(input, '  Gus  ');
      byTestId(editor.el, 'add-button').click();
      assertEqual(rowNames(editor)[6], 'Gus', 'added by the button, trimmed');
      assertEqual(input.value, '', 'box empty after Add');
      typeInto(input, '   ');
      press(input, 'Enter');
      assertEqual(messageOf(editor), 'Type a name first', 'spaces only');
      assertEqual(input.value, '   ', 'text kept');
      typeInto(input, 'x'.repeat(21));
      press(input, 'Enter');
      assertEqual(messageOf(editor), 'Names can be up to 20 characters', 'too long');
      assertEqual(input.value, 'x'.repeat(21), 'text kept');
      assertEqual(rowEls(editor).length, 7, 'nothing added by a refusal');
      typeInto(input, 'Hal');
      press(input, 'Enter');
      assertEqual(messageOf(editor), '', 'a successful add clears the message');
      ['I1', 'I2', 'I3', 'I4'].forEach((name) => { typeInto(input, name); press(input, 'Enter'); });
      assertEqual(rowEls(editor).length, 12, 'twelve names');
      assertEqual(byTestId(editor.el, 'list-heading').textContent, 'Names (12 of 2-12)', 'heading at 12');
      typeInto(input, 'Zed');
      byTestId(editor.el, 'add-button').click();
      assertEqual(messageOf(editor), 'The wheel holds at most 12 names', 'at 12');
      assertEqual(input.value, 'Zed', 'text kept at 12');
      assertEqual(input.disabled || byTestId(editor.el, 'add-button').disabled, false, 'the box and button stay enabled at 12');
    });
  });

  test('L3 edit in place: click selects the text; Enter saves; a refused Enter keeps the field; blur saves or cancels; Escape cancels (BR1.3, AC1.2.1-AC1.2.4)', () => {
    withEditor(({ editor, roster }) => {
      byTestId(rowEls(editor)[2], 'name-button').click();
      let field = byTestId(rowEls(editor)[2], 'name-input');
      assert(field, 'the row became a text field');
      assertEqual(field.value, 'Charlie', 'field holds the name');
      assertEqual(document.activeElement, field, 'field has focus');
      assertEqual(field.selectionStart, 0, 'selection start');
      assertEqual(field.selectionEnd, 7, 'all text selected');
      typeInto(field, 'Charlotte');
      press(field, 'Enter');
      assertList(rowNames(editor), ['Adam', 'Brett', 'Charlotte', 'Derek', 'Eric'], 'saved in the same place');
      assertEqual(document.activeElement, byTestId(rowEls(editor)[2], 'name-button'), 'focus back on the name button');

      byTestId(rowEls(editor)[1], 'name-button').click();
      field = byTestId(rowEls(editor)[1], 'name-input');
      typeInto(field, 'y'.repeat(21));
      press(field, 'Enter');
      field = byTestId(rowEls(editor)[1], 'name-input');
      assert(field, 'the field stays open after a refused Enter');
      assertEqual(field.value, 'y'.repeat(21), 'with the typed text');
      assertEqual(document.activeElement, field, 'and keeps focus');
      assertEqual(messageOf(editor), 'Names can be up to 20 characters', 'message');
      assertEqual(roster.getEntries()[1].name, 'Brett', 'the list keeps Brett');
      press(field, 'Escape');
      assertEqual(rowNames(editor)[1], 'Brett', 'Escape shows the old name');
      assertEqual(messageOf(editor), '', 'Escape leaves no message');
      assertEqual(document.activeElement, byTestId(rowEls(editor)[1], 'name-button'), 'focus back on Brett');

      const addInput = byTestId(editor.el, 'add-input');
      byTestId(rowEls(editor)[3], 'name-button').click();
      typeInto(byTestId(rowEls(editor)[3], 'name-input'), '');
      addInput.focus();
      assertEqual(rowNames(editor)[3], 'Derek', 'blur on a refusal cancels');
      assertEqual(messageOf(editor), 'Type a name first', 'and keeps the message');
      assertEqual(document.activeElement, addInput, 'focus is where the user went');

      byTestId(rowEls(editor)[4], 'name-button').click();
      typeInto(byTestId(rowEls(editor)[4], 'name-input'), 'Erica');
      addInput.focus();
      assertEqual(rowNames(editor)[4], 'Erica', 'blur saves like Enter (AC1.2.2)');
      assertEqual(document.activeElement, addInput, 'focus stays where the user went');
    });
  });

  test('L4 x removes the row; focus moves to the x now at that place, or the previous row\'s x; at 2 nothing goes (BR1.4, AC1.3.1, AC1.3.2)', () => {
    withEditor(({ editor }) => {
      const removeAt = (i) => {
        const button = byTestId(rowEls(editor)[i], 'remove-button');
        button.focus();
        button.click();
      };
      removeAt(1);
      assertList(rowNames(editor), ['Adam', 'Charlie', 'Derek', 'Eric'], 'Brett removed');
      assertEqual(document.activeElement, byTestId(rowEls(editor)[1], 'remove-button'), 'focus on the x now at that place (Charlie)');
      removeAt(3);
      assertList(rowNames(editor), ['Adam', 'Charlie', 'Derek'], 'Eric removed');
      assertEqual(document.activeElement, byTestId(rowEls(editor)[2], 'remove-button'), 'focus on the previous row\'s x (Derek)');
      removeAt(0);
      assertList(rowNames(editor), ['Charlie', 'Derek'], 'two left');
      removeAt(1);
      assertList(rowNames(editor), ['Charlie', 'Derek'], 'nothing removed at 2');
      assertEqual(messageOf(editor), 'The wheel needs at least 2 names', 'message at 2');
      assertEqual(document.activeElement, byTestId(rowEls(editor)[1], 'remove-button'), 'focus stays on that x');
      assertEqual(byTestId(rowEls(editor)[1], 'remove-button').disabled, false, 'x stays enabled at 2');
    });
  });

  test('L5 the message line text equals the mockups.md wording exactly, with SOME_BACK singular and plural, and a "!" from CSS (FR1.5, FR6.3, FR6.4, FR7.3, FR7.4)', () => {
    const expected = [
      [{ code: 'TOO_MANY' }, 'The wheel holds at most 12 names'],
      [{ code: 'TOO_FEW' }, 'The wheel needs at least 2 names'],
      [{ code: 'EMPTY' }, 'Type a name first'],
      [{ code: 'TOO_LONG' }, 'Names can be up to 20 characters'],
      [{ code: 'ALL_BACK' }, 'All names are back on the wheel'],
      [{ code: 'SOME_BACK', count: 10, left: 5 }, '10 names are back on the wheel; 5 are still waiting'],
      [{ code: 'SOME_BACK', count: 1, left: 1 }, '1 name is back on the wheel; 1 is still waiting'],
      [{ code: 'SOME_BACK', count: 1, left: 3 }, '1 name is back on the wheel; 3 are still waiting'],
      [{ code: 'SOME_BACK', count: 4, left: 1 }, '4 names are back on the wheel; 1 is still waiting'],
      [{ code: 'LOAD_FAILED' }, 'Your saved list could not be loaded, so the starting names are back'],
      [{ code: 'SAVE_BLOCKED' }, 'This browser is not saving, so changes will not be remembered'],
      [{ code: 'LOCKED' }, ''],
      [null, '']
    ];
    withEditor(({ editor, roster }) => {
      expected.forEach((pair) => {
        assertEqual(NW.messageText(pair[0]), pair[1], 'messageText ' + JSON.stringify(pair[0]));
        editor.render({ entries: roster.getEntries(), removeWinner: false, locked: false, message: pair[0], editingId: null, editDraft: '' });
        assertEqual(messageOf(editor), pair[1], 'shown ' + JSON.stringify(pair[0]));
      });
      const line = byTestId(editor.el, 'message');
      editor.render({ entries: roster.getEntries(), removeWinner: false, locked: false, message: { code: 'EMPTY' }, editingId: null, editDraft: '' });
      assert(/!/.test(getComputedStyle(line, '::before').content), 'a "!" comes before a message');
      editor.render({ entries: roster.getEntries(), removeWinner: false, locked: false, message: null, editingId: null, editDraft: '' });
      assert(!/!/.test(getComputedStyle(line, '::before').content), 'no "!" on an empty line');
    });
  });

  test('L6 while locked every control is disabled, without rebuilding the rows (FR1.9, US1.5, NFR3.1)', () => {
    withEditor(({ editor, roster, draw }) => {
      const controls = () => Array.from(editor.el.querySelectorAll('button, input'));
      const firstRow = rowEls(editor)[0];
      editor.setLocked(true);
      assert(controls().length >= 13, 'buttons and inputs found');
      controls().forEach((el) => assertEqual(el.disabled, true, (el.getAttribute('data-testid') || el.tagName) + ' disabled'));
      assertEqual(rowEls(editor)[0], firstRow, 'rows were not rebuilt');
      editor.setLocked(false);
      controls().forEach((el) => assertEqual(el.disabled, false, (el.getAttribute('data-testid') || el.tagName) + ' enabled'));
      roster.setLocked(true);
      draw();
      controls().forEach((el) => assertEqual(el.disabled, true, (el.getAttribute('data-testid') || el.tagName) + ' disabled by render'));
    });
  });

  test('L7 the tick box toggles removal and saves (FR6.1, FR6.5, FR7.1, AC3.1.1)', () => {
    withEditor(({ editor, roster, calls, stub }) => {
      const toggle = byTestId(editor.el, 'remove-winner-toggle');
      toggle.click();
      assertEqual(roster.getState().removeWinner, true, 'removal on');
      assertEqual(byTestId(editor.el, 'remove-winner-toggle').checked, true, 'box ticked');
      assertEqual(JSON.parse(stub.map.get(STORAGE_KEY)).removeWinner, true, 'saved on');
      byTestId(editor.el, 'remove-winner-toggle').click();
      assertEqual(roster.getState().removeWinner, false, 'removal off');
      assertEqual(JSON.parse(stub.map.get(STORAGE_KEY)).removeWinner, false, 'saved off');
      assertList(calls, ['toggle:true', 'toggle:false'], 'intents raised');
    });
  });

  // ---- Page helpers ----------------------------------------------------------
  // Every page test builds its own hidden wheel, so the visible wheel is never
  // spun and the real saved list is never read or written by a test.
  function click(el) {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
  }
  function clockwiseAngle(x, y) {
    var deg = Math.atan2(x - 200, -(y - 200)) * 180 / Math.PI;
    return (deg + 360) % 360;
  }
  function rotationFromTransform(transform) {
    var match = /rotate\((-?[\d.]+)deg\)/.exec(transform);
    assert(match, 'no rotate(...) in transform "' + transform + '"');
    return parseFloat(match[1]);
  }
  function durationMs(cssDuration) {
    var value = parseFloat(cssDuration);
    return /ms$/.test(cssDuration) ? value : value * 1000;
  }

  // ---- WheelView: the SVG wheel (W1-W7; replaces T9-T14) --------------------
  // A fake clock: timers run only when a test says so.
  function fakeTimers() {
    let nextId = 1;
    let pending = [];
    return {
      setTimeout: (fn, ms) => { const id = nextId++; pending.push({ id: id, fn: fn, ms: ms }); return id; },
      clearTimeout: (id) => { pending = pending.filter((t) => t.id !== id); },
      delays: () => pending.map((t) => t.ms),
      // Runs every pending timer with this delay, in the order they were set.
      run: (ms) => {
        const due = pending.filter((t) => t.ms === ms);
        pending = pending.filter((t) => t.ms !== ms);
        due.forEach((t) => t.fn());
        return due.length;
      }
    };
  }
  function inHiddenBox(fn) {
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:-10000px;top:0;';
    document.body.appendChild(box);
    try {
      return fn(box);
    } finally {
      box.parentNode.removeChild(box);
    }
  }
  const withWheelView = (options, fn) => inHiddenBox((box) => {
    const view = NW.createWheelView(options || {});
    box.appendChild(view.svg);
    return fn(view, box);
  });
  const namesFor = (n) => Array.from({ length: n }, (_, i) => 'N' + (i + 1));
  const sliceEls = (view) => Array.from(view.rotor.querySelectorAll('.slice'))
    .sort((a, b) => Number(a.getAttribute('data-index')) - Number(b.getAttribute('data-index')));
  const labelSize = (text) => parseFloat(text.style.fontSize || getComputedStyle(text).fontSize);
  // WCAG 2.1 contrast of white text on a #rrggbb colour.
  const whiteContrast = (hex) => {
    const channel = (i) => {
      const c = parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const lum = 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
    return 1.05 / (lum + 0.05);
  };

  test('W1 n slices of 360/n degrees in list order, slice 0 centred at 9 o\'clock (replaces T9; BR2.1, FR2.1, AC2.1.1)', () => {
    withWheelView({}, (view) => {
      for (let n = 2; n <= 12; n++) {
        const names = namesFor(n);
        view.render({ names: names, rotation: 0, highlightIndex: null, locked: false });
        const slices = Array.from(view.rotor.querySelectorAll('.slice'));
        assertEqual(slices.length, n, 'n=' + n + ' slice count');
        const s = 360 / n;
        slices.forEach((slice, i) => {
          assertEqual(slice.getAttribute('data-index'), String(i), 'n=' + n + ' slice ' + i + ' in list order');
          assertEqual(slice.querySelector('text').textContent, names[i], 'n=' + n + ' slice ' + i + ' label');
          const d = slice.querySelector('path').getAttribute('d');
          const m = /L(-?[\d.]+),(-?[\d.]+) A[\d.]+,[\d.]+ 0 [01] 1 (-?[\d.]+),(-?[\d.]+)/.exec(d);
          assert(m, 'cannot read the wedge path of slice ' + i + ': ' + d);
          const start = clockwiseAngle(+m[1], +m[2]);
          const end = clockwiseAngle(+m[3], +m[4]);
          const span = mod360(end - start) || 360;
          const expectedStart = mod360(270 - s / 2 + i * s);
          const diff = Math.abs(mod360(start - expectedStart + 180) - 180);
          assert(diff < 0.01, 'n=' + n + ' slice ' + i + ' starts at ' + start.toFixed(2) + ', expected ' + expectedStart.toFixed(2));
          assert(Math.abs(span - s) < 0.01, 'n=' + n + ' slice ' + i + ' spans ' + span.toFixed(2) + ', expected ' + s.toFixed(2));
        });
      }
    });
  });

  test('W2 slice i has palette colour i; neighbours differ for every n from 2 to 12, last next to first; white labels stay readable (adapts T10; BR2.2, FR2.2, AC2.1.2)', () => {
    assertEqual(NW.PALETTE.length, 12, 'palette size');
    assertEqual(new Set(NW.PALETTE.map((c) => c.toLowerCase())).size, 12, 'palette colours are all different');
    NW.PALETTE.forEach((colour, i) => {
      assert(whiteContrast(colour) >= 4.5, 'palette ' + i + ' ' + colour + ' gives only ' + whiteContrast(colour).toFixed(2) + ':1');
    });
    withWheelView({}, (view) => {
      for (let n = 2; n <= 12; n++) {
        view.render({ names: namesFor(n), rotation: 0, highlightIndex: null, locked: false });
        const fills = sliceEls(view).map((slice) => slice.querySelector('path').getAttribute('fill').toLowerCase());
        fills.forEach((fill, i) => {
          assertEqual(fill, NW.PALETTE[i].toLowerCase(), 'n=' + n + ' slice ' + i + ' colour');
          const next = fills[(i + 1) % n];
          assert(fill !== next, 'n=' + n + ': slices ' + i + ' and ' + ((i + 1) % n) + ' share ' + fill);
        });
      }
      const label = getComputedStyle(view.rotor.querySelector('.slice text'));
      assertEqual(label.fill, 'rgb(255, 255, 255)', 'labels are white');
      assert(parseFloat(label.strokeWidth) > 0, 'names need a contrasting outline to stay readable');
    });
  });

  test('W3 the pointer sits outside the rotor at the left, pointing right; the wheel is a focusable button (adapts T11; BR2.1, FR2.4, AC2.2.1, AC2.2.2, AC2.6.1)', () => {
    const timers = fakeTimers();
    let spins = 0;
    withWheelView({ onSpin: () => { spins += 1; }, timers: timers }, (view) => {
      view.render({ names: namesFor(5), rotation: 0, highlightIndex: null, locked: false });
      const pointer = view.svg.querySelector('[data-testid="pointer"]');
      assert(pointer, 'pointer missing');
      assert(!view.rotor.contains(pointer), 'pointer is inside the rotor');
      const points = pointer.getAttribute('points').trim().split(/\s+/).map((p) => p.split(',').map(Number));
      points.forEach((p) => assert(p[0] < 60, 'pointer point ' + p + ' is not at the left edge'));
      const tip = points.reduce((a, b) => (b[0] > a[0] ? b : a));
      assertEqual(tip[1], 200, 'the tip points at the centre height');
      assert(points.filter((p) => p[0] < tip[0]).length === 2, 'the tip is the right-most point, so it points right');
      view.animateTo(1800, () => {});
      assertEqual(pointer.getAttribute('transform'), null, 'pointer transform attribute');
      assertEqual(pointer.style.transform, '', 'pointer style transform');
      assertEqual(view.svg.getAttribute('role'), 'button', 'role');
      assertEqual(view.svg.getAttribute('tabindex'), '0', 'tabindex');
      assertEqual(view.svg.getAttribute('aria-label'), 'Spin the wheel', 'aria-label');
      click(view.svg);
      assertEqual(spins, 1, 'a click asks to spin');
    });
  });

  test('W4 label size is 12-24 px; a 20-character wide name at n = 12 is cut with "…" to fit (BR2.3, FR2.3, AC2.1.3)', () => {
    return withWheelView({}, (view) => {
      view.render({ names: ['Al', 'Bo'], rotation: 0, highlightIndex: null, locked: false });
      assertEqual(labelSize(view.rotor.querySelector('.slice text')), 24, 'a short name gets 24 px');
      const wide = [];
      for (let i = 0; i < 12; i++) wide.push('W'.repeat(19) + String.fromCharCode(65 + i));
      view.render({ names: wide, rotation: 0, highlightIndex: null, locked: false });
      const chord = (r) => 2 * r * Math.sin(Math.PI / 12);
      sliceEls(view).forEach((slice, i) => {
        const text = slice.querySelector('text');
        const size = labelSize(text);
        assert(size >= 12 && size <= 24, 'slice ' + i + ' label size ' + size);
        assert(/…$/.test(text.textContent), 'slice ' + i + ' label "' + text.textContent + '" is not cut');
        assert(wide[i].indexOf(text.textContent.slice(0, -1)) === 0, 'slice ' + i + ' label is a prefix of the name');
        const width = text.getComputedTextLength();
        assert(width > 0 && width <= 120.5, 'slice ' + i + ' label is ' + width.toFixed(1) + ' px wide');
        assert(size <= 0.9 * chord(150 - width) + 0.01, 'slice ' + i + ' label is taller than its slice');
      });
      return 'n=12 wide label: ' + sliceEls(view)[0].querySelector('text').textContent;
    });
  });

  test('W5 unusual names appear as text; slices carry data-index and slice-<index>, and no attribute holds a name (BR1.5, BR1.6, NFR4.1, NFR4.2, AC1.4.1)', () => {
    const names = ['<b>Al</b>', 'O"Brien', 'a"]', 'a\\b', '[x]'];
    withWheelView({}, (view) => {
      view.render({ names: names, rotation: 0, highlightIndex: 1, locked: false });
      const slices = sliceEls(view);
      slices.forEach((slice, i) => {
        assertEqual(slice.querySelector('text').textContent, names[i], 'label ' + i);
        assertEqual(slice.getAttribute('data-testid'), 'slice-' + i, 'test id ' + i);
        assertEqual(slice.getAttribute('data-index'), String(i), 'data-index ' + i);
      });
      assertEqual(view.svg.querySelectorAll('b').length, 0, 'no <b> element was made');
      assertEqual(view.svg.querySelectorAll('[data-name]').length, 0, 'no data-name attribute');
      Array.from(view.svg.querySelectorAll('*')).concat([view.svg]).forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          names.forEach((name) => assert(attr.value.indexOf(name) < 0, 'attribute ' + attr.name + ' holds the name ' + name));
        });
      });
      assertEqual(view.rotor.querySelector('.slice.winner').getAttribute('data-index'), '1', 'O"Brien is highlighted by index');
    });
  });

  test('W6 animateTo sets the turn at once with a 3000 ms ease-out transition and finishes once (adapts T12, T13; BR3.4, FR3.3, NFR3.1, NFR3.4)', () => {
    const timers = fakeTimers();
    return withWheelView({ timers: timers }, (view) => {
      view.render({ names: namesFor(5), rotation: 0, highlightIndex: null, locked: false });
      let done = 0;
      const before = performance.now();
      view.animateTo(2000, () => { done += 1; });
      const elapsed = performance.now() - before;
      assertEqual(rotationFromTransform(view.rotor.style.transform), 2000, 'the turn is set at once');
      assert(elapsed < 100, 'animateTo took ' + elapsed.toFixed(1) + ' ms');
      const style = getComputedStyle(view.rotor);
      assert(/transform/.test(style.transitionProperty), 'transition property is ' + style.transitionProperty);
      assertEqual(durationMs(style.transitionDuration), 3000, 'spin length');
      const curve = /cubic-bezier\(([^)]+)\)/.exec(style.transitionTimingFunction);
      assert(curve, 'timing function is ' + style.transitionTimingFunction);
      const p = curve[1].split(',').map(parseFloat);
      assert(p[1] / p[0] > 1, 'curve does not start fast');
      assert((1 - p[3]) / (1 - p[2]) < 1, 'curve does not slow down at the end');
      assertList(timers.delays(), [3200], 'one 3200 ms fallback timer');
      view.rotor.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'opacity', bubbles: true }));
      assertEqual(done, 0, 'another property ending does not finish the spin');
      view.rotor.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      assertEqual(done, 1, 'transitionend finishes the spin');
      assertList(timers.delays(), [], 'the fallback timer is cleared');
      view.finishNow();
      view.rotor.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      assertEqual(done, 1, 'finishes once only');
      view.animateTo(4000, () => { done += 1; });
      assertEqual(timers.run(3200), 1, 'the fallback fires');
      assertEqual(done, 2, 'the fallback finishes the spin when transitionend never comes');
      view.setLocked(true);
      assertEqual(view.svg.getAttribute('aria-disabled'), 'true', 'aria-disabled while locked');
      view.setLocked(false);
      assertEqual(view.svg.getAttribute('aria-disabled'), 'false', 'aria-disabled after');
      return style.transitionDuration + ' ' + style.transitionTimingFunction;
    });
  });

  test('W7 the highlight is set by index after the stop, on the slice under the pointer; repeated names highlight the right one (replaces T14; FR5.2, AC2.5.2, AC2.5.3)', () => {
    const timers = fakeTimers();
    withWheelView({ timers: timers }, (view) => {
      const names = ['Adam', 'Bo', 'Adam', 'Cy', 'Di'];
      const target = NW.targetRotation(2, 5, 0, 0.5);
      view.render({ names: names, rotation: 0, highlightIndex: null, locked: false });
      assertEqual(view.rotor.querySelectorAll('.winner').length, 0, 'no highlight before');
      let stopped = false;
      view.animateTo(target, () => { stopped = true; });
      assertEqual(view.rotor.querySelectorAll('.winner').length, 0, 'no highlight while spinning');
      view.finishNow();
      assert(stopped, 'stopped');
      view.highlight(2);
      const lit = view.rotor.querySelectorAll('.slice.winner');
      assertEqual(lit.length, 1, 'exactly one slice highlighted');
      assertEqual(lit[0].getAttribute('data-index'), '2', 'the second Adam, not the first');
      assertEqual(NW.indexAtPointer(rotationFromTransform(view.rotor.style.transform), 5), 2, 'and it is under the pointer');
      assert(view.rotor.classList.contains('has-winner'), 'the others are dimmed');
      view.render({ names: names, rotation: target, highlightIndex: null, locked: false });
      assertEqual(view.rotor.querySelectorAll('.winner').length, 0, 'a redraw without a highlight clears it');
      assert(!view.rotor.classList.contains('has-winner'), 'no dimming after the redraw');
      assertEqual(rotationFromTransform(view.rotor.style.transform), target, 'the redraw keeps the angle');
    });
  });

  // A label's turn on the page, in degrees: its own rotate() plus the wheel's.
  // 0 means it reads left to right, upright; cos > 0 means not upside down.
  const labelTurn = (text, wheelRotation) => {
    const m = /rotate\(\s*(-?[\d.]+)/.exec(text.getAttribute('transform') || '');
    assert(m, 'label has no rotate() transform: ' + text.getAttribute('transform'));
    return mod360(Number(m[1]) + wheelRotation);
  };
  const cosDeg = (deg) => Math.cos(deg * Math.PI / 180);
  // Where the label's first character starts, as a clockwise angle and a radius
  // on the unturned wheel (the label's own rotate() applied, the wheel's not).
  const labelStart = (text) => {
    const m = /rotate\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)/.exec(text.getAttribute('transform'));
    const turn = Number(m[1]) * Math.PI / 180;
    const cx = Number(m[2]);
    const cy = Number(m[3]);
    const p = text.getStartPositionOfChar(0);
    const dx = p.x - cx;
    const dy = p.y - cy;
    const x = cx + dx * Math.cos(turn) - dy * Math.sin(turn);
    const y = cy + dx * Math.sin(turn) + dy * Math.cos(turn);
    return { angle: clockwiseAngle(x, y), radius: Math.hypot(x - cx, y - cy) };
  };

  test('W8 the name under the left pointer reads left to right, from the rim towards the hub, for every n and every stop (FR2.3, FR5.1, owner request 2026-12-14)', () => {
    withWheelView({}, (view) => {
      for (let n = 2; n <= 12; n++) {
        const names = namesFor(n);
        for (let i = 0; i < n; i++) {
          [0, 0.5, 1].forEach((rand) => {
            const rotation = NW.targetRotation(i, n, 0, rand);
            view.render({ names: names, rotation: rotation, highlightIndex: i, locked: false });
            const text = sliceEls(view)[i].querySelector('text');
            const turn = labelTurn(text, rotation);
            assert(cosDeg(turn) > 0, 'n=' + n + ' slice ' + i + ' stop ' + rand + ': the winner label is turned ' +
              turn.toFixed(1) + ' degrees, so it reads upside down');
            if (rand === 0.5) {
              assert(cosDeg(turn) > 0.9999, 'n=' + n + ' slice ' + i + ': at the slice centre the label is level, turned ' + turn.toFixed(2));
            }
          });
          const text = sliceEls(view)[i].querySelector('text');
          const start = labelStart(text);
          const centre = mod360(270 + i * (360 / n));
          assert(Math.abs(mod360(start.angle - centre + 180) - 180) < 0.5,
            'n=' + n + ' slice ' + i + ': label starts at ' + start.angle.toFixed(1) + ' degrees, not on the slice centre line ' + centre.toFixed(1));
          assert(Math.abs(start.radius - 150) < 0.5, 'n=' + n + ' slice ' + i + ': label starts at radius ' + start.radius.toFixed(1) + ', not at the rim end (150)');
        }
      }
    });
  });

  test('W9 the pointer never covers a name: every label starts clear of the pointer tip, at any stop, for every n (FR2.5)', () => {
    return withWheelView({}, (view) => {
      const pointer = view.svg.querySelector('[data-testid="pointer"]');
      const half = (el) => parseFloat(getComputedStyle(el).strokeWidth) / 2;
      // The tip is the part of the pointer nearest the centre. The wheel turns
      // about the centre, so a label that stays inside this radius can never
      // touch the pointer, wherever the wheel stops.
      const nearest = Math.min.apply(null, pointer.getAttribute('points').trim().split(/\s+/)
        .map((p) => p.split(',').map(Number)).map((p) => Math.hypot(p[0] - 200, p[1] - 200))) - half(pointer);
      let smallestGap = Infinity;
      for (let n = 2; n <= 12; n++) {
        [namesFor(n), namesFor(n).map((name) => 'W'.repeat(17) + name)].forEach((names) => {
          view.render({ names: names, rotation: 0, highlightIndex: null, locked: false });
          sliceEls(view).forEach((slice, i) => {
            const text = slice.querySelector('text');
            const furthest = Math.hypot(labelStart(text).radius, labelSize(text) / 2) + half(text);
            const gap = nearest - furthest;
            smallestGap = Math.min(smallestGap, gap);
            assert(gap >= 2, 'n=' + n + ' slice ' + i + ' "' + text.textContent + '": ' +
              (gap < 0 ? 'the pointer covers ' + (-gap).toFixed(1) + ' px of the name' : 'only ' + gap.toFixed(1) + ' px clear of the pointer'));
          });
        });
      }
      return 'smallest gap ' + smallestGap.toFixed(1) + ' px';
    });
  });

  // ---- AppController: the whole page, wired (A1-A8; replaces T15, T16) ------
  // Every page test mounts into its own hidden box on a storage stub, with
  // fixed random numbers and fake timers; the stop is driven by app.finish()
  // and the 1.5 s settling by timers.run(1500).
  function withApp(opts, fn) {
    const options = opts || {};
    return withStorageStub((stub, getter) => {
      if (options.saved !== undefined) {
        stub.map.set(STORAGE_KEY, typeof options.saved === 'string' ? options.saved : JSON.stringify(options.saved));
      }
      const timers = fakeTimers();
      return inHiddenBox((box) => {
        const app = NW.mount(box, { random: options.random || fixedRandom([]), storage: getter, timers: timers });
        return fn({ app: app, box: box, stub: stub, getter: getter, timers: timers });
      });
    }, options.variant);
  }
  const pageNames = (box) => allByTestId(box, 'name-row').map((row) => row.querySelector('.name-text').textContent);
  const wheelLabels = (box) => sliceEls({ rotor: byTestId(box, 'wheel-rotor') }).map((s) => s.querySelector('text').textContent);
  const resultText = (box) => byTestId(box, 'result').textContent;
  const highlighted = (box) => Array.from(box.querySelectorAll('.slice.winner')).map((s) => Number(s.getAttribute('data-index')));
  const controlsDisabled = (box) => Array.from(byTestId(box, 'list-column').querySelectorAll('button, input')).map((el) => el.disabled);
  const addByEnter = (box, text) => {
    const input = byTestId(box, 'add-input');
    typeInto(input, text);
    press(input, 'Enter');
  };
  const savedSnapshot = (stub) => JSON.parse(stub.map.get(STORAGE_KEY));

  test('A1 spin, stop, spin again with no reload; each spin clears the result, highlight and message; an edited list spins as edited (replaces T15; BR3.1, BR3.5, FR3.1-FR3.4, FR5.1, AC1.5.1, AC1.5.2, AC2.3.1, AC2.3.2, AC2.3.4, AC2.5.1)', () => {
    withApp({ random: fixedRandom([0.1, 0.5, 0.7, 0.5, 0.99, 0.5]) }, ({ app, box }) => {
      assertList(pageNames(box), DEFAULT_NAMES, 'the list beside the wheel');
      assertList(wheelLabels(box), DEFAULT_NAMES, 'the wheel matches the list');
      assertEqual(resultText(box), '', 'no winner before the first spin');
      click(app.svg);
      assertEqual(app.engine.getPhase(), 'spinning', 'spinning');
      const transform = app.rotor.style.transform;
      click(app.svg);
      assertEqual(app.rotor.style.transform, transform, 'a click while spinning changes nothing');
      assertEqual(resultText(box), '', 'no winner text while spinning');
      assert(controlsDisabled(box).every((d) => d), 'the list is locked while spinning (AC1.5.1)');
      assertEqual(app.svg.getAttribute('aria-disabled'), 'true', 'the wheel says it is busy');
      app.finish();
      assertEqual(resultText(box), 'Winner: Adam', 'winner after the stop');
      assertList(highlighted(box), [0], 'Adam highlighted');
      assertEqual(NW.indexAtPointer(app.engine.getRotation(), 5), 0, 'Adam is under the pointer');
      assert(controlsDisabled(box).every((d) => !d), 'the list is usable again (AC1.5.2)');
      const firstStop = app.engine.getRotation();
      click(app.svg);
      assertEqual(app.engine.getPhase(), 'spinning', 'spins again with no reload');
      assertEqual(resultText(box), '', 'the old winner text is cleared at the start');
      assertList(highlighted(box), [], 'the old highlight is cleared at the start');
      assert(rotationFromTransform(app.rotor.style.transform) >= firstStop + 1800, 'five more turns from where it stood');
      app.finish();
      assertEqual(resultText(box), 'Winner: Derek', 'second winner');
      addByEnter(box, 'Fiona');
      assertList(highlighted(box), [], 'a list change clears the highlight');
      assertEqual(resultText(box), 'Winner: Derek', 'but the winner text stays until the next spin');
      assertList(wheelLabels(box), DEFAULT_NAMES.concat(['Fiona']), 'the wheel shows the edited list at once');
      click(app.svg);
      app.finish();
      assertEqual(resultText(box), 'Winner: Fiona', 'the edited list is spun (AC2.3.4)');
      assertEqual(NW.indexAtPointer(app.engine.getRotation(), 6), 5, 'Fiona is under the pointer');
    });
  });

  test('A2 with removal on, the winner leaves 1.5 s after the stop and the list and wheel redraw; a repeated name removes only that entry (BR4.2, FR6.2, AC3.1.2, AC3.1.3, AC3.1.4)', () => {
    withApp({ random: fixedRandom([0.99, 0.5, 0.3, 0.5]) }, ({ app, box, timers, stub }) => {
      addByEnter(box, 'Adam');
      byTestId(box, 'remove-winner-toggle').click();
      click(app.svg);
      app.finish();
      assertEqual(resultText(box), 'Winner: Adam', 'winner shown');
      assertList(pageNames(box), DEFAULT_NAMES.concat(['Adam']), 'the winner is still listed while settling');
      assertList(highlighted(box), [5], 'the second Adam is highlighted');
      assertEqual(app.engine.getPhase(), 'settling', 'settling');
      assert(timers.delays().indexOf(1500) >= 0, 'a 1.5 s settling timer');
      assert(controlsDisabled(box).every((d) => d), 'still locked while settling');
      click(app.svg);
      assertEqual(app.engine.getPhase(), 'settling', 'a spin request while settling is ignored');
      assertEqual(timers.run(1500), 1, 'settling ends');
      assertList(pageNames(box), DEFAULT_NAMES, 'only the second Adam left the list');
      assertEqual(wheelLabels(box).length, 5, 'the wheel redrew with 5 slices');
      assertList(highlighted(box), [], 'nothing highlighted after the removal');
      assertEqual(resultText(box), 'Winner: Adam', 'the winner text stays');
      assertEqual(app.engine.getPhase(), 'stopped', 'stopped');
      assert(controlsDisabled(box).every((d) => !d), 'usable again');
      assertList(savedSnapshot(stub).waiting, [{ name: 'Adam', order: 6, takenOffSeq: 1 }], 'the waiting entry is saved');
      byTestId(box, 'remove-winner-toggle').click();
      click(app.svg);
      app.finish();
      assertList(timers.delays(), [], 'removal off: no settling');
      assertEqual(resultText(box), 'Winner: Brett', 'winner');
      assertList(pageNames(box), DEFAULT_NAMES, 'removal off leaves the list alone (AC3.1.4)');
      assertEqual(savedSnapshot(stub).waiting.length, 1, 'and the waiting Adam stays waiting');
    });

    // AC1.4.2, NFR4.2: unusual names win, are highlighted, edited and removed.
    const odd = ['<b>Al</b>', 'O"Brien', 'a"]', 'a\\b', '[x]'];
    const oddSaved = { version: 1, entries: odd.map((name, i) => ({ name: name, order: i + 1 })), waiting: [], removeWinner: false, lastWinnerName: null };
    const randoms = [];
    odd.forEach((_, i) => randoms.push((i + 0.5) / odd.length, 0.5));
    withApp({ saved: oddSaved, random: fixedRandom(randoms) }, ({ app, box }) => {
      odd.forEach((name, i) => {
        click(app.svg);
        app.finish();
        assertEqual(resultText(box), 'Winner: ' + name, 'winner text for ' + name);
        assertList(highlighted(box), [i], 'highlight for ' + name);
        assertEqual(NW.indexAtPointer(app.engine.getRotation(), odd.length), i, name + ' is under the pointer');
      });
      odd.forEach((name, i) => {
        byTestId(allByTestId(box, 'name-row')[i], 'name-button').click();
        const field = byTestId(box, 'name-input');
        assertEqual(field.value, name, 'the edit field holds ' + name);
        typeInto(field, name + '2');
        press(field, 'Enter');
        assertEqual(pageNames(box)[i], name + '2', 'edited ' + name);
      });
      assertList(wheelLabels(box), odd.map((n) => n + '2'), 'the wheel shows the edited names as text');
      for (let k = 0; k < 3; k++) byTestId(allByTestId(box, 'name-row')[0], 'remove-button').click();
      assertList(pageNames(box), [odd[3] + '2', odd[4] + '2'], 'removed one by one');
      assertEqual(box.querySelectorAll('b').length, 0, 'no <b> element anywhere');
    });
  });

  test('A3 E1b end to end: both waiting names return in original order, ALL_BACK, and the winner is re-highlighted by entry (BR4.3, FR6.3, AC3.2.1, AC3.2.4, AC3.2.5)', () => {
    const saved = {
      version: 1,
      entries: [{ name: 'Eric', order: 5 }, { name: 'Fiona', order: 6 }],
      waiting: [{ name: 'Brett', order: 2, takenOffSeq: 1 }, { name: 'Derek', order: 4, takenOffSeq: 2 }],
      removeWinner: true,
      lastWinnerName: 'Derek'
    };
    withApp({ saved: saved, random: fixedRandom([0.1, 0.5, 0.1, 0.5]) }, ({ app, box, timers, stub }) => {
      assertEqual(resultText(box), 'Winner: Derek', 'last winner from before');
      click(app.svg);
      app.finish();
      assertEqual(resultText(box), 'Winner: Eric', 'Eric wins');
      assertList(highlighted(box), [0], 'Eric highlighted at index 0');
      assertEqual(app.engine.getPhase(), 'settling', 'a return is due');
      timers.run(1500);
      assertList(pageNames(box), ['Brett', 'Derek', 'Eric', 'Fiona'], 'returned in original order');
      assertList(wheelLabels(box), ['Brett', 'Derek', 'Eric', 'Fiona'], 'the wheel matches');
      assertEqual(messageOf({ el: box }), 'All names are back on the wheel', 'message');
      assertList(highlighted(box), [2], 'Eric stays and is re-highlighted at index 2');
      assertEqual(savedSnapshot(stub).waiting.length, 0, 'nothing waiting is saved');
      assertEqual(savedSnapshot(stub).lastWinnerName, 'Eric', 'the winner is saved');
      click(app.svg);
      assertEqual(messageOf({ el: box }), '', 'the next spin clears the message');
    });
  });

  test('A4 with removal on, 2 names and none waiting: TOO_FEW at once, no settling, the winner stays (BR4.4, FR6.4, AC3.2.2)', () => {
    const saved = { version: 1, entries: [{ name: 'Al', order: 1 }, { name: 'Bo', order: 2 }], waiting: [], removeWinner: true, lastWinnerName: null };
    withApp({ saved: saved, random: fixedRandom([0.9, 0.5]) }, ({ app, box, timers }) => {
      click(app.svg);
      app.finish();
      assertEqual(resultText(box), 'Winner: Bo', 'winner');
      assertEqual(messageOf({ el: box }), 'The wheel needs at least 2 names', 'message at once');
      assertList(timers.delays(), [], 'no settling timer');
      assertEqual(app.engine.getPhase(), 'stopped', 'stopped at once');
      assertList(pageNames(box), ['Al', 'Bo'], 'the winner stays');
      assertList(highlighted(box), [1], 'and stays highlighted');
      assert(controlsDisabled(box).every((d) => !d), 'usable at once');
    });
  });

  test('A5 a reload restores the list, the setting and "Winner: <name>" with no highlight; damaged or blocked storage shows its message (BR5.2-BR5.5, FR7.1-FR7.5, AC4.1.1, AC4.1.3, AC4.2.1, AC4.3.1, AC4.3.2)', () => {
    withStorageStub((stub, getter) => {
      inHiddenBox((box) => {
        const timers = fakeTimers();
        const app = NW.mount(box, { random: fixedRandom([0.3, 0.5]), storage: getter, timers: timers });
        assertList(pageNames(box), DEFAULT_NAMES, 'first visit: the default names (AC4.2.1)');
        assertEqual(byTestId(box, 'remove-winner-toggle').checked, false, 'first visit: removal off');
        assertEqual(resultText(box), '', 'first visit: no winner');
        addByEnter(box, 'Fiona');
        byTestId(box, 'remove-winner-toggle').click();
        click(app.svg);
        app.finish();
        timers.run(1500);
        assertList(pageNames(box), ['Adam', 'Charlie', 'Derek', 'Eric', 'Fiona'], 'Brett taken off');
      });
      inHiddenBox((box) => {
        const app = NW.mount(box, { random: fixedRandom([]), storage: getter, timers: fakeTimers() });
        assertList(pageNames(box), ['Adam', 'Charlie', 'Derek', 'Eric', 'Fiona'], 'the list after the reload');
        assertEqual(byTestId(box, 'remove-winner-toggle').checked, true, 'the setting after the reload');
        assertEqual(resultText(box), 'Winner: Brett', 'the last winner as text');
        assertList(highlighted(box), [], 'no highlight after a reload (AC4.1.3)');
        assertEqual(messageOf({ el: box }), '', 'no message');
        assertEqual(app.engine.getPhase(), 'idle', 'ready to spin');
      });
    });
    withApp({ saved: '{"version":1,"entries":"broken"' }, ({ box }) => {
      assertList(pageNames(box), DEFAULT_NAMES, 'damaged: the default names');
      assertEqual(messageOf({ el: box }), 'Your saved list could not be loaded, so the starting names are back', 'damaged: message');
    });
    withApp({ variant: 'throw-on-read' }, ({ box }) => {
      assertList(pageNames(box), DEFAULT_NAMES, 'blocked: the default names');
      assertEqual(messageOf({ el: box }), 'This browser is not saving, so changes will not be remembered', 'blocked: message');
    });
  });

  test('A6 nothing is saved while spinning or settling; a failed save shows SAVE_BLOCKED over any other message; no cookies, no outside URLs (replaces T16; BR5.1, BR5.4, BR5.6, NFR1, NFR4.4, NFR4.5, AC2.7.2, AC4.1.4)', () => {
    const external = /^\s*([a-z][a-z0-9+.-]*:|\/\/)/i;
    Array.from(document.querySelectorAll('[src], [href]')).forEach((el) => {
      const url = el.getAttribute('src') || el.getAttribute('href');
      assert(!external.test(url), '<' + el.tagName.toLowerCase() + '> loads an outside URL: ' + url);
    });
    assertEqual(document.querySelectorAll('link').length, 0, '<link> elements');
    Array.from(document.querySelectorAll('style')).forEach((style) => {
      assert(!/url\(|@import/.test(style.textContent), 'a stylesheet references an outside resource');
    });
    const cookieBefore = document.cookie;
    withApp({ random: fixedRandom([0.5, 0.5, 0.1, 0.5]) }, ({ app, box, stub, timers }) => {
      assertEqual(stub.setCalls, 0, 'opening the page saves nothing');
      byTestId(box, 'remove-winner-toggle').click();
      assertEqual(stub.setCalls, 1, 'the setting change is saved');
      click(app.svg);
      assertEqual(stub.setCalls, 1, 'nothing saved while spinning');
      app.finish();
      assertEqual(stub.setCalls, 1, 'nothing saved while settling');
      timers.run(1500);
      assertEqual(stub.setCalls, 2, 'saved once after the spin finished');
      assertEqual(savedSnapshot(stub).lastWinnerName, 'Charlie', 'with the winner');
      byTestId(box, 'remove-winner-toggle').click();
      click(app.svg);
      app.finish();
      assertEqual(stub.setCalls, 4, 'a spin with removal off saves once at the stop');
      assertList(Array.from(stub.map.keys()), [STORAGE_KEY], 'only one key');
    });
    assertEqual(document.cookie, cookieBefore, 'cookies untouched');
    const returning = {
      version: 1,
      entries: [{ name: 'Al', order: 1 }, { name: 'Bo', order: 2 }],
      waiting: [{ name: 'Cy', order: 3, takenOffSeq: 1 }],
      removeWinner: true,
      lastWinnerName: null
    };
    withApp({ variant: 'throw-on-write', saved: returning, random: fixedRandom([0.1, 0.5]) }, ({ app, box, timers }) => {
      assertEqual(messageOf({ el: box }), '', 'reading works, so no message yet');
      click(app.svg);
      app.finish();
      timers.run(1500);
      assertList(pageNames(box), ['Al', 'Bo', 'Cy'], 'the return still happens in memory');
      assertEqual(messageOf({ el: box }), 'This browser is not saving, so changes will not be remembered', 'SAVE_BLOCKED replaces ALL_BACK');
      addByEnter(box, 'Di');
      assertList(pageNames(box), ['Al', 'Bo', 'Cy', 'Di'], 'the wheel keeps working');
      assertEqual(messageOf({ el: box }), 'This browser is not saving, so changes will not be remembered', 'shown again after each failed save');
    });
  });

  test('A7 keyboard: Enter and Space on the focused wheel spin, Space does not scroll, and focus stays on the wheel (US2.6, NFR5, AC2.6.1, AC2.6.2)', () => {
    withApp({ random: fixedRandom([0.1, 0.5, 0.5, 0.5]) }, ({ app }) => {
      app.svg.focus();
      assertEqual(document.activeElement, app.svg, 'the wheel takes focus');
      press(app.svg, 'Enter');
      assertEqual(app.engine.getPhase(), 'spinning', 'Enter spins');
      assertEqual(document.activeElement, app.svg, 'focus stays during the spin');
      app.finish();
      const spaceAllowed = app.svg.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
      assertEqual(app.engine.getPhase(), 'spinning', 'Space spins');
      assertEqual(spaceAllowed, false, 'Space is kept from scrolling the page');
      app.finish();
      assertEqual(document.activeElement, app.svg, 'focus is still on the wheel');
      assertEqual(byTestId(app.container, 'result').getAttribute('aria-live'), 'polite', 'the result is announced');
    });
  });

  test('A8 speed: a spin starts, and a list change redraws, within 100 ms at 12 names of 20 wide characters (best of 5 after a warm-up) (NFR3.1, NFR3.2, NFR3.3)', () => {
    const wideNames = (round) => Array.from({ length: 12 }, (_, i) => 'W'.repeat(18) + String.fromCharCode(65 + round) + String.fromCharCode(65 + i));
    const saved = {
      version: 1,
      entries: wideNames(0).map((name, i) => ({ name: name, order: i + 1 })),
      waiting: [],
      removeWinner: false,
      lastWinnerName: null
    };
    const randoms = [];
    for (let i = 0; i < 12; i++) randoms.push(0.37, 0.5);
    return withApp({ saved: saved, random: fixedRandom(randoms) }, ({ app, box }) => {
      // NFR3.1: from the click until the rotor's transform is set.
      const spinTimes = [];
      for (let round = 0; round < 6; round++) {
        const t0 = performance.now();
        click(app.svg);
        const t1 = performance.now();
        assertEqual(app.engine.getPhase(), 'spinning', 'round ' + round + ' spinning');
        app.finish();
        if (round > 0) spinTimes.push(t1 - t0);
      }
      const bestSpin = Math.min.apply(null, spinTimes);
      assert(bestSpin < 100, 'a spin took ' + bestSpin.toFixed(1) + ' ms to start');

      // NFR3.2, end to end: an edit through the list, new name each round.
      const editTimes = [];
      for (let round = 0; round < 6; round++) {
        byTestId(allByTestId(box, 'name-row')[round], 'name-button').click();
        const field = byTestId(box, 'name-input');
        typeInto(field, 'M'.repeat(19) + String.fromCharCode(65 + round));
        const t0 = performance.now();
        press(field, 'Enter');
        if (round > 0) editTimes.push(performance.now() - t0);
      }
      const bestEdit = Math.min.apply(null, editTimes);
      assert(bestEdit < 100, 'an edit took ' + bestEdit.toFixed(1) + ' ms to redraw');

      // NFR3.2, cold label cache: a full redraw of the wheel and the list with
      // 12 new names each round, through the same blocks the page uses.
      const redrawTimes = inHiddenBox((spare) => {
        const view = NW.createWheelView({ timers: fakeTimers() });
        const editor = NW.createListEditor({});
        spare.appendChild(view.svg);
        spare.appendChild(editor.el);
        const times = [];
        for (let round = 1; round <= 6; round++) {
          const names = wideNames(round);
          const entries = names.map((name, i) => ({ id: i + 1, name: name }));
          const t0 = performance.now();
          view.render({ names: names, rotation: 0, highlightIndex: null, locked: false });
          editor.render({ entries: entries, removeWinner: false, locked: false, message: null, editingId: null, editDraft: '' });
          if (round > 1) times.push(performance.now() - t0);
        }
        return times;
      });
      const bestRedraw = Math.min.apply(null, redrawTimes);
      assert(bestRedraw < 100, 'a cold redraw took ' + bestRedraw.toFixed(1) + ' ms');
      return 'spin ' + bestSpin.toFixed(1) + ' ms, edit ' + bestEdit.toFixed(1) + ' ms, cold redraw ' + bestRedraw.toFixed(1) +
        ' ms (worst cold ' + Math.max.apply(null, redrawTimes).toFixed(1) + ' ms)';
    });
  });

  test('A9 after every spin the winning name, next to the left pointer, reads left to right (FR5.1, FR5.2, owner request 2026-12-14)', () => {
    const randoms = [];
    for (let i = 0; i < 12; i++) randoms.push((i + 0.5) / 12, i % 3 === 0 ? 0 : (i % 3 === 1 ? 0.5 : 1));
    const saved = {
      version: 1,
      entries: namesFor(12).map((name, i) => ({ name: name, order: i + 1 })),
      waiting: [],
      removeWinner: false,
      lastWinnerName: null
    };
    withApp({ saved: saved, random: fixedRandom(randoms) }, ({ app, box }) => {
      for (let spin = 0; spin < 12; spin++) {
        click(app.svg);
        app.finish();
        const lit = box.querySelectorAll('.slice.winner');
        assertEqual(lit.length, 1, 'spin ' + spin + ': one winner');
        assertEqual(lit[0].getAttribute('data-index'), String(spin), 'spin ' + spin + ': winner index');
        const turn = labelTurn(lit[0].querySelector('text'), app.engine.getRotation());
        assert(cosDeg(turn) > 0, 'spin ' + spin + ': the winner label is turned ' + turn.toFixed(1) + ' degrees, so it reads upside down');
      }
    });
  });

  runAll();
})();
