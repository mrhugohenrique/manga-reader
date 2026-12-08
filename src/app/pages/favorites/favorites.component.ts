import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import {
  FavoritesService,
  FavoriteManga,
} from "../../services/favorites.service";
import { MangaCardComponent } from "../../components/manga-card/manga-card.component";
import { RouterModule } from "@angular/router";
import { NgIconComponent, provideIcons } from "@ng-icons/core";
import { heroMagnifyingGlass, heroHeart } from "@ng-icons/heroicons/outline";

@Component({
  selector: "app-favorites",
  standalone: true,
  imports: [CommonModule, MangaCardComponent, RouterModule, NgIconComponent],
  providers: [provideIcons({ heroMagnifyingGlass, heroHeart })],
  template: `
    <div class="min-h-screen bg-paper-bg dark:bg-ink-bg">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header class="mb-8">
          <h1
            class="font-display text-3xl sm:text-4xl font-medium tracking-tight text-paper-text dark:text-ink-text mb-2"
            i18n="@@favorites.title"
          >
            Your Favorite Manga
          </h1>
          <p
            class="text-sm sm:text-base text-paper-secondary dark:text-ink-secondary max-w-2xl"
            i18n="@@favorites.subtitle"
          >
            Keep track of your favorite manga and continue where you left off
          </p>
        </header>

        <div *ngIf="favorites$ | async as favorites">
          <div
            *ngIf="favorites.length > 0; else emptyState"
            class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            <div
              *ngFor="let favorite of favorites; trackBy: trackByFavoriteId"
              class="relative animate-fade-in"
            >
              <app-manga-card [manga]="favorite.manga"></app-manga-card>

              <div
                *ngIf="favorite.readingProgress !== undefined"
                class="mt-2 bg-paper-card dark:bg-ink-card border border-black/[0.08] dark:border-white/[0.08] rounded-lg px-3 py-2"
              >
                <div
                  class="flex items-center justify-between text-xs text-paper-secondary dark:text-ink-secondary mb-1.5"
                >
                  <span i18n="@@favorites.progress">Progress</span>
                  <span class="font-mono tabular">{{ favorite.readingProgress }}%</span>
                </div>
                <div class="w-full bg-paper-raised dark:bg-ink-raised rounded-full h-1 overflow-hidden">
                  <div
                    class="bg-seal-600 h-1 rounded-full transition-[width] duration-300"
                    [style.width.%]="favorite.readingProgress"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <ng-template #emptyState>
            <div class="bg-paper-card dark:bg-ink-card border border-black/[0.08] dark:border-white/[0.08] rounded-xl text-center py-16 px-6">
              <div class="w-10 h-10 rounded-lg bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] inline-flex items-center justify-center mb-4 text-paper-muted dark:text-ink-muted">
                <ng-icon name="heroHeart" class="w-5 h-5"></ng-icon>
              </div>
              <h3
                class="text-lg font-medium text-paper-text dark:text-ink-text mb-1"
                i18n="@@favorites.empty.title"
              >
                No favorites yet
              </h3>
              <p
                class="text-sm text-paper-secondary dark:text-ink-secondary mb-6 max-w-md mx-auto"
                i18n="@@favorites.empty.message"
              >
                Explore our collection and add your favorite manga to easily keep track
              </p>
              <a routerLink="/" class="btn-primary">
                <ng-icon
                  name="heroMagnifyingGlass"
                  class="w-4 h-4"
                ></ng-icon>
                <span i18n="@@favorites.empty.explore">Explore Manga</span>
              </a>
            </div>
          </ng-template>
        </div>
      </div>
    </div>
  `,
})
export class FavoritesComponent {
  favorites$: Observable<FavoriteManga[]>;

  constructor(private _favoritesService: FavoritesService) {
    this.favorites$ = this._favoritesService.getFavorites();
  }

  trackByFavoriteId(index: number, favorite: FavoriteManga): string {
    return favorite.manga.id;
  }
}
