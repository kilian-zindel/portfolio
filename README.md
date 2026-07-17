# Portfolio

kilianzindel.dev — a single-page portfolio site, and my first React project.

Built with React 19, Vite, and Tailwind CSS 4. No router, no backend — it's one page, so I didn't reach for either.

## Why React for this

I'd shipped things in vanilla JS and Wix/Velo before this, but never React. A portfolio site is small enough to actually finish while still learning, so it doubled as the project where I picked up components, props, and JSX.

## How it's put together

All the content (project list, work history, education) lives in `src/data.js` as plain objects and arrays. The components in `src/components/` just render whatever shape of data they're given — nothing in there knows about "Symbiotic Aquaponic" or "Product Configurator" by name. Adding a job or a project is a data edit, not a JSX edit.

Work history and education started as two separate components (`Role` and `Certification`) that turned out to be the same layout with different content inside — a bullet list vs. a paragraph. Once I noticed that, I reshaped the education data to match the experience data (same `roles` array, `desc` always a list) and collapsed both into one `Timeline` / `TimelineItem` pair. Fewer moving parts, one place to fix layout bugs instead of two.

One of those bugs: I had conditional Tailwind classes built with `&&` inside a template literal —

```jsx
className={`... ${!isOnly && "ml-1 pl-8"} ...`}
```

which looks fine but isn't. `&&` returns `false` when the left side is falsy, not an empty string, and a template literal stringifies that straight into the class list. So for every single-role entry (most of the timeline), the rendered markup literally had the word `false` sitting in `class="..."`. Harmless since no CSS rule matches it, but wrong. Fixed by switching to a ternary with an explicit `""` fallback, which is what I should've used the first time.

## Running it locally

```bash
npm install
npm run dev
```

## What's next

- Real headshot / résumé link
- Probably a project or two more once the current work ones are further along
