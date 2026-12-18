/** Contract of the published mc-block-models v1 payload, plus fields emitted by its current writer. */
import type {
  BlockElementGeo,
  BlockModelsFile as PublishedFile,
} from "@jason1258t/mc-block-models";

export type Dir = "up" | "down" | "north" | "south" | "east" | "west";
export type Vec3 = BlockElementGeo["f"];
export type Face = Omit<BlockElementGeo["faces"][string], "c"> & { c?: Dir };
export type Element = Omit<BlockElementGeo, "faces" | "r"> & {
  faces: Partial<Record<Dir, Face>>;
  r?: Omit<NonNullable<BlockElementGeo["r"]>, "a"> & { a: "x" | "y" | "z" };
  o?: number[];
  s?: number;
};
export type Part = [number, number, number, number?];
export type When =
  Record<string, string | boolean | number> | { OR: When[] } | { AND: When[] };
export type BlockModelsFile = Omit<PublishedFile, "geo" | "b"> & {
  geo: Element[][];
  b: Record<string, { v?: [string, Part[]][]; mp?: [When | null, Part[]][] }>;
};
