import assert from "node:assert/strict";
import { T, writeNbtRaw } from "@jason1258t/mc-structure-tools/nbt";
import * as actual from "./dist/index.js";
globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
const s = (value) => ({ type: T.String, value });
const i = (value) => ({ type: T.Int, value });
const c = (value) => ({
  type: T.Compound,
  value: new Map(Object.entries(value)),
});
const l = (elemType, value) => ({ type: T.List, elemType, value });
const file = new File(
  [
    writeNbtRaw({
      name: "",
      value: c({
        size: l(T.Int, [2, 2, 1].map(i)),
        palette: l(T.Compound, [c({ Name: s("minecraft:stone") })]),
        blocks: l(
          T.Compound,
          [
            [0, 0, 0],
            [1, 0, 0],
            [1, 1, 0],
          ].map((p) => c({ pos: l(T.Int, p.map(i)), state: i(0) })),
        ),
      }).value,
    }),
  ],
  "synthetic.nbt",
);
const source = { models: async () => null, texture: async () => null };
const items = { byId: new Map(), list: [] };
for (const [maxY, blocks, faces] of [
  [undefined, 3, 14],
  [0, 2, 10],
  [1, 3, 14],
]) {
  const mesh = await actual.buildMesh(
    await actual.loadSchematic(file),
    new Map(),
    items,
    { maxY },
    source,
  );
  assert.deepEqual(
    { size: mesh.size, blocks: mesh.blocks, faces: mesh.faces },
    { size: [2, 2, 1], blocks, faces },
  );
}
console.log(
  "Synthetic no-assets parity fixture passed: 3 blocks / 14 faces; clipped to 2 blocks / 10 faces.",
);
const colored = (directions, tint) => ({
  models: async () => ({
    v: 1,
    tex: ["stone"],
    geo: [
      [
        {
          f: [0, 0, 0],
          t: [16, 16, 16],
          faces: Object.fromEntries(directions.map((d) => [d, { s: 0, i: 2 }])),
        },
      ],
    ],
    m: [[0, [0]]],
    b: { stone: { v: [["", [[0, 0, 0]]]] } },
    pm: { "block/stone": 0 },
  }),
  texture: async () => null,
  tint: (_id, _props, index) => {
    assert.equal(index, 2);
    return tint;
  },
});
const a = colored(["up"], 0xffff0000);
const b = colored(["up", "down"], 0xff00ff00);
let addon = 0;
const modelA = await actual.buildMesh(
  await actual.loadSchematic(file),
  new Map(),
  items,
  {
    plugins: {
      createParts: () => {
        addon++;
        return [];
      },
    },
  },
  a,
);
const modelB = await actual.buildMesh(
  await actual.loadSchematic(file),
  new Map(),
  items,
  {},
  b,
);
const modelAReopened = await actual.buildMesh(
  await actual.loadSchematic(file),
  new Map(),
  items,
  {},
  a,
);
assert.ok(addon > 0);
assert.deepEqual([modelA.faces, modelB.faces, modelAReopened.faces], [3, 6, 3]);
assert.deepEqual([...modelA.light.subarray(0, 3)], [1, 0, 0]);
assert.deepEqual([...modelB.light.subarray(0, 3)], [0, 1, 0]);
console.log(
  "Writer v1 tuple/pm fixture, isolated source caches, tint index and optional Create hook passed.",
);
