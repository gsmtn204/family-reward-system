# Contributing

Bug reports, translations and small pull requests are welcome, in English, Vietnamese or Korean. Please be kind: this project follows a [Code of Conduct](CODE_OF_CONDUCT.md).

1. Open an issue first for anything larger than a small fix.
2. Keep logic in `core.js` (no DOM) and add a test for it.
3. Run `npm test`.
4. Add interface text to every language in `locales.js`.
5. Raise the version in `sw.js` when a cached file changes.

## Add a language — a good first contribution

No build step and no coding needed. To add your language:

1. Open `locales.js` and copy the whole `en` block.
2. Use your language's two-letter [ISO 639-1 code](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes) as the new key (for example `ja`, `zh`, `es`, `fr`).
3. Translate the text on the right of each `:`. Keep the keys, and keep the placeholders such as `{n}` and `{r}` exactly as they are.
4. Run `npm test` — it lists any key you missed. No other file needs to change.
5. Open a pull request.

Languages we would love to see next: Japanese, Chinese, Spanish, French, Thai, Indonesian — but any language is welcome.

## Reporting a bug

Open an issue with what you did, what you expected and what happened. If you can, say which browser and language you used.

**Never attach a real backup file to an issue or pull request: it contains children's names.** Describe the problem in words, or make a small example with made-up names instead.
