import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DATA_PATH = path.resolve('data', 'contents.json');

export async function readContents() {
  const raw = await readFile(DATA_PATH, 'utf-8');
  const items = JSON.parse(raw);

  return items.map((item) => {
    const total = item.evaluations?.length || 0;
    const sum = (item.evaluations || []).reduce((acc, ev) => acc + Number(ev.score), 0);
    const rating = total > 0 ? Number((sum / total).toFixed(1)) : 0;

    return { ...item, rating };
  });
}

export async function writeContents(contents) {
  const dadoTratado = contents.map(({ rating, ...rest }) => rest);
  await writeFile(DATA_PATH, JSON.stringify(dadoTratado, null, 2), 'utf-8');
}