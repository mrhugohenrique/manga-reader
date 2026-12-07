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
    <div
      class="manga-card h-full flex flex-col cursor-pointer"
      (click)="navigateToDetails()"
    >
      <div class="relative aspect-[3/4] overflow-hidden">
        <img
          [src]="coverUrl"
          [alt]="getTitle()"
          (error)="onImageError($event)"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        <div class="absolute top-2 left-2">
          <span
            [class]="getStatusClass()"
            class="px-2 py-1 text-xs font-medium rounded-full"
          >
            {{ getStatusText() }}
          </span>
        </div>

        <button
          (click)="toggleFavorite($event)"
          class="absolute top-2 right-2 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors duration-200"
          [title]="isFavorite ? 'Remove from favorites' : 'Add to favorites'"
          i18n-title="@@manga.favorite.toggle"
        >
          <ng-icon
            name="heroHeart"
            class="w-4 h-4"
            [class.text-red-500]="isFavorite"
            [class.text-white]="!isFavorite"
          ></ng-icon>
        </button>

        <div
          class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"
        ></div>
      </div>

      <div class="p-4 flex-1 flex flex-col">
        <h3
          class="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200"
        >
          {{ getTitle() }}
        </h3>

        <div class="flex-1">
          <p class="text-gray-600 dark:text-gray-400 text-xs line-clamp-3 mb-3">
            {{ getDescription() }}
          </p>

          <div class="flex flex-wrap gap-1 mb-3">
            <span
              *ngFor="let tag of getTopTags(); trackBy: trackByTagId"
              class="px-2 py-1 bg-gray-100 dark:bg-manga-dark-accent text-gray-700 dark:text-gray-300 text-xs rounded-full"
            >
              {{ getTagName(tag) }}
            </span>
          </div>
        </div>

        <div
          class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-auto"
        >
          <span *ngIf="manga.attributes.year">{{ manga.attributes.year }}</span>
          <span
            *ngIf="manga.attributes.lastChapter"
            class="flex items-center space-x-1"
          >
            <ng-icon name="heroBookOpen" class="w-3 h-3"></ng-icon>
            <span i18n="@@manga.chapter"
              >Ch. {{ manga.attributes.lastChapter }}</span
            >
          </span>
        </div>
      </div>
    </div>
  `,
})
export class MangaCardComponent implements OnInit {
  @Input() manga!: Manga;
  @Input() language: string | null = null;

  coverUrl: string | null = null;
  isFavorite = false;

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
      this.coverUrl =
        this.manga.coverUrl ||
        "https://via.placeholder.com/256x341/e5e7eb/6b7280?text=No+Cover";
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
    const baseClasses = "px-2 py-1 text-xs font-medium rounded-full";

    switch (status) {
      case "ongoing":
        return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400`;
      case "completed":
        return `${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400`;
      case "hiatus":
        return `${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400`;
      case "cancelled":
        return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400`;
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
    event.target.src =
      "https://via.placeholder.com/256x341/e5e7eb/6b7280?text=Erro+ao+Carregar";
  }

  trackByTagId(index: number, tag: any): string {
    return tag.id;
  }
}
