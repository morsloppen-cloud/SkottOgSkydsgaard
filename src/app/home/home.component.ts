import { Component, ElementRef, OnInit, ViewChildren, ViewChild, QueryList, AfterViewInit, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ProjectService } from '../services/project.service';
import { StateService } from '../services/state.service';
import { SeoService } from '../services/seo.service';
import { Project } from '../models/project.model';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Virksomhedens oplysninger i det format, søgemaskiner læser (schema.org) */
const BUSINESS = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': 'https://skaps.dk/#virksomhed',
    name: 'Skøtt & Skydsgaard ApS',
    description: 'Tømrer og snedker i Mørke. Klassisk tømrerarbejde, special design og skræddersyede løsninger fra eget værksted til private og virksomheder.',
    url: 'https://skaps.dk/',
    logo: 'https://skaps.dk/Skott_skydsgaard_rund.svg',
    telephone: '+4553552945',
    email: 'info@skaps.dk',
    vatID: 'DK44650088',
    address: {
        '@type': 'PostalAddress',
        streetAddress: 'Vesterskovgårdsvej 10',
        postalCode: '8544',
        addressLocality: 'Mørke',
        addressCountry: 'DK'
    },
    areaServed: ['Mørke', 'Hornslet', 'Rønde', 'Syddjurs', 'Aarhus', 'Østjylland'],
    sameAs: [
        'https://www.instagram.com/skoett_og_skydsgaard/',
        'https://www.facebook.com/profile.php?id=61574216114660'
    ]
};

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
    projects: Project[] = [];
    @ViewChildren('projectItem') projectItems!: QueryList<ElementRef>;
    @ViewChildren('projectImage') projectImages!: QueryList<ElementRef>;
    @ViewChild('skottLogo') skottLogo!: ElementRef;
    @ViewChild('skydsgaardLogo') skydsgaardLogo!: ElementRef;
    private centerObserver?: IntersectionObserver;
    private startTimer?: ReturnType<typeof setTimeout>;

    private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    constructor(private projectService: ProjectService, private state: StateService, private seo: SeoService) { }

    projectUrl(project: Project): string {
        return this.projectService.urlFor(project);
    }

    openProject(project: Project, event: MouseEvent): void {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return; // Let the browser open a new tab
        event.preventDefault();
        this.state.openProject(project);
    }

    ngOnInit(): void {
        this.projects = this.projectService.getProjects().filter(project => project.showOnMainPage);

        this.seo.setPage({
            title: 'Tømrer og snedker i Mørke, Syddjurs og Aarhus | Skøtt & Skydsgaard',
            description: 'Klassisk tømrerarbejde, special design og skræddersyede løsninger fra eget værksted i Mørke. For private og virksomheder i Syddjurs, Aarhus og resten af Østjylland.',
            path: '/',
            image: this.projects[0]?.image,
            structuredData: BUSINESS
        });
    }

    ngAfterViewInit(): void {
        if (!this.isBrowser) return;

        this.startTimer = setTimeout(() => {
            this.initStaticAnimations();
            this.initProjectAnimations();
            this.initTouchColors();
        }, 100);
    }

    initStaticAnimations(): void {
        const tl = gsap.timeline();

        // Animate Skott logo first
        if (this.skottLogo) {
            tl.fromTo(this.skottLogo.nativeElement,
                {
                    y: 50,
                    opacity: 0
                },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1.2,
                    ease: 'power4.out'
                }, 0);
        }

        // Then animate Skydsgaard logo
        if (this.skydsgaardLogo) {
            tl.fromTo(this.skydsgaardLogo.nativeElement,
                {
                    y: 50,
                    opacity: 0
                },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1.2,
                    ease: 'power4.out'
                }, 0.4); // 0.4s delay after Skott starts
        }

        // Then animate the subtitle text
        tl.fromTo('.hero-text', {
            y: 100,
            opacity: 0
        }, {
            y: 0,
            opacity: 1,
            duration: 1.5,
            ease: 'power4.out',
            stagger: 0.2
        }, 0.8);
    }

    initProjectAnimations(): void {
        // console.log('Animating projects. Items:', this.projectItems.length);
        if (this.projectItems.length === 0) return;

        this.projectItems.forEach((item, index) => {
            const el = item.nativeElement;
            const image = el.querySelector('.project-img');

            // The prerendered page is readable at once, so leave what the visitor already sees alone
            const alreadyVisible = el.getBoundingClientRect().top < window.innerHeight;

            if (!alreadyVisible) gsap.fromTo(el,
                { y: 100, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        end: 'top 20%',
                        toggleActions: 'play none none reverse',
                        // markers: true // Debug markers
                    }
                }
            );

            if (image) {
                gsap.to(image, {
                    scale: 1.1,
                    scrollTrigger: {
                        trigger: el,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: 1
                    }
                });
            }
        });

        ScrollTrigger.refresh();
    }

    /**
     * Touch screens have no mouse-over, so there a project gets its colors
     * while it crosses the middle of the screen.
     */
    initTouchColors(): void {
        this.centerObserver?.disconnect();

        // Same condition as Tailwind's hoverOnlyWhenSupported, so a device uses one or the other
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        this.centerObserver = new IntersectionObserver(
            entries => entries.forEach(entry =>
                entry.target.classList.toggle('is-centered', entry.isIntersecting)),
            { rootMargin: '-50% 0px -50% 0px' } // a line across the middle of the screen
        );
        this.projectItems.forEach(item => this.centerObserver!.observe(item.nativeElement));
    }

    resetToHome(): void {
        // handled globally now
    }

    ngOnDestroy(): void {
        clearTimeout(this.startTimer);
        this.centerObserver?.disconnect();
        ScrollTrigger.getAll().forEach(t => t.kill());
    }
}
