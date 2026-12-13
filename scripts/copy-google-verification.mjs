import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const verificationName = "googled7cb6c8b4b7e6ade.html";
const source = join(root, "public", verificationName);

if (!existsSync(source)) {
  console.warn(`skip: ${verificationName} not found in public/`);
} else {
  const content = readFileSync(source, "utf8");
  writeFileSync(join(root, "out", verificationName), content);
  writeFileSync(join(root, "out", "googled7cb6c8b4b7e6ade"), content);
}

const openGraphSource = join(root, "out", "opengraph-image");
const openGraphTarget = join(root, "out", "opengraph-image.png");

if (existsSync(openGraphSource)) {
  copyFileSync(openGraphSource, openGraphTarget);
} else {
  console.warn("skip: out/opengraph-image not generated");
}
