import { ApplicationInitStatus } from '@angular/core';
import { PlatformLocation } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TranslationService } from '../services/translation.service';
import { loadTranslationsGuard, provideInitialTranslations } from './translation-loader';

describe('provideInitialTranslations', () => {
  const setup = async (pathname: string): Promise<TranslationService> => {
    TestBed.configureTestingModule({
      providers: [
        provideInitialTranslations(),
        { provide: PlatformLocation, useValue: { pathname } },
      ],
    });
    await TestBed.inject(ApplicationInitStatus).donePromise;
    return TestBed.inject(TranslationService);
  };

  it('starts in German on a German URL, with its translations ready', async () => {
    const translate = await setup('/de/skills');
    expect(translate.currentLang).toBe('de');
    expect(translate.instant('landingPage.role')).not.toBe('landingPage.role');
  });

  it('starts in English on an English URL', async () => {
    const translate = await setup('/skills');
    expect(translate.currentLang).toBe('en');
  });
});

describe('loadTranslationsGuard', () => {
  const run = (url: string): Promise<boolean> =>
    TestBed.runInInjectionContext(
      () => loadTranslationsGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    ) as Promise<boolean>;

  it('loads German before a German page activates', async () => {
    const translate = TestBed.inject(TranslationService);
    expect(await run('/datenschutz')).toBe(true);
    expect(translate.instant('landingPage.role', undefined, 'de')).not.toBe('landingPage.role');
  });

  it('lets English pages through', async () => {
    expect(await run('/projects')).toBe(true);
  });
});
