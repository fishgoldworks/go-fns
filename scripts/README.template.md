# Go Functions

**JavaScript utilities for composing and adapting functions, controlling execution and handling results.**

[![Source line coverage](https://img.shields.io/badge/coverage-100%25-brightgreen.svg)](#development)
[![Documentation](https://img.shields.io/badge/docs-100%25-brightgreen.svg)](docs/API.md)

- **Version:** [{{VERSION}}](CHANGELOG.md)
- **Licence:** [{{LICENSE}}](LICENSE.md)

Build synchronous or asynchronous pipelines, observe intermediate values, and combine predicates. Adapt callback arguments, capture success or failure, and reuse results from matching calls. Schedule callbacks and control how often they run.

No runtime dependencies. TypeScript declarations included.

**[View full API documentation](docs/API.md)**

## Contents

{{TOC}}

## Installation

Using npm:

```sh
npm install go-fns
```

Using Yarn:

```sh
yarn add go-fns
```

### Runtime support

<!-- prettier-ignore -->
| Environment | Requirement |
| --- | --- |
| CommonJS | Node.js 8.0.0 or later, including function subpaths and existing public `src/` imports. |
| ES modules | Node.js 14.13.0 or later, or Node.js 12.x from 12.20.0, for default and named imports. |
| Browser | Modern browsers with `Reflect.apply`, `Number.isInteger`, `Number.isFinite`, promises and async functions. |

- **Module entry points.** Root imports use CommonJS interoperability. Function subpaths have native ES module entries.
- **Cancellation.** [`sleep`](docs/API.md#sleepmilliseconds-options) accepts a host-supplied AbortSignal-compatible object. Native `AbortController` and `AbortSignal` constructors are optional.
- **Optional host capabilities.** Schedulers fall back to `Date.now()` when `performance` or its `now` method is unavailable. Only timer operations require host timers. The library accepts any of `globalThis`, `self`, `global` or `window` as the host alias. See [optional host capabilities](docs/API.md#optional-host-capabilities) for fallback and failure behaviour.
- **Polyfills.** The package installs no global polyfills.

See [Development](#development) for contributor requirements.

## Usage

### ES modules

Build a title formatter that trims whitespace and fills in blank titles.

<!-- prettier-ignore -->
```javascript
import { pipe, when } from 'go-fns';

const prepareTitle = pipe(
  title => title.trim(),
  when(title => title.length === 0, () => 'Untitled')
);

prepareTitle('  Draft  ');   // => "Draft"
prepareTitle('   ');         // => "Untitled"
```

A default import (`import Functions from 'go-fns'`) exposes the complete public API object. The package entry is CommonJS; Node loads these ES module imports through its CommonJS interoperability.

### CommonJS

<!-- prettier-ignore -->
```javascript
const { pipe, when } = require('go-fns');

const prepareTitle = pipe(
  title => title.trim(),
  when(title => title.length === 0, () => 'Untitled')
);

prepareTitle('  Draft  ');   // => "Draft"
prepareTitle('   ');         // => "Untitled"
```

### Function subpaths

Import [`pipe`](docs/API.md#pipefns) or [`when`](docs/API.md#whenpredicate-transform) directly when you only need one function. Every top-level function has an individual import path. CommonJS returns the
same callable directly; ES modules provide both named and default exports, such
as `import { pipe } from 'go-fns/pipe'` or `import pipe from 'go-fns/pipe'`.

<!-- prettier-ignore -->
```javascript
const pipe = require('go-fns/pipe');
const when = require('go-fns/when');

const prepareTitle = pipe(
  title => title.trim(),
  when(title => title.length === 0, () => 'Untitled')
);

prepareTitle('  Draft  ');   // => "Draft"
prepareTitle('   ');         // => "Untitled"
```

These entries share function identity with named root imports
and load the function's implementation directly. Existing public `src/` imports,
with or without `.js`, remain supported, including `go-fns/src/pipe` and
`go-fns/src/logic/not.js`.

### Browser

- [Minified bundle](https://cdn.jsdelivr.net/npm/{{NAME}}@{{VERSION}}/dist/go-fns.min.js)
- [Readable bundle](https://cdn.jsdelivr.net/npm/{{NAME}}@{{VERSION}}/dist/go-fns.js)

Both bundles expose [`goFunctions`](docs/API.md#api-summary) when loaded with a script tag.

<!-- prettier-ignore -->
```html
<script src="https://cdn.jsdelivr.net/npm/{{NAME}}@{{VERSION}}/dist/go-fns.min.js"></script>
<script>
  const { pipe, when } = goFunctions;

  const prepareTitle = pipe(
    title => title.trim(),
    when(title => title.length === 0, () => 'Untitled')
  );

  prepareTitle('  Draft  ');   // => "Draft"
  prepareTitle('   ');         // => "Untitled"
</script>
```

Both bundles support CommonJS and AMD loaders and include source maps and licence notices.

In a classic worker, load either bundle with `importScripts()` and use `self.goFunctions`. Exports-only loaders expose `exports.goFunctions`.

## Common tasks

<!-- prettier-ignore -->
| Task | API |
| --- | --- |
| [Choose a conditional helper](#choose-a-conditional-helper) | [`applyIf`](docs/API.md#applyifvalue-condition-transform), [`when`](docs/API.md#whenpredicate-transform), [`ifElse`](docs/API.md#ifelsepredicate-ontrue-onfalse) |
| [Observe a pipeline](#observe-a-pipeline) | [`pipe`](docs/API.md#pipefns), [`tap`](docs/API.md#tapobserver), [`tapAsync`](docs/API.md#tapasyncobserver) |
| [Combine predicates](#combine-predicates) | [`and`](docs/API.md#andfns), [`or`](docs/API.md#orfns), [`not`](docs/API.md#notfn), [`nor`](docs/API.md#norfns), [`xor`](docs/API.md#xorfns) |
| [Handle invalid JSON](#handle-invalid-json) | [`attemptResult`](docs/API.md#attemptresultfn-args) |
| [Resolve a fixed or computed title](#resolve-a-fixed-or-computed-title) | [`result`](docs/API.md#resultvalue-args) |
| [Supply defaults to an existing function](#supply-defaults-to-an-existing-function) | [`withDefaultArgs`](docs/API.md#withdefaultargsfn-defaultargs) |
| [Reuse a cart summary](#reuse-a-cart-summary) | [`memoize`](docs/API.md#memoizefn-options) |
| [Search after typing pauses](#search-after-typing-pauses) | [`debounce`](docs/API.md#debouncefn-milliseconds-options) |
| [Ignore repeated refresh clicks](#ignore-repeated-refresh-clicks) | [`throttle`](docs/API.md#throttlefn-milliseconds-options) |

### Choose a conditional helper

Use [`applyIf`](docs/API.md#applyifvalue-condition-transform) when you have a value to process now. Use [`when`](docs/API.md#whenpredicate-transform) to build a
callback that transforms matching inputs and passes the rest through.
Use [`ifElse`](docs/API.md#ifelsepredicate-ontrue-onfalse) when you want to supply a different callback for each outcome.

<!-- prettier-ignore -->
```javascript
import { applyIf, ifElse, when } from 'go-fns';

const title = '  Draft  ';
const trimTitles = true;
const trimTitle = value => value.trim();
const isBlank = value => value.trim() === '';
const defaultTitle = () => 'Untitled';

applyIf(title, trimTitles, trimTitle);   // => 'Draft'

const fillBlankTitle = when(isBlank, defaultTitle);
[title, ''].map(fillBlankTitle);         // => ['  Draft  ', 'Untitled']

const formatTitle = ifElse(isBlank, defaultTitle, trimTitle);
formatTitle(title);                      // => 'Draft'
formatTitle('   ');                      // => 'Untitled'
```

### Observe a pipeline

Use [`tap`](docs/API.md#tapobserver) to log or record an intermediate value
in a pipeline. The next step receives the original value or reference.

<!-- prettier-ignore -->
```javascript
import { pipe, tap } from 'go-fns';

const observed = [];
const formatName = pipe(
  name => name.trim(),
  tap(name => observed.push(name)),
  name => name.toUpperCase()
);

formatName('  Ada  ');         // => 'ADA'
observed;                      // => ['Ada']
```

Use [`tapAsync`](docs/API.md#tapasyncobserver) in an async pipeline when
the next step needs to wait for the observation to finish. See how to
[record an audit entry before continuing the pipeline](docs/API.md#record-an-audit-entry-before-continuing-the-pipeline).

### Combine predicates

[`and`](docs/API.md#andfns), [`or`](docs/API.md#orfns), [`not`](docs/API.md#notfn), [`nor`](docs/API.md#norfns) and [`xor`](docs/API.md#xorfns) create predicates. The supplied callbacks run when you call the returned predicate.

<!-- prettier-ignore -->
```javascript
import { and, not, or } from 'go-fns';

const isActive = user => user.active;
const isOwner = user => user.role === 'owner';
const isAdmin = user => user.role === 'admin';
const isLocked = user => user.locked;
const canEdit = and(isActive, or(isOwner, isAdmin), not(isLocked));

canEdit({ active: true, role: 'admin', locked: false }); // => true
canEdit({ active: true, role: 'admin', locked: true });  // => false
```

### Handle invalid JSON

Call [`attemptResult`](docs/API.md#attemptresultfn-args) with `JSON.parse` and the settings text to capture syntax errors. Check `ok` before reading the parsed `value` or the captured `error`.

<!-- prettier-ignore -->
```javascript
import { attemptResult } from 'go-fns';

const valid = attemptResult(JSON.parse, '{"theme":"dark"}');
const malformed = attemptResult(JSON.parse, '{"theme":}');

valid;                                  // => { ok: true, value: { theme: 'dark' } }
malformed.ok;                           // => false
malformed.error instanceof SyntaxError; // => true
```

### Resolve a fixed or computed title

Use [`result`](docs/API.md#resultvalue-args) when a title option accepts a fixed string or a function that computes the title from the draft.

<!-- prettier-ignore -->
```javascript
import { result } from 'go-fns';

const draft = { subject: 'Launch plan' };
const draftTitle = ({ subject }) => 'Draft: ' + subject;

result('Untitled', draft);   // => 'Untitled'
result(draftTitle, draft);   // => 'Draft: Launch plan'
```

### Supply defaults to an existing function

Use [`withDefaultArgs(fn, ...defaultArgs)`](docs/API.md#withdefaultargsfn-defaultargs) when you cannot or do not want to edit a function's declaration. Defaults fill omitted or `undefined` arguments at their original positions; defined inputs replace them.

<!-- prettier-ignore -->
```javascript
import { withDefaultArgs } from 'go-fns';

const createEntry = (count, level) => ({ count, level });
const createEntryWithDefaults = withDefaultArgs(createEntry, 1, 'info');

createEntryWithDefaults();                    // => { count: 1, level: 'info' }
createEntryWithDefaults(undefined, 'error');  // => { count: 1, level: 'error' }
createEntryWithDefaults(0, '');               // => { count: 0, level: '' }
```

Defaults are captured once and retained by reference. The wrapper forwards its caller's `this`, extra arguments and callback result unchanged. See the [API reference](docs/API.md#withdefaultargsfn-defaultargs) for argument counts, native default initialisers and the [typing limits](docs/API.md#positional-default-arguments).

### Reuse a cart summary

Use [`memoize`](docs/API.md#memoizefn-options) when the cart and checkout views both need the same summary. Pass the same items array while its contents are unchanged, and create a new array when the cart changes.

<!-- prettier-ignore -->
```javascript
import { memoize } from 'go-fns';

const summariseCart = memoize(items => ({
  totalCents: items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0)
}));

const items = [{ quantity: 2, unitPriceCents: 1200 }];
const summary = summariseCart(items);

summary.totalCents;                       // => 2400
summariseCart(items) === summary;         // => true

const updatedItems = [...items, { quantity: 1, unitPriceCents: 500 }];
summariseCart(updatedItems).totalCents;   // => 2900
```

### Search after typing pauses

Call the same [`debounce`](docs/API.md#debouncefn-milliseconds-options) wrapper on each input change. The search starts after a pause and uses the latest query.

<!-- prettier-ignore -->
```javascript
import { debounce } from 'go-fns';

async function main() {
  const queries = [];
  const searched = new Promise(resolve => {
    const search = debounce(query => {
      queries.push(query);
      resolve();
    }, 250);

    search('c');
    search('ca');
    search('cat');
  });

  queries;   // => []
  await searched;
  queries;   // => ['cat']
}

main();
```

### Ignore repeated refresh clicks

Use [`throttle`](docs/API.md#throttlefn-milliseconds-options) to start refreshing on the first click. Set `trailing: false` to discard extra clicks during the cooldown.

<!-- prettier-ignore -->
```javascript
import { throttle } from 'go-fns';

async function main() {
  let requests = 0;
  const refresh = throttle(() => {
    requests += 1;
    return Promise.resolve('Dashboard updated');
  }, 1000, { trailing: false });

  const firstRefresh = refresh();
  refresh();
  refresh();

  requests;            // => 1
  await firstRefresh;  // => 'Dashboard updated'
  refresh.cancel(); // Clear the example's cooldown timer.
}

main();
```

See [scheduler results and cancellation](#scheduler-results-and-cancellation) for the rules on awaiting and cancelling work.

## API summary

See the **[full API documentation](docs/API.md)** for parameters, return values, errors and examples.

{{API_SUMMARY}}

## Behaviour

### Synchronous results and promises

Synchronous helpers treat promises as ordinary values. Use [`pipeAsync`](docs/API.md#pipeasyncfns),
[`attemptResultAsync`](docs/API.md#attemptresultasyncfn-args), [`tapAsync`](docs/API.md#tapasyncobserver) and [`repeatAsync`](docs/API.md#repeatasyncfn-count-args) when results must be awaited.
For predicates, [`andAsync`](docs/API.md#andasyncfns), [`orAsync`](docs/API.md#orasyncfns), [`xorAsync`](docs/API.md#xorasyncfns), [`norAsync`](docs/API.md#norasyncfns) and [`notAsync`](docs/API.md#notasyncfn) create wrappers that always
return `Promise<boolean>`, awaiting callback results while passing arguments unchanged.
The async variants follow the same short-circuit and empty-input rules.
[`whenAsync`](docs/API.md#whenasyncpredicate-transform) and [`ifElseAsync`](docs/API.md#ifelseasyncpredicate-ontrue-onfalse)
await their predicates before running the selected transform or branch, then
await its result. Their factories validate all required callbacks immediately.

Async predicate wrappers cannot be used with `Array.prototype.filter` or synchronous
go-types matcher callbacks: those APIs treat their promises as truthy. Use
`await whenAsync(predicate, transform)(value)` for a one-off transformation
with an awaited predicate.

### Validate callbacks and preserve receivers

Returned wrappers forward the caller's receiver. [`attempt`](docs/API.md#attemptfn-args), its result variants,
[`repeat`](docs/API.md#repeatfn-count-args) and [`repeatAsync`](docs/API.md#repeatasyncfn-count-args) instead use the callback itself as its receiver.
[`applyIf`](docs/API.md#applyifvalue-condition-transform) forwards its caller's receiver, and [`result`](docs/API.md#resultvalue-args) calls its callback without
forwarding a receiver. Use `method.bind(owner)` for callbacks that need a specific
object as `this`. Required callbacks are validated
before execution.

### Predicate evaluation and empty inputs

The multi-predicate helpers evaluate from left to right. [`and`](docs/API.md#andfns) stops at the first falsy result. [`or`](docs/API.md#orfns) and [`nor`](docs/API.md#norfns) stop at the first truthy result. [`xor`](docs/API.md#xorfns) succeeds when **exactly one** result is truthy and stops at the second truthy result. With no predicates, or only `null` and `undefined` entries, all four return a predicate that returns `false`. [`not`](docs/API.md#notfn) requires one callback.

[`pipe`](docs/API.md#pipefns) and [`pipeAsync`](docs/API.md#pipeasyncfns) skip nullish stages. Calling a pipeline
with no remaining stages returns `undefined` or resolves to it.

### Cached results

[`once`](docs/API.md#oncefn) reuses the first outcome across all calls. [`memoize`](docs/API.md#memoizefn-options)
reuses a result when the receiver and every argument match. It bounds the cache,
keeps returned promises by identity, and retries synchronous throws. Use
[`clear()`](docs/API.md#memoizedfnclear) when cached results could be stale.

### Scheduler results and cancellation

[`debounce`](docs/API.md#debouncefn-milliseconds-options) defaults to trailing-only execution. [`throttle`](docs/API.md#throttlefn-milliseconds-options) defaults to both edges.
Calling a wrapper gives you its most recent callback return value, or `undefined`
before the first successful return. For example, `await debouncedSave(value)`
may await a promise from an earlier save or complete before the scheduled save starts.
Schedulers limit invocation starts and allow asynchronous work to overlap.
Handle promise rejections inside the callback or track completion separately.

Host timers may run late. On a debounced wrapper, [`cancel()`](docs/API.md#debouncedfncancel) discards
pending work, [`flush()`](docs/API.md#debouncedfnflush) runs eligible work immediately, and
[`pending()`](docs/API.md#debouncedfnpending) checks whether an invocation is scheduled.
Throttled wrappers provide the same controls. Work already started continues.
Cancel pending work during cleanup.

See [Behaviour in the full reference](docs/API.md#behaviour) for validation, receiver,
empty-input, timing and argument-adaptation contracts.

## TypeScript

TypeScript declarations are included; no separate `@types` package is required.

The declarations infer callback inputs and results and retain argument and receiver requirements. Dense pipelines infer up to eight stages. Dynamic, overloaded and highly polymorphic callbacks may need typed adapters. Declarations cover the root, public function subpaths and existing public `src/` module paths.

Consumer declarations require TypeScript 5.4 or later. Named function-subpath imports require Node16, NodeNext or Bundler resolution. With legacy `node` resolution, use named root imports, CommonJS imports or default function imports with interop enabled.

Use TypeScript 5.8.3 or later for mixed `import` and `require` projects with `module: "preserve"` and `moduleResolution: "bundler"`. On TypeScript 5.4.5, a preceding `require` import can cause a named function-subpath import to resolve through its CommonJS declaration. Use NodeNext resolution or an ESM-only Bundler project with that compiler.

```typescript
import { pipe, pipeAsync, attemptResult, type Result } from 'go-fns';

const titleLength = pipe(
  (title: string) => title.trim(),
  (title) => title.length
);
const length: number = titleLength(' Hello ');

const asyncLength = pipeAsync(
  async (title: string) => title.trim(),
  (title) => title.length
); // (title: string) => Promise<number>

const result: Result<number> = attemptResult((n: number) => n * 2, 3);
if (result.ok) {
  console.log(result.value); // number
} else {
  // error is unknown: JavaScript can throw values other than Error objects.
  console.error(result.error);
}
```

See [TypeScript in the full reference](docs/API.md#typescript) for the tested compilers and the inference, receiver and timer-handle contracts.

## Performance

Reuse pipeline and partial application wrappers when the same callbacks and arguments are used repeatedly. Synchronous helpers call their callbacks without promise checks. Asynchronous pipelines await stages in sequence, so their latency includes the time taken by each stage.

See the [benchmark commands and output guidance](https://github.com/fishgoldworks/go-fns/blob/master/CONTRIBUTING.md#benchmarks-and-historical-evidence) and the [historical performance record](https://github.com/fishgoldworks/go-fns/blob/master/docs/performance.md) for Node and Chromium workloads and measured baselines. The 2.0.x and 2.2.x labels in that record identify unreleased development snapshots. Results apply to the recorded artifacts and workloads and include cases that ran slower.

## Migration

This change applies when upgrading from 2.0.0 to 2.0.1.

- Replace the `Functions` global with `goFunctions` in [browser](#browser) and Worker scripts. Use `exports.goFunctions` in exports-only UMD loaders.

See the [2.0.1 changelog entry](CHANGELOG.md#201) for release details.

These changes apply when upgrading from 1.0.0 to 2.x.

- Use Node.js 8.0.0 or later for CommonJS. See [Runtime support](#runtime-support) for other formats.
- Bind callbacks that need a fixed `this`. Wrappers from [`pipe`](docs/API.md#pipefns), [`spread`](docs/API.md#spreadfn) and predicate combinators now forward the caller's exact receiver.
- Use non-negative integer counts for [`repeat`](docs/API.md#repeatfn-count-args). Strings and fractions fail before the callback runs.
- Handle invalid required callbacks as `TypeError`. Update error handling that relied on the old message text.
- Replace internal helper imports with application-owned validation and use [public function imports](#function-subpaths).
- Use TypeScript 5.4 or later for the included declarations. Review the [declaration and resolution requirements](#typescript).
- For local installs, build and install `package/` or the verified tarball.

See the [1.0.0 upgrade steps](CHANGELOG.md#upgrading-from-100) for receiver rules, removed import paths and examples.

## Development

Use npm for development. Contributor tools require Node.js 22.16.0 or later on the 22.x line, or Node.js 24.0.0 or later. Contributor checks use TypeScript 5.8.3. See [Runtime support](#runtime-support) for consumer requirements.

```sh
npm ci
npm run build
npm test
```

Edit `scripts/README.template.md` and `scripts/API.template.md`. `npm run build` regenerates `README.md` and `docs/API.md`, then assembles the consumer package under `package/`, including the browser bundles in `package/dist/`. Use `npm run docs` for documentation-only updates.

Run the standard gate with an exact Node.js 8.0.0 consumer executable.

```sh
npm run verify -- --node8 /path/to/node-8.0.0
```

`npm run verify` builds and packs one candidate, then checks lint, formatting, generated documentation and examples, source coverage, declarations, build recovery, tooling, package contents and installed consumers. `npm run verify:all` takes the same runtime flag and adds Chromium, Firefox and WebKit checks against the same archive, including the browser bundles and README example. `GO_FNS_NODE8` can supply the exact executable in place of `--node8`. See [browser setup](https://github.com/fishgoldworks/go-fns/blob/master/CONTRIBUTING.md#browser-tooling) for the required Python and Playwright tooling.

The coverage badge measures executable source-line coverage. The documentation badge measures public API reference coverage. Neither badge guarantees correctness for every input.

See the [development guide](https://github.com/fishgoldworks/go-fns/blob/master/CONTRIBUTING.md) for local installation, build recovery and release verification.

## Further reading

- [Full API documentation](docs/API.md) covers signatures, parameters, return values, errors and examples.
- [Changelog](CHANGELOG.md) records release changes and migration notes.
- [Development guide](https://github.com/fishgoldworks/go-fns/blob/master/CONTRIBUTING.md) covers contributor setup, verification, release and benchmark procedures.
- [Historical performance record](https://github.com/fishgoldworks/go-fns/blob/master/docs/performance.md) documents benchmark workloads and baseline results.

## Licence

Licensed under the [MIT licence](LICENSE.md).
