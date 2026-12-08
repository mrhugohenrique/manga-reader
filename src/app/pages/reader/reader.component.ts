import { Component, OnInit, OnDestroy, HostListener } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { Subject, takeUntil, switchMap } from "rxjs";
import { MangaService } from "../../services/manga.service";
import { FavoritesService } from "../../services/favorites.service";
import { Chapter, ChapterPages } from "../../models/manga.model";
import { FormsModule } from "@angular/forms";
import { NgIconComponent, provideIcons } from "@ng-icons/core";
import {
  heroChevronLeft,
  heroChevronRight,
  heroCog6Tooth,
  heroExclamationTriangle,
} from "@ng-icons/heroicons/outline";

@Component({
  selector: "app-reader",
  standalone: true,
  imports: [CommonModule, FormsModule, NgIconComponent],
  providers: [
    provideIcons({
      heroChevronLeft,
      heroChevronRight,
      heroCog6Tooth,
      heroExclamationTriangle,
    }),
  ],
  template: `
    <div class="min-h-screen bg-ink-deep text-ink-text">
      <header
        class="fixed top-0 left-0 right-0 z-50 bg-ink-deep/95 backdrop-blur-sm border-b border-white/[0.08] transition-transform duration-200"
        [class.-translate-y-full]="!showUI"
      >
        <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-14">
            <button
              (click)="goBack()"
              class="flex items-center gap-1.5 text-sm text-ink-secondary hover:text-ink-text transition-colors duration-150"
            >
              <ng-icon name="heroChevronLeft" class="w-4 h-4"></ng-icon>
              <span>Voltar</span>
            </button>

            <div *ngIf="chapter" class="text-center">
              <h1 class="text-sm font-medium text-ink-text font-mono tabular">
                Capítulo {{ chapter.attributes.chapter || "?" }}
              </h1>
              <p *ngIf="chapter.attributes.title" class="text-xs text-ink-muted">
                {{ chapter.attributes.title }}
              </p>
            </div>

            <div class="flex items-center gap-3">
              <div
                *ngIf="pages.length > 0"
                class="font-mono text-xs tabular text-ink-muted"
              >
                {{ currentPage + 1 }} / {{ pages.length }}
              </div>

              <button
                (click)="toggleSettings()"
                class="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-ink-raised border border-white/[0.08] text-ink-secondary hover:text-ink-text transition-colors duration-150"
                aria-label="Configurações de leitura"
              >
                <ng-icon name="heroCog6Tooth" class="w-4 h-4"></ng-icon>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        *ngIf="showSettings"
        class="fixed top-16 right-4 z-40 bg-ink-card border border-white/[0.08] rounded-xl shadow-xl p-4 w-64 animate-slide-up"
      >
        <h3 class="text-sm font-medium text-ink-text mb-4">Configurações</h3>

        <div class="mb-4">
          <label class="block text-xs text-ink-secondary mb-1.5">Modo de leitura</label>
          <select
            [(ngModel)]="readingMode"
            (change)="onReadingModeChange()"
            class="w-full h-9 bg-ink-raised border border-white/[0.08] rounded-lg px-3 text-sm text-ink-text"
          >
            <option value="vertical">Vertical</option>
            <option value="horizontal">Horizontal</option>
          </select>
        </div>

        <div>
          <label class="block text-xs text-ink-secondary mb-1.5">Ajuste da página</label>
          <select
            [(ngModel)]="pageFit"
            (change)="onPageFitChange()"
            class="w-full h-9 bg-ink-raised border border-white/[0.08] rounded-lg px-3 text-sm text-ink-text"
          >
            <option value="width">Ajustar à largura</option>
            <option value="height">Ajustar à altura</option>
            <option value="both">Ajustar à tela</option>
            <option value="original">Tamanho original</option>
          </select>
        </div>
      </div>

      <div
        *ngIf="loading"
        class="flex items-center justify-center min-h-screen"
      >
        <div class="text-center">
          <div
            class="animate-spin rounded-full h-8 w-8 border-2 border-seal-500 border-t-transparent mx-auto mb-3"
          ></div>
          <p class="text-sm text-ink-secondary">Carregando capítulo</p>
        </div>
      </div>

      <div *ngIf="error" class="flex items-center justify-center min-h-screen px-4">
        <div class="text-center max-w-md bg-ink-card border border-white/[0.08] rounded-xl p-8">
          <div class="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 inline-flex items-center justify-center mb-4 text-red-400">
            <ng-icon name="heroExclamationTriangle" class="w-5 h-5"></ng-icon>
          </div>
          <h3 class="text-lg font-medium text-ink-text mb-1">Erro ao carregar capítulo</h3>
          <p class="text-sm text-ink-secondary mb-6">{{ error }}</p>
          <button (click)="retry()" class="btn-primary">
            Tentar novamente
          </button>
        </div>
      </div>

      <div
        *ngIf="!loading && !error && pages.length > 0"
        class="pt-14"
        (click)="toggleUI()"
      >
        <div *ngIf="readingMode === 'vertical'" class="max-w-4xl mx-auto">
          <div
            *ngFor="let page of pages; let i = index; trackBy: trackByPageIndex"
            class="flex justify-center mb-2"
          >
            <img
              [src]="page"
              [alt]="'Página ' + (i + 1)"
              (load)="onImageLoad(i)"
              (error)="onImageError($event, i)"
              [class]="getImageClasses()"
              class="max-w-full h-auto"
            />
          </div>
        </div>

        <div
          *ngIf="readingMode === 'horizontal'"
          class="flex items-center justify-center min-h-screen"
        >
          <img
            *ngIf="pages[currentPage]"
            [src]="pages[currentPage]"
            [alt]="'Página ' + (currentPage + 1)"
            (load)="onImageLoad(currentPage)"
            (error)="onImageError($event, currentPage)"
            [class]="getImageClasses()"
            class="max-w-full max-h-full"
          />
        </div>
      </div>

      <div
        *ngIf="readingMode === 'horizontal' && pages.length > 0"
        class="fixed inset-y-0 left-0 right-0 flex items-center justify-between pointer-events-none z-30"
      >
        <button
          *ngIf="currentPage > 0"
          (click)="previousPage($event)"
          class="ml-4 w-10 h-10 inline-flex items-center justify-center bg-ink-deep/80 hover:bg-ink-card border border-white/[0.12] rounded-lg transition-colors duration-150 pointer-events-auto"
          aria-label="Página anterior"
        >
          <ng-icon name="heroChevronLeft" class="w-5 h-5"></ng-icon>
        </button>

        <button
          *ngIf="currentPage < pages.length - 1"
          (click)="nextPage($event)"
          class="mr-4 w-10 h-10 inline-flex items-center justify-center bg-ink-deep/80 hover:bg-ink-card border border-white/[0.12] rounded-lg transition-colors duration-150 pointer-events-auto"
          aria-label="Próxima página"
        >
          <ng-icon name="heroChevronRight" class="w-5 h-5"></ng-icon>
        </button>
      </div>

      <div
        *ngIf="!showUI && pages.length > 0"
        class="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-ink-card/95 border border-white/[0.08] rounded-lg px-4 py-2"
      >
        <div class="flex items-center gap-3 font-mono text-xs tabular">
          <span>{{ currentPage + 1 }} / {{ pages.length }}</span>
          <div class="w-32 bg-ink-raised rounded-full h-1 overflow-hidden">
            <div
              class="bg-seal-500 h-1 rounded-full transition-[width] duration-200"
              [style.width.%]="((currentPage + 1) / pages.length) * 100"
            ></div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ReaderComponent implements OnInit, OnDestroy {
  private _destroy$ = new Subject<void>();

  chapter: Chapter | null = null;
  pages: string[] = [];
  currentPage = 0;
  loading = true;
  error = "";

  showUI = true;
  showSettings = false;
  readingMode: "vertical" | "horizontal" = "vertical";
  pageFit: "width" | "height" | "both" | "original" = "width";

  private _uiTimeout: any;

  constructor(
    private _route: ActivatedRoute,
    private _router: Router,
    private _mangaService: MangaService,
    private _favoritesService: FavoritesService
  ) {}

  ngOnInit(): void {
    this._loadSettings();
    this._route.params
      .pipe(
        switchMap((params) => {
          const id = params["id"];
          this.loading = true;
          this.error = "";
          return this._mangaService.getChapterPages(id);
        }),
        takeUntil(this._destroy$)
      )
      .subscribe({
        next: (chapterPages) => {
          if (chapterPages) {
            this._setupPages(chapterPages);
          } else {
            this.error = "Capítulo não encontrado ou páginas indisponíveis";
          }
          this.loading = false;
        },
        error: (error) => {
          console.error("Erro ao carregar capítulo:", error);
          this.error = "Erro ao carregar capítulo. Tente novamente";
          this.loading = false;
        },
      });

    this._setupAutoHideUI();
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
    if (this._uiTimeout) {
      clearTimeout(this._uiTimeout);
    }
  }

  private _loadSettings(): void {
    const savedMode = localStorage.getItem("manga-reader-mode");
    const savedFit = localStorage.getItem("manga-reader-fit");

    if (savedMode) {
      this.readingMode = savedMode as "vertical" | "horizontal";
    }

    if (savedFit) {
      this.pageFit = savedFit as "width" | "height" | "both" | "original";
    }
  }

  private _setupPages(chapterPages: ChapterPages): void {
    const { baseUrl, chapter } = chapterPages;
    this.pages = chapter.data.map((filename) =>
      this._mangaService.getPageUrl(baseUrl, chapter.hash, filename, false)
    );
  }

  private _setupAutoHideUI(): void {
    this._resetUITimeout();
  }

  private _resetUITimeout(): void {
    if (this._uiTimeout) {
      clearTimeout(this._uiTimeout);
    }

    this._uiTimeout = setTimeout(() => {
      this.showUI = false;
      this.showSettings = false;
    }, 3000);
  }

  @HostListener("keydown", ["$event"])
  onKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case "ArrowLeft":
        this.previousPage();
        break;
      case "ArrowRight":
        this.nextPage();
        break;
      case "Escape":
        this.goBack();
        break;
    }
  }

  @HostListener("mousemove")
  onMouseMove(): void {
    this.showUI = true;
    this._resetUITimeout();
  }

  toggleUI(): void {
    this.showUI = !this.showUI;
    if (this.showUI) {
      this._resetUITimeout();
    }
  }

  toggleSettings(): void {
    this.showSettings = !this.showSettings;
  }

  onReadingModeChange(): void {
    localStorage.setItem("manga-reader-mode", this.readingMode);
    this.currentPage = 0;
  }

  onPageFitChange(): void {
    localStorage.setItem("manga-reader-fit", this.pageFit);
  }

  getImageClasses(): string {
    const baseClasses = "transition-opacity duration-200";

    switch (this.pageFit) {
      case "width":
        return `${baseClasses} w-full h-auto`;
      case "height":
        return `${baseClasses} h-screen w-auto`;
      case "both":
        return `${baseClasses} max-w-full max-h-screen object-contain`;
      case "original":
        return baseClasses;
      default:
        return `${baseClasses} w-full h-auto`;
    }
  }

  previousPage(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    if (this.currentPage > 0) {
      this.currentPage--;
      this._updateReadingProgress();
    }
  }

  nextPage(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    if (this.currentPage < this.pages.length - 1) {
      this.currentPage++;
      this._updateReadingProgress();
    }
  }

  private _updateReadingProgress(): void {
    if (this.chapter) {
      const progress = Math.round(
        ((this.currentPage + 1) / this.pages.length) * 100
      );
    }
  }

  onImageLoad(index: number): void {}

  onImageError(event: any, index: number): void {
    console.error(`Erro ao carregar página ${index + 1}`);
    event.target.src =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='1200' viewBox='0 0 800 1200'%3E%3Crect width='800' height='1200' fill='%231c1a18'/%3E%3C/svg%3E";
  }

  goBack(): void {
    this._router.navigate(["/"]);
  }

  retry(): void {
    this.ngOnInit();
  }

  trackByPageIndex(index: number, page: string): number {
    return index;
  }
}
