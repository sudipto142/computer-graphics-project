# AquaWorld 3D Pro — Natural Swimming AI Edition

A browser-based 3D underwater explorer built with HTML, CSS, JavaScript and Three.js.

## Features
- **Natural swimming AI:** fish choose new destinations, glide smoothly, turn gradually, vary their swimming speed and gently keep distance from nearby fish.
- **Mouse fish control:** click and drag a fish to guide it. Release it and its autonomous swimming AI takes over again.
- **Marine life:** reef shark, sea turtle, jellyfish and a school of colorful reef fish.
- **Echo Pulse pearl hunt:** press `◎ Echo pulse` to reveal five hidden pearls, then click each pearl to collect it.
- **Ocean environment:** coral garden, sea plants, bubbles, floating particles, sunbeams, day/night lighting and camera orbit/zoom.
- **Existing controls:** pause/play, fish feeding and camera reset.

## Run locally
1. Extract the ZIP.
2. Open the `AquaWorld3D` folder in VS Code.
3. Run it with VS Code Live Server, or run `python -m http.server 8000` from this folder.
4. Visit `http://localhost:8000`.
5. Keep an internet connection available because Three.js modules are loaded from jsDelivr CDN.

Use a local server rather than opening `index.html` with `file://`.

## Publish on GitHub Pages
1. Create a GitHub repository (for example, `aquaworld3d`).
2. Upload the **contents of this `AquaWorld3D` folder** to the repository root: `index.html`, `script.js`, `style.css`, and `README.md`.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/(root)`, then Save.
6. Wait for the Pages deployment to finish. Open the published URL shown in Settings → Pages.

If you prefer to keep the project inside a subfolder, configure Pages to publish that folder using a GitHub Actions workflow. The simplest setup is to place the four project files at the repository root.

## Controls
- **Click + drag a fish:** guide it through the water.
- **Release the fish:** natural swimming AI resumes and chooses a new route.
- **Drag empty water:** orbit the camera.
- **Scroll / pinch:** zoom.
- **Daylight / Night:** change underwater lighting.
- **Pause / Play:** pause or resume the simulation.
- **Feed fish:** release floating food particles.
- **Echo pulse:** reveal five hidden pearls; click each pearl to collect it.
- **Reset view:** return the camera to its starting position.

## Technical notes
- Three.js `0.160.0` and OrbitControls are imported from jsDelivr using the browser import map in `index.html`; no build step is required.
- The swimming AI is procedural and runs locally in the browser. It uses smooth steering, destination roaming, soft world boundaries and light separation behavior.
- The marine creature meshes are stylized procedural models.
- Ambient audio remains a visual placeholder; it does not play sound.
