# Contributing

Bug reports, translations and small pull requests are welcome, in English or Vietnamese.

1. Open an issue first for anything larger than a small fix.
2. Keep logic in `core.js` (no DOM) and add a test for it.
3. Run `npm test`.
4. Add interface text to every language in `locales.js`.
5. Raise the version in `sw.js` when a cached file changes.

## Add a language

Copy the `en` block in `locales.js`, use the two-letter language code as its key and translate the values. `npm test` reports missing keys. No other file needs to change.

Never attach a real backup file to an issue: it contains children's names and photos.
