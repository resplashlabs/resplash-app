---
name: 3d
description: Use when someone asks to create or refine a 3D element, interactive product model, WebGL scene, or three-dimensional hero illustration for a UI.
license: MIT
---

# Design a 3D element

Start with the job the object does: show a product detail, explain a spatial relationship, or establish a focal point. Pick a representative still before animating. Use ThreeUI as a reference for how a scene sits alongside controls; use MengTo’s 3D work to study silhouette, material contrast and lighting. Borrow a visual principle rather than copying an asset.

Frame one readable silhouette at the smallest intended size. Choose a camera angle that reveals the important faces, use a broad key light to describe their shape, and match the surrounding UI palette. Keep labels and actions in HTML rather than baking them into the scene. If rotation adds no information, ship the still.

## Performance checklist

- [ ] On a cold load, total the transferred bytes for the 3D feature, including its runtime, models, textures, poster and decoders. Stay at or below 2 MB (2,000,000 bytes); resize textures, simplify geometry or use the still if over budget.
- [ ] Reserve the layout space and show the poster first. Load interactive assets only when needed; keep the poster usable when WebGL is unavailable.
- [ ] Check on a representative phone. Cap pixel density, reuse materials and render on demand; pause animation when the element is offscreen.
- [ ] Respect reduced motion: disable automatic movement. Provide keyboard controls for meaningful interactions and a text equivalent for information conveyed by the model.
