import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../services/project.service';
import { SeoService } from '../services/seo.service';

/** Et projekts egen side. Fra forsiden åbner projektet stadig i panelet i højre side. */
@Component({
    selector: 'app-project',
    standalone: true,
    imports: [RouterLink],
    template: `
    <main class="min-h-screen bg-mukko-black text-mukko-white px-6 md:px-12 pt-32 pb-24">
        @if (project(); as p) {
        <article class="max-w-5xl mx-auto">
            <p class="font-mono text-xs text-mukko-gray uppercase mb-4 tracking-widest">{{ p.number }} — {{ p.category }}</p>
            <h1 class="text-4xl md:text-6xl font-bold font-sans mb-8 leading-[0.9] tracking-tight">{{ p.title }}</h1>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 border-t border-white/10 pt-8">
                <p class="md:col-span-2 text-lg font-light leading-relaxed text-white/80">{{ p.description }}</p>
                <dl class="text-sm font-mono text-white/60 space-y-4">
                    @if (p.client) {
                    <div><dt class="text-xs text-mukko-gray uppercase">Hvem?</dt><dd>{{ p.client }}</dd></div>
                    }
                    @if (p.year) {
                    <div><dt class="text-xs text-mukko-gray uppercase">Hvornår?</dt><dd>{{ p.year }}</dd></div>
                    }
                    @if (p.location) {
                    <div><dt class="text-xs text-mukko-gray uppercase">Hvor?</dt><dd>{{ p.location }}</dd></div>
                    }
                </dl>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-16">
                @for (image of images(); track $index) {
                <img [src]="image" [alt]="p.title + ' – billede ' + ($index + 1)"
                     [attr.loading]="$index === 0 ? null : 'lazy'"
                     class="w-full aspect-[4/3] object-cover bg-zinc-900 rounded-sm">
                }
            </div>

            <div class="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between gap-6 font-mono text-sm">
                <p>
                    Har du en lignende opgave? Ring på
                    <a href="tel:53552945" class="whitespace-nowrap underline hover:opacity-70">53 55 29 45</a> eller skriv til
                    <a href="mailto:info@skaps.dk" class="underline hover:opacity-70">info@skaps.dk</a>
                </p>
                <a routerLink="/projekter" class="uppercase tracking-widest hover:opacity-70">Se alle projekter</a>
            </div>
        </article>
        } @else {
        <div class="max-w-5xl mx-auto">
            <h1 class="text-4xl font-bold font-sans mb-8">Projektet findes ikke</h1>
            <a routerLink="/projekter" class="font-mono text-sm underline">Se alle projekter</a>
        </div>
        }
    </main>
  `
})
export class ProjectComponent {
    /** Kommer fra adressen */
    slug = input.required<string>();

    private projectService = inject(ProjectService);
    private seo = inject(SeoService);

    project = computed(() => this.projectService.getBySlug(this.slug()));

    images = computed(() => {
        const p = this.project();
        return p ? [p.image, ...(p.extraImages ?? [])] : [];
    });

    constructor() {
        effect(() => {
            const p = this.project();
            if (!p) return;
            this.seo.setPage({
                title: `${p.title} | Skøtt & Skydsgaard`,
                description: p.description,
                path: this.projectService.urlFor(p),
                image: p.image
            });
        });
    }
}
