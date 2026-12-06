import { EnvironmentProviders, inject, provideAppInitializer } from '@angular/core';
import { PlatformLocation } from '@angular/common';
import { CanActivateChildFn } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TranslationService } from '../services/translation.service';
import { langFromPath } from './locale-path';

/** Loads the page's language before the first render, so the shell never shows raw keys. */
export function provideInitialTranslations(): EnvironmentProviders {
  return provideAppInitializer(async () => {
    const translate = inject(TranslationService);
    const lang = langFromPath(inject(PlatformLocation).pathname);
    await firstValueFrom(translate.use(lang));
  });
}

/** Holds a navigation until the target page's language is loaded. */
export const loadTranslationsGuard: CanActivateChildFn = async (_route, state) => {
  await inject(TranslationService).load(langFromPath(state.url));
  return true;
};
