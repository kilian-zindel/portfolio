# kilianzindel.dev

Personal portfolio site. One page, no router, no backend.

Stack: React.js 19, TypeScript, Vite, Tailwind CSS 4. Hosting: Netlify, custom domain (kilianzindel.dev).

## What it does

- Sticky nav with an underline that slides to whichever section you've scrolled to
- Project cards play a WebP frame sequence on hover, instead of shipping video
- Click-to-copy email with a toast, falling back to `mailto:` if the clipboard API is blocked
- Mobile-first layout, dark mode off `prefers-color-scheme`

## Implementation notes

- Frame sequences are pulled in with Vite's `import.meta.glob` and sorted by filename, so dropping a new numbered `.webp` into the folder is enough. No import list to maintain.
- All frames preload on mount and hover playback is gated on that finishing, so the first pass through a sequence doesn't stutter on a half-loaded image. Touch events fire the same handlers, since hover doesn't exist on a phone.
- Content (projects, jobs, education) lives in `src/data.ts` as typed objects. Components render whatever shape they're handed and none of them knows a company name, so adding a job is a data edit rather than a JSX edit.
- Work history and education were two components until I noticed they were the same layout with different content, a bullet list versus a paragraph. Reshaping the education data to match experience (same `roles` array, `desc` always a list) collapsed both into one `Timeline` / `TimelineItem`.
- Conditional Tailwind classes written as `` `${!isOnly && "ml-1 pl-8"}` `` silently render the word `false` into `class="..."`. `&&` returns `false` rather than an empty string, and the template literal stringifies it. Ternary with an explicit `""` fallback instead.

## Running it

```bash
npm install
npm run dev
```

`npm run build` typechecks before building. `npm run lint` runs oxlint.

## Status

- [x] Content, layout, and sections
- [x] TypeScript
- [ ] Mobile pass
- [ ] Meta tags for link previews
- [ ] E-commerce project card, once there are screenshots worth showing
