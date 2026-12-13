# Requirements Analysis Questions

Your request is clear on the core behaviour (5 names, click to spin, random result, one spin per page load, runs locally). These questions cover the few details it leaves open.

## Q1. [Product owner] How should the result be shown when the wheel stops?

The wheel lands on a name; this decides how obvious the winner is.

A. A fixed pointer at the top of the wheel only; the name under it is the result
B. The pointer, plus the winning name shown in text below the wheel (e.g. "Winner: Charlie")
C. The pointer, the text below the wheel, and the winning slice highlighted
X. Other (please specify)

[Answer]: C

## Q2. [Product owner] How long should a spin take before the wheel stops?

The wheel slows down gradually; this is the total time from click to stop.

A. About 3 seconds
B. About 5 seconds
C. About 8 seconds
X. Other (please specify)

[Answer]: A

## Q3. [Developer] How should the app be built and opened?

You said it runs locally in your browser; this decides whether you need any tools installed.

A. One `index.html` file with plain HTML, CSS and JavaScript; open it by double-clicking, nothing to install
B. Plain HTML, CSS and JavaScript split into separate files in one folder; still opened by double-clicking
C. A small framework project (for example React with Vite), started with a dev server
X. Other (please specify)

[Answer]: A
