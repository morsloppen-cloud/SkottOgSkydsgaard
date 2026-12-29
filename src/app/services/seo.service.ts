import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

const SITE_URL = 'https://skaps.dk';

export interface PageSeo {
    title: string;
    description: string;
    /** Sidens adresse med skråstreg til sidst, fx /projekter/ */
    path: string;
    image?: string;
    /** Oplysninger i schema.org-format */
    structuredData?: object;
}

@Injectable({
    providedIn: 'root'
})
export class SeoService {
    private document = inject(DOCUMENT);
    private title = inject(Title);
    private meta = inject(Meta);

    setPage(page: PageSeo): void {
        const url = this.absoluteUrl(page.path);

        this.title.setTitle(page.title);
        this.meta.updateTag({ name: 'description', content: page.description });
        this.meta.updateTag({ property: 'og:type', content: 'website' });
        this.meta.updateTag({ property: 'og:locale', content: 'da_DK' });
        this.meta.updateTag({ property: 'og:site_name', content: 'Skøtt & Skydsgaard' });
        this.meta.updateTag({ property: 'og:title', content: page.title });
        this.meta.updateTag({ property: 'og:description', content: page.description });
        this.meta.updateTag({ property: 'og:url', content: url });
        if (page.image) {
            this.meta.updateTag({ property: 'og:image', content: this.absoluteUrl(page.image) });
        } else {
            this.meta.removeTag('property="og:image"');
        }

        this.setCanonical(url);
        this.setStructuredData(page.structuredData);
    }

    absoluteUrl(path: string): string {
        return new URL(path, SITE_URL + '/').href;
    }

    private setCanonical(url: string): void {
        let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!link) {
            link = this.document.createElement('link');
            link.setAttribute('rel', 'canonical');
            this.document.head.appendChild(link);
        }
        link.setAttribute('href', url);
    }

    private setStructuredData(data?: object): void {
        this.document.head.querySelector('script[type="application/ld+json"]')?.remove();
        if (!data) return;

        const script = this.document.createElement('script');
        script.setAttribute('type', 'application/ld+json');
        script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
        this.document.head.appendChild(script);
    }
}
