import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { IndexComponent } from './index/index.component';
import { ProjectComponent } from './project/project.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'projekter', component: IndexComponent },
    { path: 'projekter/:slug', component: ProjectComponent },
    // Portfoliets gamle adresse
    { path: 'index', redirectTo: 'projekter' }
];
