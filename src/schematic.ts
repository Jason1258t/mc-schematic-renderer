/**
 * Операции со схемой Minecraft (.nbt): загрузка, замена блоков, экспорт с заменами и формой.
 * Локальный модуль пакета (вместо src/entities/schematic/schematic.ts из tfc-plans).
 * Нет импортов из @tfc/core, @/shared/*, firebase, @/entities/file — всё необходимое определено локально.
 */

import { readNbt, writeNbt, type ParsedNbt } from '@jason1258t/mc-structure-tools/nbt';
import {
  applyEdits,
  countBlocks,
  DEFAULT_SHAPE,
  paletteLists,
  REMOVE,
  shapeBox,
  sizeOf,
  type Shape,
  type Vec,
} from '@jason1258t/mc-structure-tools/schematicFile';
import { canHoldMaterial, inheritedTarget, parsePair } from '@jason1258t/mc-structure-tools/copycatPairs';

export { EMPTY_BLOCKS } from '@jason1258t/mc-structure-tools/schematicFile';
export {
  countBlocks,
  DEFAULT_SHAPE,
  REMOVE,
  type Shape,
  type Vec,
} from '@jason1258t/mc-structure-tools/schematicFile';

// ---------------------------------------------------------------- минимальные типы предметов/блоков

/** Запись предмета в индексе сборки */
export interface ItemEntry {
  /** Полный id: minecraft:stone, tfc:rock/stone/… */
  i: string;
  /** Отображаемое имя (en) */
  e: string;
  /** Отображаемое имя (ru) */
  r?: string;
  /** Путь текстуры/иконки */
  t?: string;
  /** Путь иконки предмета */
  g?: string;
}

/** Индекс предметов и блоков сборки */
export interface ItemIndex {
  /** id → запись */
  byId: Map<string, ItemEntry>;
  /** Все записи */
  list: ItemEntry[];
}

/** Запись блока по id (опционально — может не быть в сборке) */
export function blockEntry(items: ItemIndex | null | undefined, id: string): ItemEntry | undefined {
  return items?.byId.get(id);
}

/** Является ли id блоком (не предметом) в сборке */
export function isBlock(items: ItemIndex | null | undefined, id: string): boolean {
  if (!items) return true;
  return items.byId.has(id);
}

/** Имя предмета/блока для отображения */
export function itemName(it: ItemEntry | undefined, fallback: string): string {
  return it?.e ?? fallback;
}

// ---------------------------------------------------------------- схема

/**
 * Схема Create / структура ванили (.nbt): palette — список блоков { Name, Properties },
 * blocks — позиции со ссылкой state на индекс в палитре. Замена блока = смена Name в палитре.
 * Свойства (facing, axis…) сохраняются как есть; игра молча отбрасывает неподходящие.
 */
export interface Schematic {
  key: string;
  /** Исходный файл — для сохранения в библиотеку */
  file: File;
  /** Открыта из библиотеки: id записи */
  libraryId?: string;
  fileName: string;
  fileSize: number;
  parsed: ParsedNbt;
  /** id блока → сколько раз встречается */
  counts: Map<string, number>;
  size: [number, number, number] | null;
  /** Обрезка и отступы при скачивании */
  shape: Shape;
  /** Файл в хранилище у схемы из библиотеки — заменяется, если блоки правили по клеткам */
  libraryFileId?: string;
  /** Номер правки по клеткам (редактор слоёв меняет parsed на месте); 0 — как в исходнике */
  rev: number;
  /** rev, с которым исходник лежит в библиотеке: отличается — при сохранении файл загружается заново */
  savedRev?: number;
}

export async function loadSchematic(file: File): Promise<Schematic> {
  const parsed = await readNbt(new Uint8Array(await file.arrayBuffer()));
  const root = parsed.root.value;
  const palettes = paletteLists(root);
  if (!palettes.length) throw new Error('В файле нет палитры блоков — это не схема');

  return {
    key: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    fileName: file.name,
    fileSize: file.size,
    parsed,
    counts: countBlocks(parsed),
    size: sizeOf(root),
    shape: { ...DEFAULT_SHAPE },
    rev: 0,
  };
}

/**
 * Схема только для просмотра (виджет гайда, мультиблок): тот же объект, что у редактора, но без исходного
 * файла — его рисует тот же 3D-вид.
 */
export function viewSchematic(parsed: ParsedNbt, name: string): Schematic {
  return {
    key: `view:${name}`,
    file: new File([], name),
    fileName: name,
    fileSize: 0,
    parsed,
    counts: countBlocks(parsed),
    size: sizeOf(parsed.root.value),
    shape: { ...DEFAULT_SHAPE },
    rev: 0,
  };
}

