# Rae Search

A one-page search box that opens Google's **Web** results view, which lists links without AI Overviews.

**Live at [search.rae-dev.com](https://search.rae-dev.com)**

## How it works

Submitting the form sends your browser to Google with one extra parameter:

```
https://www.google.com/search?udm=14&q=your+search
```

`udm=14` selects the Web filter. The results are Google's own: this site does not fetch, filter or re-rank them.

Good to know:

- Ads and Google's usual ranking and personalization still apply.
- `udm=14` is not a documented, supported API. Google could change or remove it.
- This project is not affiliated with Google.

## Features

- Search suggestions as you type
- Light and dark themes, following your system setting
- The search box is focused on page load
- Plain HTML, CSS and JavaScript, with no framework, packages or build step

## Privacy

| What | Where it goes |
|---|---|
| A submitted search | From your browser straight to Google |
| Text typed in the search box, before you submit | To this site's `/api/suggest` function, which forwards it to Google to get suggestions |
| Page visits | Google Analytics, loaded by the page |

The site is hosted on Vercel, which handles every request to it, including suggestion requests.

## Suggestions API

[`api/suggest.mjs`](api/suggest.mjs) is a Vercel function. It exists because the browser cannot call Google's suggestion endpoint from another site.

```
GET /api/suggest?search=weather
```

```json
{ "results": ["weather", "weather tomorrow", "weather radar"] }
```

| Status | Meaning |
|---|---|
| `200` | Suggestions returned, cached on Vercel's CDN for one hour |
| `400` | `search` is missing, blank or longer than 100 characters |
| `502` | Google failed, returned something unreadable, or took more than 3 seconds |

Errors return an empty `results` list and are not cached. Google's suggestion endpoint is unofficial: if it changes, suggestions stop and search keeps working.

## Run it locally

With suggestions, using the [Vercel CLI](https://vercel.com/docs/cli):

```
npx vercel dev
```

Without suggestions, any static file server works:

```
python3 -m http.server 8000
```

## Project layout

| Path | Contents |
|---|---|
| `index.html` | The page |
| `js/app.js` | Form handling, suggestions and the About toggle |
| `css/style.css` | Styles, including dark mode |
| `api/suggest.mjs` | The suggestions function |
| `img/`, `font/` | Icons and the Montserrat font |

## Contributing and releases

Vercel deploys every merge to `main`.

This repo is part of the `rae004` fleet, whose shared settings and workflows live in [rae004/.github](https://github.com/rae004/.github):

- Changes go through a pull request, merged by squash or rebase.
- PR titles must be [Conventional Commits](https://www.conventionalcommits.org/). `feat`, `fix`, `perf` and breaking changes cut a [release](https://github.com/rae004/rae-search/releases); other types do not.
- Versions live in git tags only.
- CodeQL scans pull requests, `main`, and weekly. Dependabot keeps the GitHub Actions pins current.
- Repo-specific settings are in [`.github/repo-settings.json`](.github/repo-settings.json).

## License

MIT-style terms in [LICENSE.txt](LICENSE.txt).
