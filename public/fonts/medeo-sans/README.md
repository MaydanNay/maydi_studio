# Medeo Sans (self-hosted)

- **Font:** Medeo Sans, variable (weights 100–900, optical size axis), upright and italic.
- **Source:** npm package `medeo-font`, version **1.1.0** (latest stable release, published 2026-11-10);
  repository https://github.com/DNFDEVS/medeo-font. Package integrity (npm):
  `sha512-yV5AolfTvbW/bUk60da4H4KGU11FAstmreRv7tvJaikl5UyRl2tNyoc3lGR6OCseC7Qb9E2vqJgUCLxyhWUWog==`.
- **License:** SIL Open Font License 1.1, see [OFL.txt](./OFL.txt) (copied unchanged from the package).
- **Only Medeo Sans.** Medeo Mono, Medeo Serif and Medeo Pixel are not included.

## What was changed

The two files are the package's `MedeoSansVariable.woff2` and `MedeoSansVariable-Italic.woff2`,
**subset** to the characters the app uses, to cut the size from 311 KB to 210 KB. Nothing else was touched:
all weights, the optical-size axis and all OpenType features (including `tnum` tabular figures) stay.

Kept: Basic Latin, Latin-1, Cyrillic (U+0400–04FF, which holds the Kazakh letters ә ғ қ ң ө ұ ү һ і),
general punctuation, the tenge sign ₸ (U+20B8), №, ™, €, arrows, minus and comparison signs.

Reproduce (needs `pip install fonttools brotli`, the unmodified files come from `npm pack medeo-font@1.1.0`):

```
pyftsubset MedeoSansVariable.woff2 --flavor=woff2 --no-hinting --layout-features='*' \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+0400-04FF,U+2000-206F,U+20AC,U+20B8,U+2116,U+2122,U+2190-2193,U+2212,U+2215,U+2248,U+2260,U+2264-2265,U+25CA" \
  --output-file=MedeoSansVariable.woff2
```

## How it is switched on

Behind the build flag `VITE_MEDEO_FONT_ENABLED=true` (on by default in `docker/frontend.Dockerfile`
and docker-compose). When it is off the font CSS is not even imported, so no font file is requested.
See `src/styles/medeoFont.css`. No CDN is used: Google Fonts links are stripped by
`server/medeoFontHtmlPlugin.ts` when the flag is on.