/** Исходник с правками слоёв (без замен и формы) — его хранит библиотека */
export async function editedSource(s: Schematic): Promise<File> {
  if (!s.rev) return s.file;
  const bytes = await writeNbt(s.parsed.root, s.parsed.gzipped);
  return new File([bytes as unknown as BlobPart], s.fileName, { type: 'application/octet-stream' });
}

/** Размер файла после обрезки — для показа в списке; null, если форма не меняется */
export function shapedSize(s: Schematic, replace: Map<string, string>): Vec | null {
  return shapeBox(s.parsed, s.shape, replace)?.size ?? null;
}

/** Новый файл с заменами и формой (исходник в памяти не меняется) */
export const exportSchematic = (s: Schematic, replace: Map<string, string>) =>
  applyEdits(s.parsed, replace, s.shape);

export function changesIn(s: Schematic, replace: Map<string, string>) {
  let types = 0;
  let blocks = 0;
  let removed = 0;
  for (const [id, n] of s.counts) {
    const to = replace.get(id) ?? inheritedTarget(id, replace);
    if (!to) continue;
    if (to === REMOVE) removed += n;
    types++;
    blocks += n;
  }
  return { types, blocks, removed };
}

/** На это можно заменить: блок сборки или пара «копикат + материал», где оба — блоки сборки */
export function isReplaceTarget(items: ItemIndex | null | undefined, to: string) {
  const pair = parsePair(to);
  if (!pair) return isBlock(items, to);
  return canHoldMaterial(pair.block) && isBlock(items, pair.block) && isBlock(items, pair.material);
}

/** Замены, которые нельзя записать в схему: цели нет в сборке или это предмет, а не блок */
export function invalidTargets(replace: Map<string, string>, items: ItemIndex) {
  return [...replace]
    .filter(([, to]) => to !== REMOVE && !isReplaceTarget(items, to))
    .map(([from, to]) => ({ from, to }));
}

/** Название строки замен для людей: блок или «Заполняемая плита + Кирпичи» */
export function replaceName(items: ItemIndex | null | undefined, id: string) {
  const name = (x: string) => itemName(blockEntry(items, x), x.split(':').pop() ?? x);
  const pair = parsePair(id);
  return pair ? `${name(pair.block)} + ${name(pair.material)}` : name(id);
}

// ---------------------------------------------------------------- «умная» замена (правила по подстрокам)

export interface Rule {
  from: string;
  to: string;
}

export interface RuleResult {
  /** source → target, которые нашлись в библиотеке */
  applied: Map<string, string>;
  /** source → получившийся id, которого нет в сборке */
  failed: { source: string; target: string }[];
}

/**
 * Применяет правила по очереди к id блока (все вхождения подстроки).
 * Замена принимается, только если получившийся id есть в библиотеке предметов.
 */
export function applyRules(ids: string[], rules: Rule[], items: ItemIndex): RuleResult {
  const active = rules.filter((r) => r.from.trim());
  const applied = new Map<string, string>();
  const failed: RuleResult['failed'] = [];
  for (const id of ids) {
    let target = id;
    for (const r of active) target = target.split(r.from.trim()).join(r.to.trim());
    if (target === id) continue;
    if (isReplaceTarget(items, target)) applied.set(id, target);
    else failed.push({ source: id, target });
  }
  return { applied, failed };
}

// ---------------------------------------------------------------- замена агентом (упрощённо, без Gemini)

export interface AgentFailure {
  source: string;
  target?: string;
  reason: string;
}

export interface AgentResult {
  applied: Map<string, string>;
  /** source → объяснение агента */
  reasons: Map<string, string>;
  /** source → запасные варианты агента (2-й и 3-й), для переключения в один клик */
  alternatives: Map<string, string[]>;
  /** Оставлены как есть: агент решил не менять или у блока нет вариантов кроме него самого */
  kept: AgentFailure[];
  /** Настоящие неудачи: ошибка агента, номера не из списка, нет ответа */
  failed: AgentFailure[];
  /** Сколько запросов к Gemini понадобилось */
  requests: number;
}

/** Упрощённая замена агентом без Gemini: применяет только applyRules, остальные блоки оставляются как есть */
export async function agentReplace(
  ids: string[],
  rules: Rule[],
  _instruction: string,
  items: ItemIndex,
  onProgress?: (done: number, total: number) => void,
): Promise<AgentResult> {
  const { applied, failed } = applyRules(ids, rules, items);
  const result: AgentResult = {
    applied,
    reasons: new Map(),
    alternatives: new Map(),
    kept: [],
    failed: failed.map((f) => ({ source: f.source, target: f.target, reason: 'не найдено в сборке' })),
    requests: 0,
  };
  onProgress?.(ids.length, ids.length);
  return result;
}
