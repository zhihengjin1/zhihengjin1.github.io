import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

async function validateData() {
  const source = await readFile(path.join(root, 'data.json'), 'utf8');
  JSON.parse(source);
  console.log('Validated data.json');
}

async function listFiles(relativeDir, extensions, recursive = false) {
  const base = path.join(root, relativeDir);
  const entries = await readdir(base, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.toLowerCase() === 'readme.md' || entry.name === 'index.json') continue;
    if (entry.isDirectory() && recursive) {
      const nested = await listFiles(path.posix.join(relativeDir, entry.name), extensions, true);
      files.push(...nested.map(name => path.posix.join(entry.name, name)));
    } else if (entry.isFile() && extensions.some(ext => entry.name.toLowerCase().endsWith(ext))) {
      files.push(entry.name);
    }
  }
  return files.sort((a, b) => a.localeCompare(b));
}

async function writeIndex(relativeDir, names) {
  const target = path.join(root, relativeDir, 'index.json');
  await writeFile(target, `${JSON.stringify(names, null, 2)}\n`, 'utf8');
  console.log(`Updated ${path.posix.join(relativeDir, 'index.json')} (${names.length} files)`);
}

await validateData();
await writeIndex('news', await listFiles('news', ['.md']));
await writeIndex('papers', await listFiles('papers', ['.pdf', '.ppt', '.pptx'], true));
