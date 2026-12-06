import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { TranslationService } from './translation.service';

describe('TranslationService', () => {
  let service: TranslationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TranslationService);
  });

  describe('initialization', () => {
    it('should default to English', () => {
      expect(service.currentLang).toBe('en');
    });

    it('should expose defaultLang as en', () => {
      expect(service.defaultLang).toBe('en');
    });
  });

  describe('use()', () => {
    it('should switch to German once its translations are loaded', async () => {
      await firstValueFrom(service.use('de'));
      expect(service.currentLang).toBe('de');
    });

    it('should keep the current language until German has loaded', async () => {
      const ready = firstValueFrom(service.use('de'));
      expect(service.currentLang).toBe('en');
      await ready;
      expect(service.currentLang).toBe('de');
    });

    it('should switch at once to a language that is already loaded', async () => {
      await service.load('de');
      service.use('de');
      expect(service.currentLang).toBe('de');
    });

    it('should let a later call win over a slower load', async () => {
      const german = firstValueFrom(service.use('de'));
      service.use('en');
      await german;
      expect(service.currentLang).toBe('en');
    });

    it('should fall back to English for unknown lang', () => {
      service.use('fr');
      expect(service.currentLang).toBe('en');
    });

    it('should emit onLangChange when switching language', async () => {
      const events: string[] = [];
      service.onLangChange.subscribe(e => events.push(e.lang));

      await firstValueFrom(service.use('de'));
      service.use('en');

      expect(events).toEqual(['de', 'en']);
    });

    it('should emit the translations dict', async () => {
      const result = await firstValueFrom(service.use('de'));
      expect(result).toEqual(expect.objectContaining({ landingPage: expect.any(Object) }));
    });
  });

  describe('load()', () => {
    it('should fetch a language only once', async () => {
      const first = service.load('de');
      const second = service.load('de');
      expect(second).toBe(first);
      expect(await first).toBe(await service.load('de'));
    });

    it('should resolve English without fetching', async () => {
      expect(await service.load('en')).toEqual(expect.objectContaining({ landingPage: expect.any(Object) }));
    });

    it('should leave German keys unresolved until loaded', async () => {
      expect(service.instant('landingPage.role', undefined, 'de')).toBe('landingPage.role');
      await service.load('de');
      expect(service.instant('landingPage.role', undefined, 'de')).not.toBe('landingPage.role');
    });
  });

  describe('instant()', () => {
    it('should translate a known key in English', () => {
      service.use('en');
      expect(service.instant('landingPage.role')).toBe('Fullstack Developer');
    });

    it('should translate a known key in German', async () => {
      await firstValueFrom(service.use('de'));
      const result = service.instant('landingPage.role');
      expect(result).toBeTruthy();
      expect(result).not.toBe('landingPage.role');
    });

    it('should return the key itself for unknown keys', () => {
      expect(service.instant('nonexistent.key.that.does.not.exist')).toBe('nonexistent.key.that.does.not.exist');
    });

    it('should return key when intermediate path does not exist', () => {
      expect(service.instant('nonexistent.deep')).toBe('nonexistent.deep');
    });

    it('should interpolate params into the translation', () => {
      service.use('en');
      const result = service.instant('references.goToSlide', { index: 3 });
      expect(result).toBe('Go to slide 3');
    });

    it('should not interpolate when no params provided', () => {
      service.use('en');
      const result = service.instant('references.goToSlide');
      expect(result).toContain('{{index}}');
    });

    it('should return key when resolved value is an object, not a leaf string', () => {
      service.use('en');
      expect(service.instant('landingPage')).toBe('landingPage');
    });
  });

  describe('get()', () => {
    it('should return an Observable that emits the translated string', async () => {
      service.use('en');
      expect(await firstValueFrom(service.get('landingPage.role'))).toBe('Fullstack Developer');
    });
  });

});
