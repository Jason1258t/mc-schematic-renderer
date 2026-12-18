import React from "react";
import { createRoot } from "react-dom/client";
import { loadSchematic } from "./dist/index.js";
import { SchematicView3D } from "./dist/ui.js";
import { T, writeNbtRaw } from "@jason1258t/mc-structure-tools/nbt";
const i = (value) => ({ type: T.Int, value });
const c = (value) => ({ type: T.Compound, value: new Map(Object.entries(value)) });
const l = (elemType, value) => ({ type: T.List, elemType, value });
const raw = writeNbtRaw({
  name: "",
  value: c({
    size: l(T.Int, [2, 2, 1].map(i)),
    palette: l(T.Compound, [c({ Name: { type: T.String, value: "minecraft:stone" } })]),
    blocks: l(T.Compound, [[0,0,0],[1,0,0],[1,1,0]].map((p) => c({ pos: l(T.Int,p.map(i)), state: i(0) }))),
  }).value,
});
const scheme = await loadSchematic(new File([raw], "synthetic.nbt"));
const source = { models: async () => null, texture: async () => null };
const root = createRoot(document.querySelector("#root"));
const read = (maxY) => root.render(React.createElement(SchematicView3D,{ schematic: scheme, source, maxY, onFail: (error) => {document.body.dataset.error=error;} }));
window.setLayer = read;
window.clearView = () => root.unmount();
read();
