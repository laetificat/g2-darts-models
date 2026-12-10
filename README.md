# Vosk models for G2 Darts

The speech models for the local speech recognition in G2 Darts, served from GitHub Pages so the app can download one when a speech language is chosen, instead of shipping them in the package.

The models come from [alphacephei.com](https://alphacephei.com/vosk/models). That site serves `.zip` files without CORS headers; this repo repacks them as `.tar.gz` (the format vosk-browser expects) and serves them with CORS.

```
https://laetificat.github.io/g2-darts-models/<model>.tar.gz
```

## Adding or updating a model

1. Add the model name to `MODELS` in `scripts/build.mjs`. Only use models whose license allows redistribution and add them to `NOTICE`.
2. Push to `main`; the workflow `Publish models` builds and deploys the site.
3. Add the same name to `MODELS` in the app (`src/speech/vosk.ts`).

Keep old models listed until no app version uses them. The file name is part of the app's cache key, so a new version gets a new file name and existing users download it once.

Build locally:

```bash
node scripts/build.mjs   # writes site/
```

## License

The models are by Alpha Cephei Inc under the Apache License 2.0 (`LICENSE`, `NOTICE`).
