/**
 * The way back to the games' menu, which serves each game in a folder of the game's name; `null` where the game stands
 * alone. On GitHub's pages a repository has such a folder too, with no menu above it.
 */
export function menuHref({ hostname, pathname }: Pick<Location, 'hostname' | 'pathname'>): string | null {
  const inMenu = /^\/komirka\/(index\.html)?$/.test(pathname) && !hostname.endsWith('.github.io')
  return inMenu ? '../' : null
}
