import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";

@Component({
  selector: "app-footer",
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer
      class="bg-paper-card dark:bg-ink-deep border-t border-black/[0.08] dark:border-white/[0.08]"
    >
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div
          class="flex flex-col sm:flex-row justify-between items-center gap-2"
        >
          <div
            class="text-paper-muted dark:text-ink-muted text-xs"
            i18n="@@footer.copyright"
          >
            © {{ currentYear }} Manga Reader. All rights reserved.
          </div>
          <nav class="flex items-center gap-4">
            <a
              href="https://github.com/mrhugohenrique/"
              target="_blank"
              rel="noopener"
              class="text-paper-secondary dark:text-ink-secondary hover:text-paper-text dark:hover:text-ink-text text-xs transition-colors duration-150"
              i18n="@@footer.github"
              >GitHub - Hugo Henrique</a
            >
          </nav>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  currentYear: number = new Date().getFullYear();
}
