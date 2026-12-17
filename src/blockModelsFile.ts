/**
 * Формат файла моделей блоков v1 (публичные данные блок-моделей модов):
 * blockstate → модели с элементами, как их печёт игра. Для 3D и вида сверху.
 * Типы определены локально в пакете — не копируются из @tfc/core.
 */

export type Dir = 'up' | 'down' | 'north' | 'south' | 'east' | 'west';
export type Vec3 = [number, number, number];

/** Грань элемента: слот текстуры, uv (опц.), поворот (кратный 90), cullface, tintindex */
export interface Face {
  /** Слот текстуры модели */
  s: number;
  uv?: [number, number, number, number];
  r?: number;
  c?: Dir;
  i?: number;
}

/** Элемент модели: треугольник OBJ (o) или блок с from/to, rotation и гранями */
export interface Element {
  /** Треугольник OBJ: x, y, z (пиксели), u, v (0–16) × 3 — вместо from/to/faces */
  o?: number[];
  s?: number;
  f: Vec3;
  t: Vec3;
  r?: { o: Vec3; a: 'x' | 'y' | 'z'; g: number; rs?: 1 };
  sh?: 0;
  faces: Partial<Record<Dir, Face>>;
}

/** [модель, x, y, uvlock?] — часть blockstate / multipart */
export type Part = [number, number, number, 1?];

/** when = свойства → значение|значение, с ! и |, или OR/AND */
export type When =
  | Record<string, string | boolean | number>
  | { OR: When[] }
  | { AND: When[] };

/** Модель: индекс геометрии + текстуры по слотам */
export interface Model {
  /** Геометрия (элементы) */
  g: number;
  /** Текстурные слоты — индексы в tex файла */
  t: number[];
}

/** Вариант blockstate: key → [[model, x, y, uvlock?], …] */
export type Variant = [string, Part[]][];

/** Multipart: [when | null, [[model, x, y, uvlock?], …]][] */
export type Multipart = [When | null, Part[]][];

/** Блокстейты по путям: v — варианты, mp — multipart */
export interface BlockStates {
  v?: Variant;
  mp?: Multipart;
}

/** Модели-части по пути 'block/…' */
export interface Parts {
  /** Путь модели → индекс модели в m */
  [path: string]: number;
}

/** Файл моделей блоков v1 */
export interface BlockModelsFile {
  format: 1;
  /** Namespace мода */
  namespace: string;
  /** Текстуры граней (пути без расширения) */
  tex: string[];
  /** Геометрия: geo[gi] — элементы модели */
  geo: Element[][];
  /** Модель = геометрия + текстурные слоты: m[mi] = [g, t] */
  m: Model[];
  /** Блокстейты по путям: b[path] = { v?, mp? } */
  b: Record<string, BlockStates>;
  /** Модели-части: путь модели → индекс модели в m (опционально) */
  parts?: Parts;
}
