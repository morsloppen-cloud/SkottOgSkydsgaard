import { RenderMode, ServerRoute } from '@angular/ssr';
import { PROJECT_SLUGS } from './services/project.service';

// GitHub Pages kan kun vise færdige filer, så alle sider laves, når sitet bygges.
export const serverRoutes: ServerRoute[] = [
    {
        path: 'projekter/:slug',
        renderMode: RenderMode.Prerender,
        getPrerenderParams: async () => PROJECT_SLUGS.map(slug => ({ slug }))
    },
    { path: '**', renderMode: RenderMode.Prerender }
];
