# Manga Reader

A modern **Angular 20 + Tailwind CSS** web application for discovering, bookmarking, and reading manga series using the public [MangaDex API](https://api.mangadex.org/).

![App Preview](src/assets/manga-reader.gif)

## Key Features

- **Manga Catalog & Smart Search:** Browse popular titles with debounced search, status filters (`ongoing`, `completed`, `hiatus`, `cancelled`), and sorting options.
- **Manga Detail & Chapter List:** View cover art, synopsis, tags, and chapter lists in Portuguese (`pt-br`) and English (`en`).
- **Interactive Reader:** Switch between vertical and horizontal reading modes, adjust page fit (`width`, `height`, `both`, `original`), and navigate chapters with keyboard shortcuts.
- **Favorites Persistence:** Save favorite titles locally using `localStorage` via `FavoritesService`.
- **Dark Mode & Responsive UI:** Theme toggle (`ThemeService`) and mobile-friendly layout built with Tailwind CSS.

## Tech Stack

- **Framework:** Angular 20 (Standalone Components)
- **Styling:** Tailwind CSS 3
- **Reactive State:** RxJS (`debounceTime`, `distinctUntilChanged`, `switchMap`, `BehaviorSubject`)
- **Language:** TypeScript 5.8
- **Data Source:** [MangaDex API](https://api.mangadex.org/)

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation & Local Run

```bash
git clone https://github.com/mrhugohenrique/manga-reader.git
cd manga-reader
npm install
npm start
```

Open `http://localhost:4200` in your browser.

### Available Scripts

- `npm start` — Starts the local development server (`ng serve`)
- `npm run build` — Generates the production build (`ng build`)

## Project Structure

```text
src/
├── app/
│   ├── components/   # Header, Footer, MangaCard
│   ├── models/       # TypeScript interfaces for MangaDex responses
│   ├── pages/        # Home, MangaDetail, Reader, Favorites
│   └── services/     # MangaService, FavoritesService, ThemeService
├── assets/           # Static assets and preview GIF
└── styles.css        # Global styles and Tailwind configuration
```

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## Author

**Hugo Henrique**
- GitHub: [@mrhugohenrique](https://github.com/mrhugohenrique)
- LinkedIn: [linkedin.com/in/mrhugohenrique](https://www.linkedin.com/in/mrhugohenrique/)
