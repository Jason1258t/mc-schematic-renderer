# Инструкция публикации @jason1258t/mc-schematic-renderer

Этот документ описывает этапы выпуска пакета (задача #873). Подготовка (задача #872) должна быть завершена перед публикацией.

## Предварительные условия

1. Реализация собрана и прошла проверки: `npm run build` без ошибок, `tsc --noEmit` без ошибок.
2. `npm pack --dry-run` показывает корректный состав архива (только `dist`, `README.md`, `LICENSE`, `NOTICE`).
3. Чистая установка из tarball-кандидата работает в тестовом проекте (проверено `npm install <tarball>`).
4. Флаг `private: true` в `package.json` ещё установлен (защита от случайной публикации).
5. Учётная запись npm имеет право публиковать под scope `@jason1258t`.
6. GitHub репозиторий `https://github.com/Jason1258t/mc-schematic-renderer` существует, main ветка доступна.

## Этап 1: Подготовка релиза

1. Убедиться, что все изменения закоммичены в ветке `feat/ocw-872-bfdb153a-1`.
2. Обновить версию в `package.json` (например, `0.1.0` → `1.0.0` для первого выпуска).
3. Снять флаг `private: true` в `package.json`.
4. Проверить `publishConfig.access: "public"` — должно остаться `"public"`.
5. Запустить `npm run build` для сборки最終й версии.
6. Запустить `npm pack --dry-run` и проверить состав архива.
7. Собрать tarball: `npm pack` → создаёт `jason1258t-mc-schematic-renderer-<version>.tgz`.

## Этап 2: Проверка tarball-кандидата

1. В отдельном тестовом каталоге выполнить `npm init -y`.
2. Установить tarball: `npm install <путь_к_tarball>`.
3. Установить peer-зависимости: `npm install three react react-dom`.
4. Проверить импорт: `import { buildMesh, loadSchematic, urlSource } from '@jason1258t/mc-schematic-renderer'`.
5. Убедиться, что типовые экспорты доступны (`dist/index.d.ts`, `dist/schematic.d.ts` и т.д.).

## Этап 3: Публикация в npm

1. Авторизоваться в npm: `npm login` (учётная запись с правом публикации под `@jason1258t`).
2. Опубликовать: `npm publish --access public`.
3. Убедиться, что пакет доступен: `npm view @jason1258t/mc-schematic-renderer`.

## Этап 4: GitHub Release

1. Создать тег: `git tag v<version>`.
2. Запушить тег: `git push origin v<version>`.
3. Создать GitHub Release на основе тега с описанием изменений.
4. Прикрепить tarball-кандидат в качестве артефакта releases (опционально).

## Этап 5: Проверка после публикации

1. Установить опубликованный пакет: `npm install @jason1258t/mc-schematic-renderer@<version>`.
2. Проверить, что версия совпадает с опубликованной.
3. Уведомить задачу #873 о завершении публикации.

## Ограничения

- Не публиковать пакет с `private: true` — публикация будет отклонена npm.
- Не публиковать placeholder-версии без реализации.
- Не включать игровые ассеты (текстуры, модели блоков) в tarball.
- Не изменять установленные службы или конфиги хоста в процессе публикации.
- GitHub-релиз и npm-публикация выполняются отдельным этапом (#873), не в рамках #872.

## Откат

В случае проблем после публикации:

1. Снять версию с npm: `npm unpublish @jason1258t/mc-schematic-renderer@<version>` (в течение 72 часов).
2. Удалить GitHub Release и тег.
3. Вернуть `private: true` в `package.json` и закоммитить.

## Текущая проверочная ветка

До подтверждения трёх схем #930 и браузерной приёмки #874 не публиковать. Ветка оставляет
`private: true`. `npm ci && npm run check && npm pack --dry-run` проверяет только локальный
headless-кандидат; `./ui` не заменяет 2D редактор сайта. Используйте `npm pack` именно проверенного
коммита после снятия hold, а не npm publish из незакреплённого каталога или старый архив.

See [PARITY.md](PARITY.md) for proof, remaining fixture inputs, and release/cutover gates.
The owner publishes the validated tarball, not a mutable checkout. Do not use the historical commands above without the documented gate check.
