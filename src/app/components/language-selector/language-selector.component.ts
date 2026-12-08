import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { LanguageService, Language } from "../../services/language.service";
import { Observable } from "rxjs";
import { NgIconComponent, provideIcons } from "@ng-icons/core";
import { heroGlobeAlt, heroChevronDown, heroCheck } from "@ng-icons/heroicons/outline";

@Component({
  selector: "app-language-selector",
  standalone: true,
  imports: [CommonModule, NgIconComponent],
  providers: [provideIcons({ heroGlobeAlt, heroChevronDown, heroCheck })],
  template: `
    <div class="relative">
      <button
        (click)="toggleDropdown()"
        class="h-9 flex items-center gap-2 px-3 rounded-lg bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] hover:border-black/[0.16] dark:hover:border-white/[0.16] text-paper-secondary dark:text-ink-secondary transition-colors duration-150"
        [attr.aria-label]="'Selecionar idioma'"
      >
        <ng-icon name="heroGlobeAlt" class="w-4 h-4"></ng-icon>
        <span class="font-mono text-xs uppercase text-paper-text dark:text-ink-text">
          {{ (currentLanguage$ | async)?.code }}
        </span>
        <ng-icon
          name="heroChevronDown"
          class="w-3.5 h-3.5 transition-transform duration-150"
          [class.rotate-180]="isDropdownOpen"
        ></ng-icon>
      </button>

      <div
        *ngIf="isDropdownOpen"
        class="absolute right-0 mt-2 w-44 bg-paper-card dark:bg-ink-card rounded-xl shadow-lg border border-black/[0.08] dark:border-white/[0.08] z-50 animate-slide-up overflow-hidden"
        (click)="$event.stopPropagation()"
      >
        <div class="p-1">
          <button
            *ngFor="
              let language of availableLanguages;
              trackBy: trackByLanguageCode
            "
            (click)="selectLanguage(language.code)"
            class="w-full h-9 flex items-center justify-between px-3 rounded-lg text-left hover:bg-paper-raised dark:hover:bg-ink-raised transition-colors duration-150"
            [class.bg-paper-raised]="(currentLanguage$ | async)?.code === language.code"
            [class.dark:bg-ink-raised]="(currentLanguage$ | async)?.code === language.code"
          >
            <div class="flex items-center gap-2">
              <span class="text-sm font-medium text-paper-text dark:text-ink-text">
                {{ language.name }}
              </span>
              <span class="font-mono text-xs text-paper-muted dark:text-ink-muted">
                {{ language.code }}
              </span>
            </div>
            <ng-icon
              *ngIf="(currentLanguage$ | async)?.code === language.code"
              name="heroCheck"
              class="w-4 h-4 text-seal-600 dark:text-seal-500"
            ></ng-icon>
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
