# My Portfolio

## What does good sound like?

*Case study 01 · Evaluating voice AI agents for healthcare*

**[View the live site →](https://built-by-meg.github.io/portfolio/)**

I build evals for AI recommendations that drive product-led growth. This case study applies my eval principles to something new, voice agents answering patient calls at a medical practice.

Pick one of four calls, decide whether you'd pass it, then run the eval. You'll see the checklist that runs on every call, the full experience review, and how the grade was decided.

**The principles behind it**
- Start from the job and the surface
- Helpful, honest, harmless
- Sweat the response details AND the end-to-end UX

*A personal project. Views are my own, not my employer's. All calls, names and data are synthetic.*

## Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Where things live

| Path | What it is |
|---|---|
| `src/data/content.ts` | All the words on the site: POV cards, criteria definitions, score reasons |
| `src/data/sim-*.json` | The four calls, with transcripts, checklist items and the answer key |
| `src/components/Lab.tsx` | The eval lab: transcript, run the eval, results |
| `src/components/Sections.tsx` | Nav, hero, POV cards, footer |
| `src/theme.tsx` | Hero background, headline animation, card style |
| `src/components/reactbits/` | Animation components from [React Bits](https://reactbits.dev) (MIT + Commons Clause) |

## Notes

- `package.json` overrides `rollup` with `@rollup/wasm-node`. On Windows machines with Smart App Control, Rollup's native binary is blocked, and the WebAssembly build works the same, just a bit slower.
