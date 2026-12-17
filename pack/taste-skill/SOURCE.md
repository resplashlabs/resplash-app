# taste-skill, from Taste Skill

This folder is a copy of someone else's work, bundled with Resplash Design under its own licence. The MIT licence of the Resplash plugin doesn't cover it.

- Upstream: [Leonxlnx/taste-skill/skills/taste-skill](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill), commit 952435f63acece7d2fcb4b4d3c1786c1c43603e0 (2026-11-27, 2.5.1 (v2.5.1 plus 7 commits))
- By: Leonxlnx
- Licence: MIT, Copyright (c) 2026 Leonxlnx. The full text is in LICENSE.
- Status: Redistribution verified for the code and text: MIT at the pinned commit. The 29 Commons photographs it ships as files were each checked against their Commons file page and are bundled with their credits; Unsplash photographs and brand logos are left out.

Resplash changed no upstream file. It added LICENSE, PHOTO-CREDITS.md, package.json and this file, and left out:

package.json: Its scripts and helpers are ES modules with .js names; this keeps Node reading them as modules inside a CommonJS project.

- 1 file: An Unsplash photograph (fx-photo/meta.json).
- 1 file: The demo page for the icon gallery below, which shows its brand logos.
- 929 files: Icon gallery for the demo, mostly third-party brand logos. icons.mjs fetches any icon a page needs from its pinned source at use time.
- 22 files: Unsplash and Wikimedia Commons photographs (layout/img/credits.json). The Unsplash License doesn't clearly allow redistribution inside a bundled library.
- 8 files: Moments demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- 4 files: Unsplash photographs (photo-kit/photos.json).
- 7 files: Scenes demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- 29 files: Brand logos: the artwork and marks belong to their owners, and the CC0 dedication of the drawing set can't grant that. icons.mjs fetches them at use time.

## Obligations

- Keep the copyright notice and the MIT licence text with every copy (LICENSE in the skill folder).
- Credit every bundled photograph with its author, licence and Commons page, and say it was resized and converted to WebP (PHOTO-CREDITS.md). The CC BY-SA files stay under CC BY-SA.
- Pages built with library photographs keep the credit line photos.mjs writes.
