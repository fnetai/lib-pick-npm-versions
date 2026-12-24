import { test, expect, afterEach } from 'bun:test';
import pickVersions from '../.workspace/bun/dist/default/esm/index.js';

// The registry document of a made-up package (read by @fnet/npm-list-versions, through fetch).
const VERSIONS = ['1.0.0', '2.1.0', '1.2.3', '2.0.0', '2.1.1', '3.0.0-beta.1', '1.2.4', '0.9.0'];

const realFetch = globalThis.fetch;
const registry = () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ versions: Object.fromEntries(VERSIONS.map((v) => [v, {}])) }));
};
afterEach(() => { globalThis.fetch = realFetch; });

test('picks the newest version of the two newest majors, and their ranges', async () => {
  registry();
  expect(await pickVersions({ name: 'pkg' })).toEqual({
    versions: ['2.1.1', '1.2.4'],
    patchRange: '^2.1.1 || ^1.2.4',
    minorRange: '^2.1 || ^1.2',
    majorRange: '^2 || ^1',
  });
});

// count: 1 is how the Flownet CLI asks: minorRange becomes the range of a dependency.
test('count: 1 gives the range the Flownet CLI writes into package.json', async () => {
  registry();
  const { versions, minorRange } = await pickVersions({ name: 'pkg', count: 1 });
  expect(versions).toEqual(['2.1.1']);
  expect(minorRange).toBe('^2.1');
});

test('gives what there is when count is more than the majors', async () => {
  registry();
  expect((await pickVersions({ name: 'pkg', count: 9 })).versions).toEqual(['2.1.1', '1.2.4', '0.9.0']);
});

test('reads the real npm registry', async () => {
  const { versions, minorRange } = await pickVersions({ name: '@fnet/npm-pick-versions', count: 1 });
  expect(versions[0]).toMatch(/^0\.\d+\.\d+$/);
  expect(minorRange).toMatch(/^\^0\.\d+$/);
}, 30000);
