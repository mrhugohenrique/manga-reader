import { Component, OnInit, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { Subject, takeUntil, switchMap } from "rxjs";
import { MangaService } from "../../services/manga.service";
import { FavoritesService } from "../../services/favorites.service";
import { Manga, Chapter } from "../../models/manga.model";
import { FormsModule } from "@angular/forms";
import { LanguageService } from "../../services/language.service";
import { NgIconComponent, provideIcons } from "@ng-icons/core";
import {
  heroBookOpen,
  heroChevronRight,
  heroExclamationTriangle,
  heroHeart,
} from "@ng-icons/heroicons/outline";

@Component({
  selector: "app-manga-detail",
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgIconComponent],
  providers: [
    provideIcons({
      heroBookOpen,
      heroChevronRight,
      heroExclamationTriangle,
      heroHeart,
    }),
  ],
  template: `
    <div class="min-h-screen bg-paper-bg dark:bg-ink-bg">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div *ngIf="loading" class="animate-pulse">
          <div class="flex flex-col lg:flex-row gap-8">
            <div class="lg:w-1/3">
              <div
                class="aspect-[3/4] bg-paper-raised dark:bg-ink-raised rounded-xl"
              ></div>
            </div>
            <div class="lg:w-2/3 space-y-4">
              <div
                class="h-8 bg-paper-raised dark:bg-ink-raised rounded w-3/4"
              ></div>
              <div
                class="h-4 bg-paper-raised dark:bg-ink-raised rounded w-1/2"
              ></div>
              <div class="space-y-2">
                <div class="h-4 bg-paper-raised dark:bg-ink-raised rounded"></div>
                <div class="h-4 bg-paper-raised dark:bg-ink-raised rounded"></div>
                <div class="h-4 bg-paper-raised dark:bg-ink-raised rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </div>

        <div
          *ngIf="error"
          class="bg-paper-card dark:bg-ink-card border border-black/[0.08] dark:border-white/[0.08] rounded-xl text-center py-12 px-6"
        >
          <div class="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 inline-flex items-center justify-center mb-4 text-red-500">
            <ng-icon name="heroExclamationTriangle" class="w-5 h-5"></ng-icon>
          </div>
          <h3 class="text-lg font-medium text-paper-text dark:text-ink-text mb-1">
            Erro ao carregar mangá
          </h3>
          <p class="text-sm text-paper-secondary dark:text-ink-secondary mb-6">{{ error }}</p>
          <button (click)="retry()" class="btn-primary">
            Tentar Novamente
          </button>
        </div>

        <div *ngIf="manga && !loading" class="animate-fade-in">
          <div class="flex flex-col lg:flex-row gap-8 mb-8">
            <div class="lg:w-72 xl:w-80 shrink-0">
              <div class="sticky top-20">
                <img
                  [src]="coverUrl"
                  [alt]="getTitle()"
                  class="w-full aspect-[3/4] object-cover rounded-xl border border-black/[0.08] dark:border-white/[0.08]"
                />

                <div class="mt-4 space-y-2">
                  <button
                    *ngIf="chapters.length > 0"
                    (click)="startReading()"
                    class="w-full btn-primary"
                  >
                    <ng-icon name="heroBookOpen" class="w-4 h-4"></ng-icon>
                    <span>Começar a ler</span>
                  </button>

                  <button
                    (click)="toggleFavorite()"
                    class="w-full btn-secondary"
                  >
                    <ng-icon
                      name="heroHeart"
                      class="w-4 h-4"
                      [class.text-seal-500]="isFavorite"
                    ></ng-icon>
                    <span>{{
                      isFavorite
                        ? "Remover dos favoritos"
                        : "Adicionar aos favoritos"
                    }}</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="flex-1 min-w-0">
              <h1 class="font-display text-3xl sm:text-4xl font-medium tracking-tight text-paper-text dark:text-ink-text mb-4">
                {{ getTitle() }}
              </h1>

              <div class="flex flex-wrap items-center gap-2 mb-6">
                <span [class]="getStatusClass()">{{ getStatusText() }}</span>
                <span
                  *ngIf="manga.attributes.year"
                  class="px-2.5 py-0.5 bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] text-paper-secondary dark:text-ink-secondary font-mono text-xs tabular rounded"
                >
                  {{ manga.attributes.year }}
                </span>
                <span
                  *ngIf="manga.attributes.contentRating"
                  class="px-2.5 py-0.5 bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] text-paper-secondary dark:text-ink-secondary text-xs rounded"
                >
                  {{ getContentRating() }}
                </span>
              </div>

              <div class="mb-6">
                <h2 class="text-sm font-medium text-paper-muted dark:text-ink-muted mb-2">
                  Sinopse
                </h2>
                <p class="text-sm sm:text-base text-paper-secondary dark:text-ink-secondary leading-relaxed max-w-3xl">
                  {{ getDescription() }}
                </p>
              </div>

              <div class="mb-6">
                <h2 class="text-sm font-medium text-paper-muted dark:text-ink-muted mb-2">
                  Gêneros
                </h2>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    *ngFor="
                      let tag of manga.attributes.tags;
                      trackBy: trackByTagId
                    "
                    class="px-2.5 py-1 bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] text-paper-secondary dark:text-ink-secondary text-xs rounded-md"
                  >
                    {{ getTagName(tag) }}
                  </span>
                </div>
              </div>

              <div *ngIf="getAuthors().length > 0" class="mb-6">
                <h2 class="text-sm font-medium text-paper-muted dark:text-ink-muted mb-2">
                  Autores
                </h2>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    *ngFor="let author of getAuthors()"
                    class="px-2.5 py-1 bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] text-paper-text dark:text-ink-text text-xs rounded-md"
                  >
                    {{ author }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            class="bg-paper-card dark:bg-ink-card border border-black/[0.08] dark:border-white/[0.08] rounded-xl p-6"
          >
            <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
              <h2 class="text-xl font-medium text-paper-text dark:text-ink-text flex items-center gap-2">
                <span>Capítulos</span>
                <span class="font-mono text-sm tabular text-paper-muted dark:text-ink-muted">
                  {{ chapters.length }}
                </span>
              </h2>

              <div *ngIf="availableLanguages.length > 1" class="flex items-center gap-2">
                <label
                  for="langSelect"
                  class="text-xs text-paper-muted dark:text-ink-muted"
                >
                  Idioma
                </label>
                <select
                  id="langSelect"
                  [(ngModel)]="selectedLanguage"
                  class="h-9 px-3 bg-paper-bg dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] rounded-lg text-xs text-paper-text dark:text-ink-text"
                >
                  <option [ngValue]="null">Todos</option>
                  <option *ngFor="let lang of availableLanguages" [ngValue]="lang">
                    {{ getLanguageName(lang) }}
                  </option>
                </select>
              </div>
            </div>

            <div *ngIf="loadingChapters" class="space-y-2">
              <div *ngFor="let item of [1, 2, 3, 4, 5]" class="animate-pulse">
                <div
                  class="h-12 bg-paper-raised dark:bg-ink-raised rounded-lg"
                ></div>
              </div>
            </div>

            <div
              *ngIf="chapters.length > 0 && !loadingChapters"
              class="divide-y divide-black/[0.06] dark:divide-white/[0.06]"
            >
              <div
                *ngFor="
                  let chapter of filteredChapters;
                  trackBy: trackByChapterId
                "
                class="flex items-center justify-between py-3 px-2 hover:bg-paper-raised/60 dark:hover:bg-ink-raised/60 rounded-lg transition-colors duration-150 cursor-pointer"
                (click)="readChapter(chapter.id)"
              >
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-3">
                    <span class="font-mono text-sm font-medium tabular text-paper-text dark:text-ink-text">
                      Cap. {{ chapter.attributes.chapter || "?" }}
                    </span>
                    <span
                      *ngIf="chapter.attributes.title"
                      class="text-sm text-paper-secondary dark:text-ink-secondary truncate"
                    >
                      {{ chapter.attributes.title }}
                    </span>
                  </div>
                  <div
                    class="flex items-center gap-4 mt-1 font-mono text-xs tabular text-paper-muted dark:text-ink-muted"
                  >
                    <span>{{ getChapterDate(chapter.attributes.publishAt) }}</span>
                    <span *ngIf="chapter.attributes.pages">
                      {{ chapter.attributes.pages }} pág.
                    </span>
                    <span>
                      {{ getLanguageName(chapter.attributes.translatedLanguage) }}
                    </span>
                  </div>
                </div>
                <ng-icon
                  name="heroChevronRight"
                  class="w-4 h-4 text-paper-muted dark:text-ink-muted shrink-0"
                ></ng-icon>
              </div>
            </div>

            <div
              *ngIf="chapters.length === 0 && !loadingChapters"
              class="text-center py-8"
            >
              <div class="w-10 h-10 rounded-lg bg-paper-raised dark:bg-ink-raised border border-black/[0.08] dark:border-white/[0.08] inline-flex items-center justify-center mb-3 text-paper-muted dark:text-ink-muted">
                <ng-icon name="heroBookOpen" class="w-5 h-5"></ng-icon>
              </div>
              <p class="text-sm text-paper-secondary dark:text-ink-secondary">
                Nenhum capítulo disponível
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class MangaDetailComponent implements OnInit, OnDestroy {
  private _destroy$ = new Subject<void>();

  manga: Manga | null = null;
  chapters: Chapter[] = [];
  coverUrl = "";
  loading = true;
  loadingChapters = true;
  error = "";
  isFavorite = false;
  selectedLanguage: string | null = null;

  private readonly _fallbackCover =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='683' viewBox='0 0 512 683'%3E%3Crect width='512' height='683' fill='%23262421'/%3E%3C/svg%3E";

  constructor(
    private _route: ActivatedRoute,
    private _router: Router,
    private _mangaService: MangaService,
    private _favoritesService: FavoritesService,
    private _languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.selectedLanguage = this._languageService.getCurrentMangaDxLanguage();
    this._route.queryParams
      .pipe(takeUntil(this._destroy$))
      .subscribe((params) => {
        this.selectedLanguage =
          params["lang"] || this._languageService.getCurrentMangaDxLanguage();
      });

    this._route.params
      .pipe(
        switchMap((params) => {
          const id = params["id"];
          this.loading = true;
          this.error = "";
          return this._mangaService.getMangaById(id);
        }),
        takeUntil(this._destroy$)
      )
      .subscribe({
        next: (manga) => {
          if (manga) {
            this.manga = manga;
            this._setupCoverUrl();
            this._checkFavoriteStatus();
            this._loadChapters();
          } else {
            this.error = "Mangá não encontrado";
          }
          this.loading = false;
        },
        error: (error) => {
          console.error("Erro ao carregar mangá:", error);
          this.error = "Erro ao carregar mangá. Tente novamente";
          this.loading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  private _setupCoverUrl(): void {
    if (!this.manga) return;

    const coverRelation = this.manga.relationships.find(
      (rel) => rel.type === "cover_art"
    );

    if (!coverRelation) {
      this.coverUrl = this._fallbackCover;
      return;
    }

    if (coverRelation.attributes?.fileName) {
      this.coverUrl = this._mangaService.getCoverUrl(
        this.manga.id,
        coverRelation.attributes.fileName,
        "512"
      );
    } else {
      this._mangaService
        .getCoverArtById(coverRelation.id)
        .subscribe((coverArt) => {
          if (coverArt?.attributes?.fileName) {
            this.coverUrl = this._mangaService.getCoverUrl(
              this.manga!.id,
              coverArt.attributes.fileName,
              "512"
            );
          } else {
            this.coverUrl = this._fallbackCover;
          }
        });
    }
  }

  private _checkFavoriteStatus(): void {
    if (this.manga) {
      this.isFavorite = this._favoritesService.isFavorite(this.manga.id);
    }
  }

  private _loadChapters(): void {
    if (!this.manga) return;

    this.loadingChapters = true;
    this._mangaService
      .getChaptersByManga(this.manga.id, {
        limit: 100,
        order: { chapter: "asc" },
        translatedLanguage: [this.selectedLanguage!],
      })
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (response) => {
          if (response.result === "ok") {
            this.chapters = response.data;
          }
          this.loadingChapters = false;
        },
        error: (error) => {
          console.error("Erro ao carregar capítulos:", error);
          this.loadingChapters = false;
        },
      });
  }

  getTitle(): string {
    if (!this.manga) return "";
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
    if (!this.manga) return "";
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

  getStatusText(): string {
    if (!this.manga) return "";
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
    if (!this.manga) return "";
    const status = this.manga.attributes.status;
    const baseClasses = "px-2.5 py-0.5 text-xs font-medium rounded border";

    switch (status) {
      case "ongoing":
        return `${baseClasses} bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400`;
      case "completed":
        return `${baseClasses} bg-sky-500/10 border-sky-500/25 text-sky-700 dark:text-sky-400`;
      case "hiatus":
        return `${baseClasses} bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-400`;
      case "cancelled":
        return `${baseClasses} bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-400`;
      default:
        return `${baseClasses} bg-paper-raised dark:bg-ink-raised border-black/[0.08] dark:border-white/[0.08] text-paper-secondary dark:text-ink-secondary`;
    }
  }

  getContentRating(): string {
    if (!this.manga) return "";
    const rating = this.manga.attributes.contentRating;
    const ratingMap: { [key: string]: string } = {
      safe: "Livre",
      suggestive: "Sugestivo",
      erotica: "Erótico",
      pornographic: "Adulto",
    };
    return ratingMap[rating] || rating;
  }

  getTagName(tag: any): string {
    return (
      tag.attributes.name["en"] ||
      tag.attributes.name["pt-br"] ||
      Object.values(tag.attributes.name)[0] ||
      ""
    );
  }

  getAuthors(): string[] {
    if (!this.manga) return [];
    return this.manga.relationships
      .filter((rel) => rel.type === "author" || rel.type === "artist")
      .map((rel) => rel.attributes?.name)
      .filter((name) => name);
  }

  getChapterDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString("pt-BR");
  }

  getLanguageName(code: string): string {
    const languages: { [key: string]: string } = {
      "pt-br": "Português",
      en: "Inglês",
      es: "Espanhol",
      fr: "Francês",
      ja: "Japonês",
    };
    return languages[code] || code.toUpperCase();
  }

  get filteredChapters(): Chapter[] {
    if (!this.selectedLanguage) return this.chapters;
    return this.chapters.filter(
      (chapter) =>
        chapter.attributes.translatedLanguage === this.selectedLanguage
    );
  }

  get availableLanguages(): string[] {
    const langs = new Set(
      this.chapters.map((ch) => ch.attributes.translatedLanguage)
    );
    return Array.from(langs);
  }

  toggleFavorite(): void {
    if (!this.manga) return;

    if (this.isFavorite) {
      this._favoritesService.removeFromFavorites(this.manga.id);
    } else {
      this._favoritesService.addToFavorites(this.manga, this.coverUrl);
    }

    this.isFavorite = !this.isFavorite;
  }

  startReading(): void {
    if (this.chapters.length > 0) {
      this.readChapter(this.chapters[0].id);
    }
  }

  readChapter(chapterId: string): void {
    this._router.navigate(["/chapter", chapterId]);
  }

  retry(): void {
    this.ngOnInit();
  }

  trackByTagId(index: number, tag: any): string {
    return tag.id;
  }

  trackByChapterId(index: number, chapter: Chapter): string {
    return chapter.id;
  }
}
