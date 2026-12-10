# Selected Work — static portfolio

A framework-free portfolio using HTML, CSS and vanilla JavaScript. Projects are stored as individual Markdown files.

## Run locally

Because the browser loads project files with `fetch()`, don't open `index.html` directly using `file://`. Start a local static server from this folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

You can also publish the folder directly with GitHub Pages or another static host.

## Add a project

1. Create a new `.md` file inside `projects/`.
2. Add its filename to `projects/index.json`.
3. Fill in the front matter using this format:

```yaml
---
type: instagram
title: My post
category: Photography
date: 2026
description: A short card description.
url: https://www.instagram.com/p/YOUR_POST_ID/
image: https://example.com/your-preview-image.jpg
image_alt: A useful description of the image
link_label: View original ↗
tags: [Photography, Personal]
---
Longer project notes go here. They appear in the Details dialog.
```

### Supported fields

- `type`: displayed as the small card label. Examples: `instagram`, `github`, `website`, `video`, `article`.
- `title`: project title.
- `category`: used by the filter buttons.
- `date`: optional date or year.
- `description`: short card description.
- `url`: destination when the image or main link is clicked.
- `image`: image URL or path relative to the site, e.g. `assets/my-photo.jpg`.
- `image_alt`: accessible image description.
- `link_label`: custom call-to-action label.
- `tags`: comma-separated list inside square brackets.
- `repo`: optional GitHub `owner/repository`, used to fetch stars and language from GitHub's public API.

Everything after the closing front-matter `---` is shown in the Details dialog.

## Instagram notes

Use a preview image that you own, have permission to use, or are otherwise entitled to display. Set `url` to the original public Instagram post. The card image links to that post; it does not scrape or copy Instagram's media. Instagram's official embeds can be used separately when you specifically need the Instagram interface, but custom image cards give you more control and are less dependent on Instagram's embed script.

## GitHub notes

Public repository metadata is fetched from GitHub's unauthenticated API. GitHub may rate-limit requests, so the portfolio still works if stats cannot be loaded.

## Customisation

- Edit colours, spacing and typography in `style.css` under `:root`.
- Edit the page title, intro and footer in `index.html`.
- Edit the card rendering and filtering in `script.js`.
- Replace the sample Markdown files and sample image URLs with your own.
