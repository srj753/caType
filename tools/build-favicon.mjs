// Writes favicon.svg from the cat sprite's head so the tab icon matches the game.
import fs from "fs";
import { CAT_BODY, CAT_COMMON, BREEDS } from "../src/sprites/cat.js";
const pal = { ...CAT_COMMON, ...BREEDS.orange_tabby };
const rows = CAT_BODY.slice(1, 21).map((r) => r.slice(0, 30));
const rects = [];
rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) rects.push(`<rect x="${x}" y="${y + 5}" width="1" height="1" fill="${pal[ch]}"/>`); }));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" shape-rendering="crispEdges">${rects.join("")}</svg>\n`;
fs.writeFileSync(new URL("../favicon.svg", import.meta.url), svg);
console.log("favicon.svg written,", rects.length, "pixels");
