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

  // Returns a random function that yields the given values in order.
  function sequence(values) {
    var i = 0;
    var fn = function () {
      if (i >= values.length) throw new Error('sequence exhausted after ' + values.length + ' values');
      fn.calls += 1;
      return values[i++];
    };
    fn.calls = 0;
    return fn;
  }
  function pointerAngleFor(rotationDeg) {
    return ((-rotationDeg % 360) + 360) % 360;
  }
  function assertThrows(fn, message) {
    var threw = false;
    try { fn(); } catch (e) { threw = true; }
    assert(threw, message || 'expected an error to be thrown');
  }

  // ---- Business logic (T1-T8) -----------------------------------------------
  test('T1 pickIndex gives each name 18-22% of 10,000 picks (FR3.1)', function () {
    var counts = [0, 0, 0, 0, 0];
    for (var i = 0; i < 10000; i++) counts[NW.pickIndex(Math.random())] += 1;
    counts.forEach(function (count, index) {
      var share = count / 10000;
      assert(share >= 0.18 && share <= 0.22,
        NW.NAMES[index] + ' won ' + (share * 100).toFixed(2) + '% of picks, outside 18-22%');
    });
    return counts.map(function (c, i) { return NW.NAMES[i] + ' ' + (c / 100).toFixed(1) + '%'; }).join(', ');
  });

  test('T2 pickIndex edge values: 0 gives Adam, 0.999999 gives Eric, never out of range (FR3.1 edge)', function () {
    assertEqual(NW.NAMES[NW.pickIndex(0)], 'Adam', 'rand 0');
    assertEqual(NW.NAMES[NW.pickIndex(0.999999)], 'Eric', 'rand 0.999999');
    assertEqual(NW.pickIndex(1), 4, 'rand 1 is clamped');
    assertEqual(NW.pickIndex(-0.1), 0, 'negative rand is clamped');
    for (var i = 0; i < 1000; i++) {
      var index = NW.pickIndex(Math.random());
      assert(index >= 0 && index <= 4 && index % 1 === 0, 'index out of range: ' + index);
    }
    assertThrows(function () { NW.pickIndex(NaN); }, 'NaN must be rejected');
    assertThrows(function () { NW.pickIndex('0.5'); }, 'a string must be rejected');
  });

  test('T3 targetRotation lands inside the chosen slice, at least 5 degrees from both edges (FR3.2)', function () {
    NW.NAMES.forEach(function (name, index) {
      [0, 0.5, 0.999999].forEach(function (rand) {
        var rotation = NW.targetRotation(index, rand);
        assertEqual(NW.indexAtPointer(rotation), index, name + ' rand ' + rand + ' indexAtPointer');
        var offset = pointerAngleFor(rotation) - index * NW.SLICE_DEG;
        assert(offset >= 5, name + ' rand ' + rand + ': only ' + offset.toFixed(3) + ' degrees from the leading edge');
        assert(NW.SLICE_DEG - offset >= 5,
          name + ' rand ' + rand + ': only ' + (NW.SLICE_DEG - offset).toFixed(3) + ' degrees from the trailing edge');
      });
    });
    assertThrows(function () { NW.targetRotation(5, 0.5); }, 'index 5 must be rejected');
    assertThrows(function () { NW.targetRotation(1.5, 0.5); }, 'a fractional index must be rejected');
  });

  test('T4 targetRotation includes at least 5 full turns (FR2.2 feel)', function () {
    assert(NW.EXTRA_TURNS >= 5, 'EXTRA_TURNS is ' + NW.EXTRA_TURNS);
    NW.NAMES.forEach(function (name, index) {
      [0, 0.5, 0.999999].forEach(function (rand) {
        var rotation = NW.targetRotation(index, rand);
        assert(rotation >= 5 * 360, name + ' rand ' + rand + ': rotation ' + rotation + ' is under 5 turns');
      });
    });
  });

  test('T5 spinner: start() from idle returns the winner and moves to spinning (happy path)', function () {
    var spinner = NW.createSpinner(sequence([0.5, 0.25]));
    assertEqual(spinner.getState(), 'idle', 'initial state');
    var result = spinner.start();
    assert(result, 'start() returned nothing');
    assertEqual(result.name, 'Charlie', 'winner for rand 0.5');
    assertEqual(NW.indexAtPointer(result.rotation), result.index, 'rotation stops on the winner');
    assertEqual(spinner.getState(), 'spinning', 'state after start');
    assertEqual(spinner.finish(), result, 'finish() returns the same result');
    assertEqual(spinner.getState(), 'stopped', 'state after finish');
  });

  test('T6 spinner: a second start() while spinning is refused and the winner does not change (FR5.1)', function () {
    var randomFn = sequence([0.1, 0.5, 0.9, 0.9]);
    var spinner = NW.createSpinner(randomFn);
    var first = spinner.start();
    assertEqual(spinner.start(), null, 'second start() while spinning');
    assertEqual(spinner.getState(), 'spinning', 'still spinning');
    assertEqual(spinner.getResult(), first, 'result object unchanged');
    assertEqual(spinner.getResult().name, 'Adam', 'winner unchanged');
    assertEqual(randomFn.calls, 2, 'refused start() must not draw new random numbers');
  });

  test('T7 spinner: start() after stopped is refused (FR5.2)', function () {
    var spinner = NW.createSpinner(sequence([0.9, 0.5, 0.1, 0.1]));
    var first = spinner.start();
    spinner.finish();
    assertEqual(spinner.start(), null, 'start() after stop');
    assertEqual(spinner.finish(), null, 'finish() after stop');
    assertEqual(spinner.getState(), 'stopped', 'still stopped');
    assertEqual(spinner.getResult().name, first.name, 'winner unchanged');
    assertEqual(first.name, 'Eric', 'winner for rand 0.9');
  });

  test('T8 a new spinner starts in idle, so a reload allows exactly one new spin (FR5.3)', function () {
    var used = NW.createSpinner(sequence([0.3, 0.5]));
    used.start();
    used.finish();
    var fresh = NW.createSpinner(sequence([0.7, 0.5]));
    assertEqual(fresh.getState(), 'idle', 'fresh spinner state');
    assertEqual(fresh.getResult(), null, 'fresh spinner has no result');
    assertEqual(fresh.start().name, 'Derek', 'fresh spinner spins once');
    assertEqual(fresh.start(), null, 'and only once');
    assertThrows(function () { NW.createSpinner(); }, 'createSpinner without a random function must be rejected');
  });

  // ---- Frontend behaviour (T9-T16) ------------------------------------------
  // Each page test mounts its own hidden wheel, so the visible wheel is never spun.
  function withFreshWheel(randomFn, fn) {
    var container = document.createElement('div');
    container.style.cssText = 'position:absolute;left:-10000px;top:0;';
    document.body.appendChild(container);
    try {
      return fn(NW.mount(container, randomFn), container);
    } finally {
      container.parentNode.removeChild(container);
    }
  }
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

  test('T9 the page shows 5 slices in the order Adam, Brett, Charlie, Derek, Eric, each 72 degrees (FR1.1)', function () {
    withFreshWheel(Math.random, function (wheel) {
      var slices = wheel.rotor.querySelectorAll('.slice');
      assertEqual(slices.length, 5, 'slice count');
      var expected = ['Adam', 'Brett', 'Charlie', 'Derek', 'Eric'];
      Array.prototype.forEach.call(slices, function (slice, i) {
        assertEqual(slice.getAttribute('data-name'), expected[i], 'slice ' + i + ' name');
        assertEqual(slice.querySelector('text').textContent, expected[i], 'slice ' + i + ' label');
        var d = slice.querySelector('path').getAttribute('d');
        var m = /L(-?[\d.]+),(-?[\d.]+) A[\d.]+,[\d.]+ 0 0 1 (-?[\d.]+),(-?[\d.]+)/.exec(d);
        assert(m, 'cannot read the wedge path of ' + expected[i] + ': ' + d);
        var start = clockwiseAngle(+m[1], +m[2]);
        var end = clockwiseAngle(+m[3], +m[4]);
        var span = ((end - start) + 360) % 360;
        assert(Math.abs(start - i * 72) < 0.01 || Math.abs(start - i * 72) > 359.99,
          expected[i] + ' starts at ' + start.toFixed(2) + ' degrees, expected ' + (i * 72));
        assert(Math.abs(span - 72) < 0.01, expected[i] + ' spans ' + span.toFixed(2) + ' degrees, expected 72');
      });
    });
  });

  test('T10 every pair of neighbouring slices (including Eric next to Adam) has different colours (FR1.2)', function () {
    withFreshWheel(Math.random, function (wheel) {
      var paths = wheel.rotor.querySelectorAll('.slice path');
      for (var i = 0; i < paths.length; i++) {
        var here = getComputedStyle(paths[i]).fill;
        var next = getComputedStyle(paths[(i + 1) % paths.length]).fill;
        assert(here !== next, 'slices ' + i + ' and ' + ((i + 1) % paths.length) + ' share the colour ' + here);
      }
      var label = getComputedStyle(wheel.rotor.querySelector('.slice text'));
      assert(parseFloat(label.strokeWidth) > 0, 'names need a contrasting outline to stay readable');
    });
  });

  test('T11 the pointer is not inside the rotating group (FR1.3)', function () {
    withFreshWheel(sequence([0.5, 0.5]), function (wheel) {
      var pointer = wheel.svg.querySelector('[data-testid="pointer"]');
      assert(pointer, 'pointer missing');
      assert(!wheel.rotor.contains(pointer), 'pointer is inside the rotor');
      click(wheel.svg);
      assertEqual(pointer.getAttribute('transform'), null, 'pointer transform attribute');
      assertEqual(pointer.style.transform, '', 'pointer style transform');
    });
  });

  test('T12 clicking the wheel puts it in spinning and sets a rotate transform at once (FR2.1, NFR3)', function () {
    withFreshWheel(sequence([0.3, 0.5]), function (wheel) {
      assertEqual(wheel.spinner.getState(), 'idle', 'before click');
      var before = performance.now();
      click(wheel.svg);
      var elapsed = performance.now() - before;
      assertEqual(wheel.spinner.getState(), 'spinning', 'after click');
      assertEqual(rotationFromTransform(wheel.rotor.style.transform), wheel.spinner.getResult().rotation,
        'rotor transform matches the target rotation');
      assert(elapsed < 100, 'click handler took ' + elapsed.toFixed(1) + ' ms');
    });
  });

  test('T13 the transition is 2500-3500 ms with a slowing-down curve (FR2.2)', function () {
    withFreshWheel(sequence([0.3, 0.5]), function (wheel) {
      click(wheel.svg);
      var style = getComputedStyle(wheel.rotor);
      assert(/transform/.test(style.transitionProperty), 'transition property is ' + style.transitionProperty);
      var ms = durationMs(style.transitionDuration);
      assert(ms >= 2500 && ms <= 3500, 'spin lasts ' + ms + ' ms');
      var curve = /cubic-bezier\(([^)]+)\)/.exec(style.transitionTimingFunction);
      assert(curve, 'timing function is ' + style.transitionTimingFunction);
      var p = curve[1].split(',').map(parseFloat);
      assert(p[1] / p[0] > 1, 'curve does not start fast');
      assert((1 - p[3]) / (1 - p[2]) < 1, 'curve does not slow down at the end');
      return ms + ' ms, ' + style.transitionTimingFunction;
    });
  });

  test('T14 winner text and highlight appear only when the spin finishes, on the slice under the pointer (FR4.1, FR4.2)', function () {
    withFreshWheel(sequence([0.7, 0.5]), function (wheel) {
      assertEqual(wheel.resultEl.textContent, '', 'text before the spin');
      click(wheel.svg);
      assertEqual(wheel.resultEl.textContent, '', 'text while spinning');
      assertEqual(wheel.rotor.querySelectorAll('.winner').length, 0, 'highlight while spinning');
      wheel.finish();
      assertEqual(wheel.resultEl.textContent, 'Winner: Derek', 'text after the stop');
      var underPointer = NW.NAMES[NW.indexAtPointer(rotationFromTransform(wheel.rotor.style.transform))];
      assertEqual(underPointer, 'Derek', 'slice under the pointer');
      var highlighted = wheel.rotor.querySelectorAll('.slice.winner');
      assertEqual(highlighted.length, 1, 'highlighted slice count');
      assertEqual(highlighted[0].getAttribute('data-name'), 'Derek', 'highlighted slice');
    });
  });

  test('T15 clicks during the spin and after it stops change nothing (FR5.1, FR5.2 page level)', function () {
    // Only two random values: a second spin would exhaust the sequence and fail loudly.
    withFreshWheel(sequence([0.1, 0.5]), function (wheel) {
      click(wheel.svg);
      var transform = wheel.rotor.style.transform;
      click(wheel.svg);
      assertEqual(wheel.rotor.style.transform, transform, 'transform after a click while spinning');
      assertEqual(wheel.resultEl.textContent, '', 'no winner text while spinning');
      wheel.finish();
      click(wheel.svg);
      assertEqual(wheel.rotor.style.transform, transform, 'transform after a click once stopped');
      assertEqual(wheel.spinner.getState(), 'stopped', 'state');
      assertEqual(wheel.resultEl.textContent, 'Winner: Adam', 'result unchanged');
      assertEqual(wheel.rotor.querySelectorAll('.winner').length, 1, 'still one highlight');
    });
  });

  test('T16 the page uses no external URLs and writes nothing to cookies or storage during a spin (NFR1, NFR4)', function () {
    var external = /^\s*([a-z][a-z0-9+.-]*:|\/\/)/i;
    Array.prototype.forEach.call(document.querySelectorAll('[src], [href]'), function (el) {
      var url = el.getAttribute('src') || el.getAttribute('href');
      assert(!external.test(url), '<' + el.tagName.toLowerCase() + '> loads an external URL: ' + url);
    });
    assertEqual(document.querySelectorAll('link').length, 0, '<link> elements');
    Array.prototype.forEach.call(document.querySelectorAll('style'), function (style) {
      assert(!/url\(|@import/.test(style.textContent), 'a stylesheet references an external resource');
    });

    function storageLength(name) {
      try { return window[name].length; } catch (e) { return null; } // blocked on file:// by some browsers
    }
    var cookieBefore = document.cookie;
    var localBefore = storageLength('localStorage');
    var sessionBefore = storageLength('sessionStorage');
    withFreshWheel(sequence([0.5, 0.5]), function (wheel) {
      click(wheel.svg);
      wheel.finish();
    });
    assertEqual(document.cookie, cookieBefore, 'cookies');
    var skipped = [];
    if (localBefore === null) skipped.push('localStorage'); else assertEqual(storageLength('localStorage'), localBefore, 'localStorage');
    if (sessionBefore === null) skipped.push('sessionStorage'); else assertEqual(storageLength('sessionStorage'), sessionBefore, 'sessionStorage');
    return skipped.length ? skipped.join(' and ') + ' check skipped: blocked by the browser' : '';
  });

  runAll();
})();
