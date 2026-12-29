import { Injectable } from '@angular/core';
import { Project } from '../models/project.model';
import projectData from '../../../public/data/projects.json';

/**
 * Projekterne læses, når siden bygges, så teksterne står direkte i siderne til Google og AI.
 * En ændring i CMS'et lander på main og starter selv en ny udgivelse.
 */
const PROJECTS: Project[] = (projectData.projects as unknown as Project[]).map(project => ({
    ...project,
    // CMS'et gemmer et tomt talfelt som ""
    imagePosition: typeof project.imagePosition === 'number' ? project.imagePosition : undefined
}));

/** "Halvsvingstrappe, Risskov" -> "halvsvingstrappe-risskov" */
function slugify(title: string): string {
    return title
        .toLowerCase()
        .replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

const BY_SLUG = new Map<string, Project>();
for (const project of PROJECTS) {
    const base = slugify(project.title) || 'projekt';
    let slug = base;
    // To projekter med samme overskrift må ikke dele adresse
    for (let n = 2; BY_SLUG.has(slug); n++) slug = `${base}-${n}`;
    BY_SLUG.set(slug, project);
}
const SLUGS = new Map([...BY_SLUG].map(([slug, project]) => [project, slug]));

export const PROJECT_SLUGS = [...BY_SLUG.keys()];

@Injectable({
    providedIn: 'root'
})
export class ProjectService {
    getProjects(): Project[] {
        return PROJECTS;
    }

    getBySlug(slug: string): Project | undefined {
        return BY_SLUG.get(slug);
    }

    /** Projektets egen side, fx /projekter/halvsvingstrappe-risskov/ */
    urlFor(project: Project): string {
        return `/projekter/${SLUGS.get(project)}/`;
    }
}
