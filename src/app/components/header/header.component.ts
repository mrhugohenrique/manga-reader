import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { ThemeService } from "../../services/theme.service";
import { FavoritesService } from "../../services/favorites.service";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { NgIconComponent, provideIcons } from "@ng-icons/core";
import { heroMoon, heroSun, heroBars3, heroXMark } from "@ng-icons/heroicons/outline";
import { LanguageSelectorComponent } from "../language-selector/language-selector.component";

@Component({
  selector: "app-header",
  standalone: true,
  imports: [CommonModule, RouterModule, LanguageSelectorComponent, NgIconComponent],
  providers: [provideIcons({ heroMoon, heroSun, heroBars3, heroXMark })],
  template: `
    <header
      class="bg-paper-card/95 dark:bg-ink-deep/95 backdrop-blur-sm border-b border-black/[0.08] dark:border-white/[0.08] sticky top-0 z-50"
    >
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-14">
          <div class="flex items-center gap-8">
            <a routerLink="/" class="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-seal-500 rounded-md">
              <span
                class="w-6 h-6 rounded-[5px] bg-seal-600 text-white font-mono text-[11px] font-medium flex items-center justify-center tracking-tight"
                aria-hidden="true"
              >
                巻
              </span>
              <span class="text-base font-medium text-paper-text dark:text-ink-text" i18n="@@app.title">
                Manga Reader
              </span>
            </a>

            <nav class="hidden md:flex items-center gap-6">
              <a
                routerLink="/"
                routerLinkActive="text-paper-text dark:text-ink-text font-medium"
                [routerLinkActiveOptions]="{ exact: true }"
                class="text-sm text-paper-secondary dark:text-ink-secondary hover:text-paper-text dark:hover:text-ink-text transition-colors duration-150"
                i18n="@@nav.home"
              >
                Home
              </a>
              <a
                routerLink="/favorites"
                routerLinkActive="text-paper-text dark:text-ink-text font-medium"
                class="text-sm text-paper-secondary dark:text-ink-secondary hover:text-paper-text dark:hover:text-ink-text transition-colors duration-150 flex items-center gap-2"
              >
                <span i18n="@@nav.favorites">Favorites</span>
                <span
                  *ngIf="favoriteCount$ | async as count"
                  class="font-mono text-xs tabular text-paper-muted dark:text-ink-muted bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] rounded px-1.5 py-0.5"
                >
                  {{ count }}
                </span>
              </a>
            </nav>
          </div>

          <div class="flex items-center gap-2">
            <app-language-selector></app-language-selector>

            <button
              (click)="toggleTheme()"
              class="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] hover:border-black/[0.16] dark:hover:border-white/[0.16] text-paper-secondary dark:text-ink-secondary transition-colors duration-150"
              [title]="(isDark$ | async) ? 'Light mode' : 'Dark mode'"
              i18n-title="@@theme.toggle"
            >
              <ng-icon
                *ngIf="!(isDark$ | async)"
                name="heroMoon"
                class="w-4 h-4"
              ></ng-icon>
              <ng-icon
                *ngIf="isDark$ | async"
                name="heroSun"
                class="w-4 h-4"
              ></ng-icon>
            </button>

            <button
              (click)="toggleMobileMenu()"
              class="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-lg bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] text-paper-secondary dark:text-ink-secondary transition-colors duration-150"
              aria-label="Menu"
            >
              <ng-icon
                [name]="showMobileMenu ? 'heroXMark' : 'heroBars3'"
                class="w-4 h-4"
              ></ng-icon>
            </button>
          </div>
        </div>

        <div
          *ngIf="showMobileMenu"
          class="md:hidden py-3 border-t border-black/[0.08] dark:border-white/[0.08] animate-slide-up"
        >
          <nav class="flex flex-col gap-1">
            <a
              routerLink="/"
              (click)="closeMobileMenu()"
              routerLinkActive="bg-paper-raised dark:bg-ink-raised text-paper-text dark:text-ink-text font-medium"
              [routerLinkActiveOptions]="{ exact: true }"
              class="h-9 px-3 rounded-lg flex items-center text-sm text-paper-secondary dark:text-ink-secondary"
              i18n="@@nav.home"
            >
              Home
            </a>
            <a
              routerLink="/favorites"
              (click)="closeMobileMenu()"
              routerLinkActive="bg-paper-raised dark:bg-ink-raised text-paper-text dark:text-ink-text font-medium"
              class="h-9 px-3 rounded-lg flex items-center justify-between text-sm text-paper-secondary dark:text-ink-secondary"
            >
              <span i18n="@@nav.favorites">Favorites</span>
              <span
                *ngIf="favoriteCount$ | async as count"
                class="font-mono text-xs tabular text-paper-muted dark:text-ink-muted"
              >
                {{ count }}
              </span>
            </a>
          </nav>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent implements OnInit {
  isDark$ = this._themeService.isDark$;
  favoriteCount$: Observable<number>;
  showMobileMenu = false;

  constructor(
    private _themeService: ThemeService,
    private _favoritesService: FavoritesService
  ) {
    this.favoriteCount$ = this._favoritesService.favorites$.pipe(
      map((favorites) => favorites.length)
    );
  }

  ngOnInit(): void {}

  toggleTheme(): void {
    this._themeService.toggleTheme();
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
  }

  closeMobileMenu(): void {
    this.showMobileMenu = false;
  }
}
