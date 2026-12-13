#!/usr/bin/env node
/**
 * Builds a slim client-side search index from the generated API snapshot.
 *
 * The full snapshot carries every episode URL for every character, which is far
 * too heavy to ship to the browser. This index keeps only the fields the result
 * cards render, so list pages stay small and search fetches the index lazily.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const snapshotPath = path.join(root, "src", "generated", "rick-and-morty-data.json");
const outDir = path.join(root, "public", "data");
const outPath = path.join(outDir, "search-index.json");

const snapshot = JSON.parse(await readFile(snapshotPath, "utf8"));

const index = {
  generatedAt: snapshot.generatedAt,
  characters: snapshot.characters.results.map((character) => ({
    id: character.id,
    name: character.name,
    status: character.status,
    species: character.species,
    type: character.type,
    gender: character.gender,
    image: character.image,
    origin: { name: character.origin.name, url: character.origin.url },
    location: { name: character.location.name, url: character.location.url },
  })),
  episodes: snapshot.episodes.results.map((episode) => ({
    id: episode.id,
    name: episode.name,
    air_date: episode.air_date,
    episode: episode.episode,
    characterCount: episode.characters.length,
  })),
  locations: snapshot.locations.results.map((location) => ({
    id: location.id,
    name: location.name,
    type: location.type,
    dimension: location.dimension,
    residentCount: location.residents.length,
  })),
};

await mkdir(outDir, { recursive: true });
await writeFile(outPath, `${JSON.stringify(index)}\n`, "utf8");

const bytes = Buffer.byteLength(JSON.stringify(index));
console.log(
  `search index: ${index.characters.length} characters, ${index.episodes.length} episodes, ` +
    `${index.locations.length} locations → ${(bytes / 1024).toFixed(1)} KB`
);
