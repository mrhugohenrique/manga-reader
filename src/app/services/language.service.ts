import { Injectable, LOCALE_ID, Inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Language {
  code: string;
  name: string;
  flag: string;
  mangadxCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly LANGUAGE_KEY = 'manga-reader-language';
  
  private _availableLanguages: Language[] = [
    {
      code: 'pt-BR',
      name: 'Português',
      flag: '🇧🇷',
      mangadxCode: 'pt-br'
    },
    {
      code: 'en',
      name: 'English',
      flag: '🇺🇸',
      mangadxCode: 'en'
    }
  ];

  private _currentLanguageSubject = new BehaviorSubject<Language>(
    this._availableLanguages[0]
  );

  currentLanguage$ = this._currentLanguageSubject.asObservable();

  constructor(@Inject(LOCALE_ID) private localeId: string) {
    this._initializeLanguage();
  }

  private _initializeLanguage(): void {
    const currentLang = this._availableLanguages.find(
      lang => lang.code === this.localeId
    ) || this._availableLanguages[0];

    const savedLanguageCode = localStorage.getItem(this.LANGUAGE_KEY);
    if (savedLanguageCode) {
      const savedLang = this._availableLanguages.find(
        lang => lang.code === savedLanguageCode
      );
      if (savedLang) {
        this._currentLanguageSubject.next(savedLang);
        return;
      }
    }

    this._currentLanguageSubject.next(currentLang);
  }

  getAvailableLanguages(): Language[] {
    return this._availableLanguages;
  }

  getCurrentLanguage(): Language {
    return this._currentLanguageSubject.value;
  }

  getCurrentMangaDxLanguage(): string {
    return this._currentLanguageSubject.value.mangadxCode;
  }

  setLanguage(languageCode: string): void {
    const language = this._availableLanguages.find(
      lang => lang.code === languageCode
    );
    
    if (language) {
      this._currentLanguageSubject.next(language);
      localStorage.setItem(this.LANGUAGE_KEY, languageCode);
      
      this._redirectToLocalizedVersion(language.code);
    }
  }

  private _redirectToLocalizedVersion(languageCode: string): void {
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;
    
    const pathWithoutLocale = currentPath.replace(/^\/(pt|en)/, '');
    
    let newPath: string;
    if (languageCode === 'pt-BR') {
      newPath = `/pt${pathWithoutLocale}`;
    } else {
      newPath = `/en${pathWithoutLocale}`;
    }
    
    window.location.href = `${newPath}${currentSearch}`;
  }
}