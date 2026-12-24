---
tags:
  - npm-pick-versions
  - reference
  - npm
  - semver
  - dependencies
  - node

summary: |
  The reference for `@fnet/npm-pick-versions`: a Flownet node that lists an npm package's
  versions by major with @fnet/npm-list-versions, takes the newest version of the `count`
  newest majors (2 by default), and returns them with patchRange (^2.1.1 || ^1.2.4),
  minorRange (^2.1 || ^1.2) and majorRange (^2 || ^1). The Flownet CLI asks with count 1 and
  writes minorRange as the version of each npm dependency it finds in a node's source and does
  not find in dependencies:. Covers why a build can move a dependency to a new major, how to
  pin one, how to build and test it, and its limits.

queries:
  # Questions
  - "How does the Flownet CLI choose the version of a dependency it finds in my code?"
  - "Why did the build pick a new major of a package?"
  - "How do I keep a dependency on an older major in a Flownet node?"
  - "What does npm-pick-versions return?"
  - "Where does the Flownet CLI cache picked npm versions?"

  # Noun/keyword phrases
  - "pickVersions name count"
  - "patchRange minorRange majorRange"
  - "dependency range newest major"

  # Imperative/task forms
  - "Pin a dependency version in fnode.yml"
---

# `@fnet/npm-pick-versions`

## What it is for

When the Flownet CLI finds `import x from 'some-package'` in a node, it must write a version
range for `some-package` into `package.json`. The developer did not write one. This node
gives one: the newest release line of the package, as a range. The CLI asks; it does not
decide versions itself.

## Input

| Field | Default | |
|---|---|---|
| `name` | required | the npm package |
| `count` | `2` | how many majors to take, newest first |

## What it returns

```js
import pickVersions from '@fnet/npm-pick-versions';

await pickVersions({ name: 'react' });
// {
//   versions:   ['19.3.1', '18.3.1'],      the newest version of each of the 2 newest majors
//   patchRange: '^19.3.1 || ^18.3.1',
//   minorRange: '^19.3 || ^18.3',
//   majorRange: '^19 || ^18'
// }
```

With fewer majors than `count`, it gives what there is. Prereleases are left out. A `0.x`
package has one major, `0`: `minorRange` is then like `^0.1`.

The versions come from `@fnet/npm-list-versions` (`groupBy: { major: true }`), so its errors
are this node's errors: an unknown package throws `Failed to fetch from npm registry: Not Found`.

## Who composes it

**The Flownet CLI** (`fnetai/cli`, `src/builder/api/common/pick-npm-versions.js`) wraps it
with a cache and asks with `count: 1`. It writes `minorRange` as the version of:

- each npm import of a node's source that `dependencies:` does not name
  (`src/builder/runtimes/bun/node-builder.js`, `flow-builder.js`,
  `src/builder/api/create-package-json/index.js`); the imports come from
  `@fnet/parse-imports-js`;
- each dependency or dev dependency the build adds without a version.

The cache is `.workspace/<name>/.cache/<hash>.json` (`.workspace/bun/.cache/` by default), one
file per package and count. The first build asks npm, and later builds keep that choice; run
`fnode build --update` or `fnet build --update` to ask again. Up to the CLI 1.72 the cache was in
`.workspace/.cache/`; the first build of 1.73.0 or later carries it over.

### A new major comes with a new build

Because the newest major is taken, a fresh build moves to a new major as soon as it is out
(`redis` `^4.7` → `^6.4`, `@babel/parser` `^7.28` → `^8.1`). When the code needs the older
major, name it in the project file; a named package keeps its range:

```yaml
# fnode.yml
dependencies:
  - package: "@babel/parser"
    version: ^7.28
```

## Build, test and run

```sh
fnode build          # builds .workspace/bun/dist (esm, cjs and the cli)
bun test test        # test/pick-versions.test.js
bun .workspace/bun/dist/cli/esm/index.js --name nunjucks --count 1
```

The test gives `fetch` a made-up registry answer (read through `@fnet/npm-list-versions`) and
checks the versions and the three ranges, `count: 1` as the CLI asks, and a `count` larger than
the majors. One more test reads the real registry.

The runtime is node (no `runtime:` in `fnode.yml`); a move to bun is step 2 of fnetai/cli#196.

## Limits

- **The newest of each major, not of each minor.** `versions` never holds two versions of the
  same major.
- **The public registry only**, as `@fnet/npm-list-versions`.
