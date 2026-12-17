/** Публичный API пакета @jason1258t/mc-schematic-renderer. */

/** Движок 3D и слоёв: геометрия схемы, превью, камера. */
export { buildMesh } from './render/index';
export type { Atlas, MeshData } from './render/index';
export { disposeMesh, isoCamera, meshObject, newRenderer, renderPreview } from './render/index';

/** Источник ассетов: модели, текстуры, сведения о блоке, окраска. */
export type { AssetSource, BlockInfo, TextureImage, UrlSourceOptions } from './assetSource';
export { urlSource, cachedSource } from './assetSource';

/** Схема (.nbt): загрузка, замена блоков, экспорт. */
export type { Schematic, ItemIndex, ItemEntry, Rule, RuleResult, AgentResult, AgentFailure } from './schematic';
export {
  loadSchematic,
  viewSchematic,
  exportSchematic,
  editedSource,
  shapedSize,
  changesIn,
  invalidTargets,
  isReplaceTarget,
  replaceName,
  applyRules,
  agentReplace,
  blockEntry,
  isBlock,
  itemName,
  countBlocks,
  DEFAULT_SHAPE,
  EMPTY_BLOCKS,
  REMOVE,
  type Shape,
  type Vec,
} from './schematic';

/** Правка по клеткам (редактор слоёв): отмена/повтор, группы, frameObject. */
export {
  buildGrid,
  type Grid,
  cellInfo,
  cellKey,
  namesByState,
  stateOf,
  blockNbtOf,
  posOfIndex,
  connectedGroup,
  frameObject,
  propsByState,
  editCells,
  undoEdit,
  redoEdit,
  revertEdits,
  canUndo,
  canRedo,
} from './schematicEdit';

/** Формат схемы: applyEdits, savedEdits, schematicFromLibrary, sizeOf. */
export { applyEdits, savedEdits, schematicFromLibrary, sizeOf } from './schematicFile';

/** React UI (требует peer-зависимости react, react-dom, lucide-react). */
export { SchematicView3D, LazySchematicView3D } from './ui/index';
export type { SchematicView3DProps } from './ui/index';

