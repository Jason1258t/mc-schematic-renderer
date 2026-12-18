# Инвентарь лицензий и происхождения кода

## Код пакета (@jason1258t/mc-schematic-renderer)

**Лицензия:** MIT (см. LICENSE)
**Владелец:** Jason1258t
**Источник:** Перенесён из репозитория tfc-plans (каталог `src/entities/schematic`) как часть задачи #872.
Все файлы переработаны для автономной работы без зависимостей от инфраструктуры TFC (нет @tfc/core, нет Firebase, нет @/shared/*, нет глобального defaultSource).

## Сторонние зависимости

Пакет не включает сторонний код в свой дистрибутив. Все зависимости — `peerDependencies`, устанавливаются потребителем отдельно.

| Пакет            | Лицензия   | Назначение                         | Тип зависимости     |
| ---------------- | ---------- | ---------------------------------- | ------------------- |
| three            | MIT        | 3D-рендеринг геометрии схем        | peer (обязательная) |
| react            | MIT        | React UI компонент SchematicView3D | peer (опциональная) |
| react-dom        | MIT        | Рендеринг React в DOM              | peer (опциональная) |
| lucide-react     | ISC        | Иконки для UI                      | peer (опциональная) |
| typescript       | Apache-2.0 | Инструменты сборки и типов         | devDependency       |
| vite             | MIT        | Инструмент сборки                  | devDependency       |
| @types/three     | MIT        | Типы TypeScript для three          | devDependency       |
| @types/react     | MIT        | Типы TypeScript для React          | devDependency       |
| @types/react-dom | MIT        | Типы TypeScript для React DOM      | devDependency       |

## Ресурсы

В пакет **не включаются**:

- Ресурсы Minecraft (текстуры, модели блоков, звуки)
- Ресурсы модов (Create, Copycats+, TFC и др.)
- Файлы схем (.nbt, .schem, .litematic)
- Любые игровые ассеты

Потребитель пакета самостоятельно提供т `AssetSource` с моделями и текстурами через `urlSource` или собственную реализацию.

## Происхождения по файлам

| Файл                           | Происхождение                                                                                         | Лицензия            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------- |
| src/nbt.ts                     | Перенесён из `node_modules/@tfc/core/src/nbt.ts` (tfc-plans)                                          | MIT (код tfc-plans) |
| src/schematicFile.ts           | Перенесён из `node_modules/@tfc/core/src/schematicFile.ts`                                            | MIT (код tfc-plans) |
| src/copycatPairs.ts            | Перенесён из `node_modules/@tfc/core/src/copycatPairs.ts`                                             | MIT (код tfc-plans) |
| src/schematicBlockFixes.ts     | Перенесён из `node_modules/@tfc/core/src/schematicBlockFixes.ts`                                      | MIT (код tfc-plans) |
| src/blockModelsFile.ts         | Определение типа, локальная адаптация `node_modules/@tfc/core/src/blockModelsFile.ts`                 | MIT (код tfc-plans) |
| src/assetSource.ts             | Перенесён из `src/entities/schematic/assetSource.ts` (tfc-plans), убран глобальный defaultSource      | MIT (код tfc-plans) |
| src/blockModels.ts             | Перенесён из `src/entities/schematic/blockModels.ts` (tfc-plans)                                      | MIT (код tfc-plans) |
| src/schematicShape.ts          | Перенесён из `src/entities/schematic/schematicShape.ts` (tfc-plans)                                   | MIT (код tfc-plans) |
| src/copycats.ts                | Перенесён из `src/entities/schematic/copycats.ts` (tfc-plans)                                         | MIT (код tfc-plans) |
| src/createParts.ts             | Перенесён из `src/entities/schematic/createParts.ts` (tfc-plans)                                      | MIT (код tfc-plans) |
| src/schematicMesh.ts           | Перенесён из `src/entities/schematic/schematicMesh.ts` (tfc-plans)                                    | MIT (код tfc-plans) |
| src/schematicRender.ts         | Перенесён из `src/entities/schematic/schematicRender.ts` (tfc-plans)                                  | MIT (код tfc-plans) |
| src/render/index.ts            | Перенесён из `src/entities/schematic/render/index.ts` (tfc-plans)                                     | MIT (код tfc-plans) |
| src/schematic.ts               | Перенесён из `src/entities/schematic/schematic.ts` (tfc-plans), упрощён (без Gemini)                  | MIT (код tfc-plans) |
| src/schematicEdit.ts           | Перенесён из `src/entities/schematic/schematicEdit.ts` (tfc-plans)                                    | MIT (код tfc-plans) |
| src/index.ts                   | Написан для этого пакета                                                                              | MIT                 |
| src/ui/SchematicView3D.tsx     | Адаптировано из `src/entities/schematic/ui/SchematicView3D/SchematicView3D.tsx` (tfc-plans), упрощено | MIT (код tfc-plans) |
| src/ui/LazySchematicView3D.tsx | Адаптировано из `src/entities/schematic/ui/LazySchematicView3D.tsx` (tfc-plans)                       | MIT (код tfc-plans) |
| src/ui/index.ts                | Написан для этого пакета                                                                              | MIT                 |
| package.json                   | Написан для этого пакета                                                                              | MIT                 |
| tsconfig.json                  | Написан для этого пакета                                                                              | MIT                 |
| tsconfig.lib.json              | Написан для этого пакета                                                                              | MIT                 |
| vite.config.ts                 | Написан для этого пакета                                                                              | MIT                 |
| README.md                      | Написан для этого пакета                                                                              | MIT                 |
| LICENSE                        | MIT шаблон                                                                                            | MIT                 |
| NOTICE                         | Написан для этого пакета                                                                              | MIT                 |

## Проверка совместимости лицензий

Все сторонние зависимости с лицензиями MIT и ISC совместимы с MIT нашим кодом. Apache-2.0 (TypeScript) используется только как devDependency и не распространяется с пакетом.

## Отсутствие скрытых зависимостей

В пакете нет:

- Глобального модульного состояния (defaultSource убран)
- Зависимости от Firebase/Firestore
- Зависимости от каталога TFC или структуры @tfc/core
- Зависимости от @/shared/* или других внутренних модулей tfc-plans

### Уточнение headless-кандидата

Четыре общих реализации (NBT, формат схем, Copycats пары и исправления) не копируются в этой ветке:
используется опубликованный MIT `@jason1258t/mc-structure-tools@0.1.0`. Тип wire-формата опирается на
MIT `@jason1258t/mc-block-models@0.1.0`, с узкими уточнениями полей OBJ и multipart в его фактическом writer.
Тестовые NBT создаются программно, модели/текстуры игры и внешние схемы в tarball не входят.
