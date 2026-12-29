/** Writes `docs/FACTS.md` from `src/data/goods.ts`: every claim the game makes, with its source. */
import { writeFileSync } from 'node:fs'
import { GOODS, PLACES, SOURCES } from '../src/data/goods.ts'
import type { SourceId } from '../src/data/goods.ts'

/** The day all sources were last opened and compared with the facts. */
const READ = '2026-12-26'

const cite = (ids: readonly SourceId[]) => ids.map((id) => `[${id}](${SOURCES[id].url})`).join(', ')

export function page(): string {
  const parts = PLACES.map((place) => {
    const goods = GOODS.filter((good) => good.place === place.id).map(
      (good) => `| ${good.name.uk} / ${good.name.en} | ${good.fact.en} | ${cite(good.sources)} |`,
    )
    return [
      `## ${place.name.uk} / ${place.name.en}`,
      '',
      `${place.why.en} (${cite(place.sources)})`,
      '',
      '| Good | Fact | Source |',
      '| --- | --- | --- |',
      ...goods,
    ].join('\n')
  })
  const sources = Object.entries(SOURCES).map(([id, source]) => `- \`${id}\`: ${source.title}, <${source.url}>, read ${READ}`)
  return [
    '# Facts and their sources',
    '',
    'Written by `node scripts/facts.ts` from `src/data/goods.ts`; do not edit by hand. How food keeps does not depend on',
    'the country, so guides of universities abroad hold in Ukraine too. Foods on which these guides disagree are not in',
    'the game: cucumber, pepper, aubergine, citrus, mushrooms, bread.',
    '',
    parts.join('\n\n'),
    '',
    '## Sources',
    '',
    'Every page was opened and its text compared with the facts on the date behind it.',
    '',
    ...sources,
    '',
  ].join('\n')
}

if (import.meta.main) writeFileSync(new URL('../docs/FACTS.md', import.meta.url), page())
