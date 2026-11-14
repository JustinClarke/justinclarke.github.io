// Barrel for the content layer: everything a fork edits (identity, routes,
// page copy, career records, project cards, AI persona).
// Node build scripts bypass this barrel and import the leaf files directly
// (site.ts / routes.ts / assistant.ts) keep those files import-clean.
export { SITE, type SiteConfig } from './site';
export { ROUTES, routeMeta, type RouteDef, type RoutePath } from './routes';
export { heroMetadata, closerMetadata } from './home';
export { experiences, education, ENTRIES, type Entry } from './career';
export { projectsData } from './projects';
export { ASSISTANT } from './assistant';
// terminal.ts is deliberately NOT re-exported: its top-level helper calls make
// it non-tree-shakeable, so a barrel re-export would drag ~14KB of terminal copy
// into the entry chunk. Import it by path ('@/content/terminal') instead.
