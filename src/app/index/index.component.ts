import { Component, OnInit, PLATFORM_ID, inject, HostListener, QueryList, ViewChildren, ElementRef, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ProjectService } from '../services/project.service';
import { StateService } from '../services/state.service';
import { SeoService } from '../services/seo.service';
import { Project } from '../models/project.model';
import { gsap } from 'gsap';

@Component({
    selector: 'app-index',
    standalone: true,
    imports: [CommonModule],
    styleUrls: ['./index.component.css'],
    template: `
    <div class="min-h-screen bg-mukko-white w-full pt-32 px-6 md:px-12 pb-32 text-black">
        <div class="w-full mx-auto">
            <h1 class="sr-only">Projekter af Skøtt & Skydsgaard</h1>
            
            <!-- Table Header -->
            <!-- Fixed Header -->
            <div class="fixed top-24 left-0 w-full bg-[#f5f5f5] z-20 border-b border-black px-6 md:px-12 pb-4 pt-4 mt-[-40px]">
                <div class="w-full mx-auto grid grid-cols-12 gap-4 text-[10px] md:text-xs font-mono uppercase tracking-widest">
                    <div class="col-span-1">ID.</div>
                    <div class="col-span-3 md:col-span-2">Hvem?</div>
                    <div class="col-span-4 md:col-span-4">Projekt</div>
                    <div class="hidden md:block md:col-span-2">Hvor?</div>
                    <div class="hidden md:block md:col-span-1">Hvornår?</div>
                    <div class="col-span-4 md:col-span-2 text-right md:text-left">Type</div>
                </div>
            </div>

            <!-- Table Rows -->
            <div>
                <a *ngFor="let project of displayProjects; let i = index" 
                     [href]="projectUrl(project)"
                     (click)="openProject(project, $event)"
                     #rowItem
                     class="project-row grid grid-cols-12 gap-4 py-3 border-b border-black/10 hover:bg-black hover:text-white transition-colors cursor-pointer items-baseline group opacity-0 translate-y-4">
                    
                    <div class="col-span-1 font-mono text-xs text-neutral-400 group-hover:text-neutral-500">{{ project.number }}</div>
                    <div class="col-span-3 md:col-span-2 font-bold uppercase text-xs md:text-sm truncate">{{ project.client }}</div>
                    <div class="col-span-4 md:col-span-4 font-bold uppercase text-xs md:text-sm truncate">{{ project.title }}</div>
                    <div class="hidden md:block md:col-span-2 text-xs uppercase text-neutral-500 group-hover:text-neutral-400 truncate">{{ project.location }}</div>
                    <div class="hidden md:block md:col-span-1 text-xs font-mono text-neutral-500 group-hover:text-neutral-400">{{ project.year }}</div>
                    <div class="col-span-4 md:col-span-2 text-xs uppercase text-neutral-500 group-hover:text-neutral-400 text-right md:text-left truncate">{{ project.category }}</div>

                </a>
            </div>
            
            <!-- Loading Indicator -->
            <div class="py-24 flex justify-center text-black/20 font-mono text-xs uppercase tracking-widest">
                Scroll for at se flere
            </div>
        </div>
    </div>
  `
})
export class IndexComponent implements OnInit, AfterViewInit {
    allProjects: Project[] = [];
    displayProjects: Project[] = [];
    @ViewChildren('rowItem') rowItems!: QueryList<ElementRef>;

    private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    constructor(private projectService: ProjectService, private state: StateService, private cdr: ChangeDetectorRef, private seo: SeoService) { }

    ngOnInit() {
        // projects.json is in front page order; the index is listed by number
        this.allProjects = [...this.projectService.getProjects()].sort((a, b) => a.number.localeCompare(b.number));
        // The prerendered page lists each project once; the repeats for the endless scroll come in the browser
        this.displayProjects = [...this.allProjects];

        this.seo.setPage({
            title: 'Projekter | Skøtt & Skydsgaard, tømrer og snedker i Mørke',
            description: 'Se vores projekter: renovering, trapper, tage, skure, CNC-fræsede skilte og byggeri til blandt andre SMUKfest. Tømrer og snedker i Mørke, Syddjurs.',
            path: '/projekter/',
            image: this.allProjects[0]?.image
        });
    }

    projectUrl(project: Project): string {
        return this.projectService.urlFor(project);
    }

    ngAfterViewInit() {
        if (!this.isBrowser) return;

        this.rowItems.changes.subscribe(list => {
            // console.log('Index rows changed. Count:', list.length);
            // Animate only the new rows that are hidden
            const newRows = document.querySelectorAll('.project-row');
            const hiddenRows: Element[] = [];
            newRows.forEach(el => {
                const style = window.getComputedStyle(el);
                if (style.opacity === '0') hiddenRows.push(el);
            });

            if (hiddenRows.length > 0) {
                gsap.to(hiddenRows, {
                    opacity: 1,
                    y: 0,
                    duration: 0.5,
                    stagger: 0.05,
                    ease: 'power2.out'
                });
            }
        });

        // Start with a few sets to fill screen
        setTimeout(() => {
            this.appendBatch();
            this.appendBatch();
        });
    }

    loadMore() {
        this.appendBatch();
    }

    appendBatch() {
        // Repeat the list for infinite scroll
        this.displayProjects.push(...this.allProjects);
        // Force change detection to trigger ViewChildren changes event immediately
        this.cdr.detectChanges();
    }

    openProject(project: Project, event: MouseEvent) {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return; // Let the browser open a new tab
        event.preventDefault();
        this.state.openProject(project);
    }

    @HostListener('window:scroll', [])
    onScroll(): void {
        if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 200) {
            this.loadMore();
        }
    }
}
