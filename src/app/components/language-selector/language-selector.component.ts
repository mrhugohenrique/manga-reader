import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { LanguageService, Language } from "../../services/language.service";
import { Observable } from "rxjs";

@Component({
  selector: "app-language-selector",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative">
      <button
        (click)="toggleDropdown()"
        class="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-manga-dark-accent hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
        [attr.aria-label]="'Selecionar idioma'"
      >
        <span class="text-lg">{{ (currentLanguage$ | async)?.flag }}</span>
        <span
          class="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:block"
        >
          {{ (currentLanguage$ | async)?.name }}
        </span>
        <svg
          class="w-4 h-4 text-gray-500 transition-transform duration-200"
          [class.rotate-180]="isDropdownOpen"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 9l-7 7-7-7"
          ></path>
        </svg>
      </button>

      <div
        *ngIf="isDropdownOpen"
        class="absolute right-0 mt-2 w-48 bg-white dark:bg-manga-dark-secondary rounded-lg shadow-lg border border-gray-200 dark:border-manga-dark-accent z-50 animate-slide-up"
        (click)="$event.stopPropagation()"
      >
        <div class="py-2">
          <button
            *ngFor="
              let language of availableLanguages;
              trackBy: trackByLanguageCode
            "
            (click)="selectLanguage(language.code)"
            class="w-full flex items-center space-x-3 px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-manga-dark-accent transition-colors duration-200"
            [class.bg-primary-50]="
              (currentLanguage$ | async)?.code === language.code
            "
          >
            <span class="text-lg">{{ language.flag }}</span>
            <div class="flex-1">
              <div class="text-sm font-medium text-gray-900 dark:text-white">
                {{ language.name }}
              </div>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                {{ language.code }}
              </div>
            </div>
            <svg
              *ngIf="(currentLanguage$ | async)?.code === language.code"
              class="w-4 h-4 text-primary-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clip-rule="evenodd"
              ></path>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div
      *ngIf="isDropdownOpen"
      class="fixed inset-0 z-40"
      (click)="closeDropdown()"
    ></div>
  `,
})
export class LanguageSelectorComponent implements OnInit {
  currentLanguage$: Observable<Language>;
  availableLanguages: Language[] = [];
  isDropdownOpen = false;

  constructor(private _languageService: LanguageService) {
    this.currentLanguage$ = this._languageService.currentLanguage$;
  }

  ngOnInit(): void {
    this.availableLanguages = this._languageService.getAvailableLanguages();
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }

  selectLanguage(languageCode: string): void {
    this._languageService.setLanguage(languageCode);
    this.closeDropdown();
  }

  trackByLanguageCode(index: number, language: Language): string {
    return language.code;
  }
}
