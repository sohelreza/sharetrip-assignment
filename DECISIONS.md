# Candidate Decisions & Notes

## 1. State Management & Architecture

All state lives in a single custom hook, `useProducts`, co-located in `src/hooks/useProducts.ts`. I chose this over a global state manager (Redux, Zustand) because the data requirements are contained to one page — there's nothing to share across routes or deeply-nested trees. React's built-in `useState` + `useEffect` is the right tool here.

**Resilience / retry pattern:**
The API has a 20% failure rate and variable latency (0.5–2.5s). The hook implements auto-retry with exponential back-off:
- Attempt 1 fails → wait 1 s → attempt 2
- Attempt 2 fails → wait 2 s → attempt 3
- Attempt 3 fails → wait 4 s → attempt 4 (final)

On each retry the `isRetrying` flag is raised so the UI shows a non-intrusive "Retrying… (attempt X/3)" indicator. If the user already has stale data from a previous successful fetch (e.g., they changed the page and the new fetch fails), that data remains visible and dims slightly — avoiding a jarring blank screen. Only after all retries fail is the error banner surfaced with a manual "Try Again" button.

**Debounce:** Search input is debounced 400 ms before being sent to the API to avoid a cascade of requests while the user types. Both filter changes (`category`, `search`) reset pagination to page 1.

**Effect cleanup:** Each `useEffect` returns a `cancelled` flag and clears any pending retry timeout, so stale responses from unmounted or superseded requests are silently discarded.

## 2. Trade-offs and Omissions

- **No optimistic UI / cart state** — the "Add to Cart" button is purely decorative; a real implementation would need a cart store. Out of scope for this task.
- **No URL-synced state** — page/category/search are in React state only, not in the URL query string. URL sync (`useSearchParams`) would be a natural next step for shareable/bookmarkable links.
- **No virtualization** — with 12 items per page the DOM is small enough that windowing (e.g., `react-virtual`) is unnecessary.
- **No image placeholder/blur-up** — lazy loading is in place, but a low-quality image placeholder (LQIP) would improve perceived performance further.
- **Tests** — given the time-boxed nature I focused on a working implementation. I would add unit tests for `useProducts` (mock the API, assert retry behaviour) and Playwright smoke tests for the pagination flow.

## 3. AI Usage

I used **Claude (claude-sonnet-4-6 via Claude Code)** throughout this assignment:

- **Architecture planning:** asked Claude to review the boilerplate, identify what needed to be built, and propose a component/hook decomposition before writing any code.
- **Code generation:** Claude generated first drafts of all four new files (`useProducts.ts`, `ProductCard.tsx`, `SkeletonCard.tsx`, `Pagination.tsx`) and the updated `App.tsx`. I reviewed each file for correctness, TypeScript strictness, and accessibility before accepting it.
- **Retry logic:** I described the resilience requirements (auto-retry, keep stale data, manual fallback) and Claude produced the `cancelled`-flag + timeout pattern. I verified the cleanup logic myself to ensure no memory leaks.
- **This file:** Claude drafted the structure; I edited the content to accurately reflect the choices made.

All generated code was read and understood before use — not blindly copy-pasted.

## 4. Edge Cases Identified

- **Out-of-stock products** render with a "Sold Out" overlay on the image and a disabled, dimmed "Add to Cart" button. The button has `aria-label` and `disabled` so screen readers announce it correctly.
- **Empty results** (search/filter returns nothing) shows a dedicated empty-state UI rather than a blank grid.
- **Rapid filter changes** — because each effect run creates a new `cancelled` closure, only the last request's response is applied to state. Intermediate responses from superseded requests are discarded.
- **Search + category combined** — both filters are sent together in a single API call; changing either one resets the page to 1 to avoid "page 5 of 2 pages" states.
- **Page out of range after filter change** — resetting to page 1 on every filter change prevents requesting a page that no longer exists.
- **Pagination rendering** — the `getPageNumbers` helper collapses runs of pages into ellipsis nodes so the control doesn't overflow on narrow viewports with high page counts.
