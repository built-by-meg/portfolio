# Portfolio: Meg Garland

Personal portfolio site. The first project is an interactive case study, **Evaluating voice AI agents for healthcare**. It tests my eval philosophy, built on evals for AI recommendations that drive product-led growth, on a new use case — voice agents that answer patient calls.

Visitors can read four synthetic patient calls, guess whether each call should pass, run the eval, and see every checkpoint, score and reason.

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
| `src/data/content.ts` | **All the words on the site.** Edit your POV, call labels and score reasons here. |
| `src/data/sim-*.json` | The four simulated calls, with transcripts, checkpoints and the answer key |
| `src/components/Lab.tsx` | The interactive eval lab: transcript, run the eval, results |
| `src/components/Sections.tsx` | Nav, hero, POV cards, results strip, footer |
| `src/components/reactbits/` | Animation components from [React Bits](https://reactbits.dev) (MIT + Commons Clause) |

The simulation files come from the case study folder. After editing them there, run `npm run sync-data` to copy them in.

## Notes

- All calls, names and data are synthetic.
- `package.json` overrides `rollup` with `@rollup/wasm-node`, because Windows Smart App Control blocks Rollup's native binary on this machine. The WebAssembly build behaves the same, just a bit slower.
