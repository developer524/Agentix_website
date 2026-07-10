#!/usr/bin/env node
/**
 * Downloads all remote marketing images into /public so the site
 * works offline and images never fail from CDN blocks.
 *
 * Usage: node scripts/generate-images.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public", "images");

const ASSETS = {
  orbit: [
    ["lab.jpg", "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=480&q=80&fm=jpg&fit=crop"],
    ["robotics.jpg", "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=480&q=80&fm=jpg&fit=crop"],
    ["finance.jpg", "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=480&q=80&fm=jpg&fit=crop"],
    ["city.jpg", "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=480&q=80&fm=jpg&fit=crop"],
    ["satellite.jpg", "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=480&q=80&fm=jpg&fit=crop"],
    ["energy.jpg", "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=480&q=80&fm=jpg&fit=crop"],
    ["chips.jpg", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=480&q=80&fm=jpg&fit=crop"],
    ["datacenter.jpg", "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=480&q=80&fm=jpg&fit=crop"],
    ["logistics.jpg", "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=480&q=80&fm=jpg&fit=crop"],
    ["wind.jpg", "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=480&q=80&fm=jpg&fit=crop"],
    ["research.jpg", "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=480&q=80&fm=jpg&fit=crop"],
    ["aerospace.jpg", "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?w=480&q=80&fm=jpg&fit=crop"],
  ],
  layers: [
    ["layer-1.jpg", "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=720&q=80&fm=jpg&fit=crop"],
    ["layer-2.jpg", "https://images.unsplash.com/photo-1504868584819-f8e8b4b6cd7f?w=720&q=80&fm=jpg&fit=crop"],
    ["layer-3.jpg", "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=720&q=80&fm=jpg&fit=crop&sat=-100"],
    ["layer-4.jpg", "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=720&q=80&fm=jpg&fit=crop"],
    ["layer-5.jpg", "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=720&q=80&fm=jpg&fit=crop"],
  ],
  news: [
    ["autonomy.jpg", "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&q=80&fm=jpg&fit=crop"],
    ["research.jpg", "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80&fm=jpg&fit=crop"],
    ["platform.jpg", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&fm=jpg&fit=crop"],
    ["enterprise.jpg", "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80&fm=jpg&fit=crop"],
  ],
};

async function download(folder, name, url) {
  const dir = join(publicDir, folder);
  await mkdir(dir, { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed ${url}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(join(dir, name), buf);
  console.log(`✓ ${folder}/${name}`);
}

async function main() {
  for (const [folder, items] of Object.entries(ASSETS)) {
    for (const [name, url] of items) {
      await download(folder, name, url);
    }
  }
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
