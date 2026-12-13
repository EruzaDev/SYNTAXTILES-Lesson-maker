# SYNTAXTILES Lesson Maker

Companion web studio and **Lessons Corner** for the [SYNTAXTILES](https://github.com/EruzaDev/SYNTAXTILES) Android tile-puzzle adventure app.

Built with the authentic **Emerald Meadows 2.5D** visual language (walnut wood frames, warm parchment boards, glossy ceramic tiles, and hand-traced vertical adventure maps).

## Features

- **6 Vertical Adventure Maps** with hand-traced road paths (matching the SYNTAXTILES APK):
  1. **Emerald Meadows** (Classic APK Map — Village Cottages to Summit Castle)
  2. **Enchanted Forest** (Mushroom Hamlet to Crystal Treehouse)
  3. **Tropical Ruins** (Pirate Cove to Golden Sun Temple)
  4. **Frostpeak Kingdom** (Snowy Village to Aurora Ice Castle)
  5. **Golden Oasis** (Desert Bazaar to Sunlit Palace)
  6. **Sugarshire** (Gingerbread Village to Candy Castle)
- **Dynamic Level Count (1–30 levels)**: Adjusting the number of levels smoothly repositions all level nodes, dotted cobblestone trail, and directional chevrons along the selected map's road from Start to Summit.
- **Public & Private Curated Lessons**:
  - **Public Lessons** appear directly in **Lessons Corner** for students to browse, play, and download.
  - **Private Lessons** are protected by a **Lesson Code + Password** that teachers share with their class.
- **In-App Video & PowerPoint Viewer (Zero Storage Overhead)**:
  - Paste a **Google Drive share link**, Google Slides URL, YouTube video, or PowerPoint link — automatically converted into an in-app embedded viewer so media streams without consuming server disk space.
- **Google Form-Style Level & Custom Tile Designer**:
  - Question types: **Multiple Choice**, **Identification**, **Drag & Drop Tiles**, **True or False**, and **Tile Arrangement**.
  - Customize every tile's **3D Ceramic Texture** (Blue, Gold, Purple, Pink, Teal, Emerald), **Tile Text**, and **Top Badge Icon** (Crown, Star, Book, Shield, Lightning, Puzzle, Trophy, Medals, or SVG icons) with live preview.
- **Teacher Dashboard & APK Export**:
  - Manage public/private lessons, clone, toggle visibility, copy class codes, import/export `.syntaxlesson.json` packages (with computed `map_anchor_points` for the Android APK), and link directly to the [SYNTAXTILES GitHub Repo](https://github.com/EruzaDev/SYNTAXTILES) and APK download.

## Run Locally

```bash
pip install -r requirements.txt
python3 server.py
```

Then open **http://localhost:8000** in your browser.

> **Static-only mode**: You can also serve the folder with any static server (`python3 -m http.server 8000`). When the FastAPI `/api` backend is absent, the frontend automatically falls back to `localStorage` with seeded curated lessons.

## Deploy on Render

This repository includes a [`render.yaml`](render.yaml) Blueprint:

1. Push this repo to `https://github.com/EruzaDev/SYNTAXTILES-Lesson-maker`.
2. In **Render**, click **New + → Blueprint** (or **Web Service**) and connect the repository.
3. Render automatically runs:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn server:app --host 0.0.0.0 --port $PORT`
4. Optional environment variables:
   - `APK_DOWNLOAD_URL`: Direct URL to your latest `SYNTAXTILES.apk` release asset.
   - `SYNTAXTILES_DATA_DIR`: Mount a Render Persistent Disk (e.g. `/var/data`) to persist `lessons.db` across redeploys.
