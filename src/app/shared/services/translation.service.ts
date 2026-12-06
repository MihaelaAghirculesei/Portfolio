import { Injectable, signal } from '@angular/core';
import { from, Observable, of, Subject } from 'rxjs';
import enTranslations from '../../../assets/i18n/en.json';

export type Lang = 'en' | 'de';
type TranslationDict = Record<string, unknown>;

export interface LangChangeEvent {
  lang: string;
}

// English ships in the main bundle as the default language; German is a
// separate chunk, fetched only by visitors who open a German page.
const LAZY_TRANSLATIONS: Record<Exclude<Lang, 'en'>, () => Promise<TranslationDict>> = {
  de: () => import('../../../assets/i18n/de.json').then((m) => m.default as TranslationDict),
};

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly _lang = signal<Lang>('en');
  private readonly translations: Partial<Record<Lang, TranslationDict>> = {
    en: enTranslations as TranslationDict,
  };
  private readonly pending: Partial<Record<Lang, Promise<TranslationDict>>> = {};
  private requestedLang: Lang = 'en';

  private readonly _onLangChange = new Subject<LangChangeEvent>();
  readonly onLangChange = this._onLangChange.asObservable();
  readonly defaultLang = 'en';

  get currentLang(): Lang {
    return this._lang();
  }

  /** Fetches a language's translations once; later calls reuse the result. */
  load(lang: Lang): Promise<TranslationDict> {
    const loaded = this.translations[lang];
    if (loaded) { return Promise.resolve(loaded); }
    return (this.pending[lang] ??= LAZY_TRANSLATIONS[lang as Exclude<Lang, 'en'>]().then((dict) => {
      this.translations[lang] = dict;
      return dict;
    }));
  }

  /**
   * Switches the language. A loaded language switches at once; otherwise the
   * current one stays on screen until the new translations arrive, so raw
   * keys never render.
   */
  use(lang: string): Observable<TranslationDict> {
    const newLang: Lang = lang === 'de' ? 'de' : 'en';
    this.requestedLang = newLang;
    const loaded = this.translations[newLang];
    if (loaded) {
      this.apply(newLang);
      return of(loaded);
    }
    const ready = this.load(newLang).then((dict) => {
      // A later use() call wins over a slower load that finishes after it.
      if (this.requestedLang === newLang) { this.apply(newLang); }
      return dict;
    });
    return from(ready);
  }

  instant(key: string, params?: Record<string, unknown>, lang?: Lang): string {
    let result = this.resolve(key, lang ?? this._lang()) ?? key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        const escapedKey = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        result = result.replace(new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'g'), String(v));
      });
    }
    return result;
  }

  get(key: string): Observable<string> {
    return of(this.instant(key));
  }

  private apply(lang: Lang): void {
    this._lang.set(lang);
    this._onLangChange.next({ lang });
  }

  private resolve(key: string, lang: Lang): string | null {
    const parts = key.split('.');
    let current: unknown = this.translations[lang];
    for (const part of parts) {
      if (typeof current !== 'object' || current === null) { return null; }
      current = (current as Record<string, unknown>)[part];
    }
    return typeof current === 'string' ? current : null;
  }
}
