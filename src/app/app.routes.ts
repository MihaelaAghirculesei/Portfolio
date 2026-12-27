import { Routes } from '@angular/router';
import { loadTranslationsGuard } from './shared/i18n/translation-loader';

// Rendered in both languages: English at the root, German under /de.
const LOCALIZED_PAGES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./main-content/home/home.component').then(
        (m) => m.HomeComponent
      ),
  },
  {
    path: 'legal-notice',
    loadComponent: () =>
      import('./main-content/legal-notice/legal-notice.component').then(
        (m) => m.LegalNoticeComponent
      ),
  },
  {
    path: 'skills',
    loadComponent: () =>
      import('./main-content/skills/skills.component').then(
        (m) => m.SkillsComponent
      ),
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./main-content/portfolio/portfolio.component').then(
        (m) => m.PortfolioComponent
      ),
  },
  {
    path: 'case-study/alina-moments',
    loadComponent: () =>
      import(
        './main-content/portfolio/case-study-alina-moments/case-study-alina-moments.component'
      ).then((m) => m.CaseStudyAlinaMomentsComponent),
  },
  {
    path: 'case-study/bfsg-scanner',
    loadComponent: () =>
      import(
        './main-content/portfolio/case-study-bfsg-scanner/case-study-bfsg-scanner.component'
      ).then((m) => m.CaseStudyBfsgScannerComponent),
  },
  {
    path: 'case-study/dineos',
    loadComponent: () =>
      import(
        './main-content/portfolio/case-study-dineos/case-study-dineos.component'
      ).then((m) => m.CaseStudyDineosComponent),
  },
  {
    path: 'case-study/normeon',
    loadComponent: () =>
      import(
        './main-content/portfolio/case-study-normeon/case-study-normeon.component'
      ).then((m) => m.CaseStudyNormeonComponent),
  },
  {
    path: 'case-study/support-agent-lab',
    loadComponent: () =>
      import(
        './main-content/portfolio/case-study-support-agent-lab/case-study-support-agent-lab.component'
      ).then((m) => m.CaseStudySupportAgentLabComponent),
  },
  {
    path: 'case-study/birthday-reminder',
    loadComponent: () =>
      import(
        './main-content/portfolio/case-study-birthday-reminder/case-study-birthday-reminder.component'
      ).then((m) => m.CaseStudyBirthdayReminderComponent),
  },
  {
    path: 'case-study/charge-hub',
    loadComponent: () =>
      import(
        './main-content/portfolio/case-study-charge-hub/case-study-charge-hub.component'
      ).then((m) => m.CaseStudyChargeHubComponent),
  },
  {
    path: 'feedback',
    loadComponent: () =>
      import('./main-content/feedback/feedback.component').then(
        (m) => m.FeedbacksComponent
      ),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./main-content/contact/contact-form/contact-form.component').then(
        (m) => m.ContactFormComponent
      ),
  },
];

const NOT_FOUND: Routes[number] = {
  path: '**',
  loadComponent: () =>
    import('./main-content/not-found/not-found.component').then(
      (m) => m.NotFoundComponent
    ),
};

// Prerendered to 404/index.html and de/404/index.html, then published as
// 404.html and de/404.html. Cloudflare Pages serves the closest 404.html with
// a real 404 status, so unknown URLs under /de get the German page.
const NOT_FOUND_PAGE: Routes[number] = { ...NOT_FOUND, path: '404' };

export const routes: Routes = [
  {
    path: 'de',
    data: { localeRoot: true },
    canActivateChild: [loadTranslationsGuard],
    children: [...LOCALIZED_PAGES, NOT_FOUND_PAGE, NOT_FOUND],
  },
  {
    path: '',
    data: { localeRoot: true },
    canActivateChild: [loadTranslationsGuard],
    children: [
      ...LOCALIZED_PAGES,
      {
        path: 'privacy-policy',
        loadComponent: () =>
          import('./main-content/privacy-policy/privacy-policy.component').then(
            (m) => m.PrivacyPolicyComponent
          ),
      },
      {
        path: 'datenschutz',
        loadComponent: () =>
          import('./main-content/privacy-policy/privacy-policy.component').then(
            (m) => m.PrivacyPolicyComponent
          ),
      },
      NOT_FOUND_PAGE,
      NOT_FOUND,
    ],
  },
];
