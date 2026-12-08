import { Component, Input, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router, RouterModule } from "@angular/router";
import { Manga } from "../../models/manga.model";
import { MangaService } from "../../services/manga.service";
import { FavoritesService } from "../../services/favorites.service";
import { NgIconComponent, provideIcons } from "@ng-icons/core";
import { heroHeart, heroBookOpen } from "@ng-icons/heroicons/outline";

@Component({
  selector: "app-manga-card",
  standalone: true,
  imports: [CommonModule, RouterModule, NgIconComponent],
  providers: [provideIcons({ heroHeart, heroBookOpen })],
  template: `
    <article
      class="manga-card h-full flex flex-col cursor-pointer group"
      (click)="navigateToDetails()"
    >
      <div class="relative aspect-[3/4] overflow-hidden bg-paper-raised dark:bg-ink-raised">
        <img
          [src]="coverUrl"
          [alt]="getTitle()"
          (error)="onImageError($event)"
          class="w-full h-full object-cover"
          loading="lazy"
        />

        <div class="absolute top-2.5 left-2.5">
          <span [class]="getStatusClass()">
            {{ getStatusText() }}
          </span>
        </div>

        <button
          (click)="toggleFavorite($event)"
          class="absolute top-2.5 right-2.5 w-8 h-8 inline-flex items-center justify-center rounded-lg bg-ink-deep/75 hover:bg-ink-deep/90 text-white transition-colors duration-150"
          [title]="isFavorite ? 'Remove from favorites' : 'Add to favorites'"
          i18n-title="@@manga.favorite.toggle"
        >
          <ng-icon
            name="heroHeart"
            class="w-4 h-4"
            [class.text-seal-500]="isFavorite"
            [class.text-white]="!isFavorite"
          ></ng-icon>
        </button>
      </div>

      <div class="p-4 flex-1 flex flex-col">
        <h3
          class="font-medium text-paper-text dark:text-ink-text text-sm leading-5 line-clamp-2 mb-1.5 group-hover:text-seal-600 dark:group-hover:text-seal-500 transition-colors duration-150"
        >
          {{ getTitle() }}
        </h3>

        <div class="flex-1">
          <p class="text-paper-secondary dark:text-ink-secondary text-xs leading-4 line-clamp-2 mb-3">
            {{ getDescription() }}
          </p>

          <div class="flex flex-wrap gap-1 mb-3">
            <span
              *ngFor="let tag of getTopTags(); trackBy: trackByTagId"
              class="px-2 py-0.5 bg-paper-raised dark:bg-ink-raised border border-black/[0.06] dark:border-white/[0.06] text-paper-secondary dark:text-ink-secondary text-[11px] rounded"
            >
              {{ getTagName(tag) }}
            </span>
          </div>
        </div>

        <div
          class="flex items-center justify-between pt-2.5 border-t border-black/[0.06] dark:border-white/[0.06] text-xs font-mono tabular text-paper-muted dark:text-ink-muted mt-auto"
        >
          <span>{{ manga.attributes.year || '—' }}</span>
          <span
            *ngIf="manga.attributes.lastChapter"
            class="flex items-center gap-1"
          >
            <ng-icon name="heroBookOpen" class="w-3.5 h-3.5"></ng-icon>
            <span i18n="@@manga.chapter">Ch. {{ manga.attributes.lastChapter }}</span>
          </span>
        </div>
      </div>
    </article>
  `,
})
export class MangaCardComponent implements OnInit {
  @Input() manga!: Manga;
  @Input() language: string | null = null;

  coverUrl: string | null = null;
  isFavorite = false;

  private readonly _fallbackCover =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='341' viewBox='0 0 256 341'%3E%3Crect width='256' height='341' fill='%23262421'/%3E%3Cpath d='M96 130h64v80H96z' fill='none' stroke='%238a847a' stroke-width='2'/%3E%3C/svg%3E";

  constructor(
    private _router: Router,
    private _mangaService: MangaService,
    private _favoritesService: FavoritesService
  ) {}

  ngOnInit(): void {
    this._setupCoverUrl();
    this._checkFavoriteStatus();
  }

  navigateToDetails(): void {
    this._router.navigate(["/manga", this.manga.id], {
      queryParams: { lang: this.language || "en" },
    });
  }

  private _setupCoverUrl(): void {
    const coverRelation = this.manga.relationships.find(
      (rel) => rel.type === "cover_art"
    );
    if (coverRelation?.attributes?.fileName && !this.manga.coverUrl) {
      this.coverUrl =
        this._mangaService.getCoverUrl(
          this.manga.id,
          coverRelation.attributes.fileName,
          "256"
        ) || null;
    } else {
      this.coverUrl = this.manga.coverUrl || this._fallbackCover;
    }
  }

  private _checkFavoriteStatus(): void {
    this.isFavorite = this._favoritesService.isFavorite(this.manga.id);
  }

  getTitle(): string {
    const title = this.manga.attributes.title;
    return (
      title["en"] ||
      title["pt-br"] ||
      title["pt"] ||
      title["ja-ro"] ||
      title["ja"] ||
      Object.values(title)[0] ||
      "Título não disponível"
    );
  }

  getDescription(): string {
    const description = this.manga.attributes.description;
    if (!description) return "Descrição não disponível";

    return (
      description["en"] ||
      description["pt-br"] ||
      description["pt"] ||
      Object.values(description)[0] ||
      "Descrição não disponível"
    );
  }

  getTopTags() {
    return this.manga.attributes.tags.slice(0, 3);
  }

  getTagName(tag: any): string {
    return (
      tag.attributes.name["en"] ||
      tag.attributes.name["pt-br"] ||
      Object.values(tag.attributes.name)[0] ||
      ""
    );
  }

  getStatusText(): string {
    const status = this.manga.attributes.status;
    const statusMap: { [key: string]: string } = {
      ongoing: "Em andamento",
      completed: "Completo",
      hiatus: "Hiato",
      cancelled: "Cancelado",
    };
    return statusMap[status] || status;
  }

  getStatusClass(): string {
    const status = this.manga.attributes.status;
    const baseClasses = "px-2 py-0.5 text-[11px] font-medium rounded border";

    switch (status) {
      case "ongoing":
        return `${baseClasses} bg-emerald-950/85 border-emerald-500/30 text-emerald-300`;
      case "completed":
        return `${baseClasses} bg-sky-950/85 border-sky-500/30 text-sky-300`;
      case "hiatus":
        return `${baseClasses} bg-amber-950/85 border-amber-500/30 text-amber-300`;
      case "cancelled":
        return `${baseClasses} bg-red-950/85 border-red-500/30 text-red-300`;
      default:
        return `${baseClasses} bg-ink-deep/85 border-white/15 text-ink-text`;
    }
  }

  toggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.isFavorite) {
      this._favoritesService.removeFromFavorites(this.manga.id);
    } else {
      this._favoritesService.addToFavorites(this.manga, this.coverUrl);
    }

    this.isFavorite = !this.isFavorite;
  }

  onImageError(event: any): void {
    event.target.src = this._fallbackCover;
  }

  trackByTagId(index: number, tag: any): string {
    return tag.id;
  }
}
