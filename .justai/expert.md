---
tags:
  - npm-pick-versions
  - flownet
  - index
  - node
  - npm
  - semver
  - dependencies

summary: |
  The index for `fnetai/lib-pick-npm-versions` (`@fnet/npm-pick-versions`): a Flownet node
  that picks the newest version of the newest majors of an npm package and gives them as
  ranges (patch, minor, major). The Flownet CLI writes the version range of every npm
  dependency it finds in a node's source with it.

queries:
  # Questions
  - "What is @fnet/npm-pick-versions?"
  - "How does the Flownet CLI choose the version range of a dependency?"

  # Noun/keyword phrases
  - "npm-pick-versions"
  - "minorRange patchRange majorRange"

  # Imperative/task forms
  - "Get a version range for the newest major of an npm package"
---

# `@fnet/npm-pick-versions`

A Flownet node that picks versions of an npm package to depend on. It takes the newest version
of each of the newest majors, and writes them as ranges. The Flownet CLI writes the dependency
ranges of a build with it.

| Document | What it answers |
|---|---|
| [reference/npm-pick-versions.md](expert/reference/npm-pick-versions.md) | The input, the versions and ranges it returns, how the Flownet CLI uses them, how to build and test it, and its limits. |

Sources synced with it: `src/` (the node) and `fnet/` (the input schema and the how-to).
