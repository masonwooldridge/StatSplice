# StatSplice

[Play StatSplice](https://statsplice.com/)

StatSplice is a sports draft game I built around one decision: which stat should I use this player for? The live game offers NBA, NFL, and MLB seasons. Fill ten slots, use your one reroll when you need it, and send a friend the same draft to see if they can beat your score.

This repo is a playable excerpt, not the full production site. It uses the basketball scoring code and a version of the draft engine that runs on 72 fictional seasons. The live site uses React and Vite and is hosted on Cloudflare Pages. This demo has no dependencies.

## Run it locally

Use Node.js 22 or newer.

```sh
npm start
```

Open [localhost:4180](http://127.0.0.1:4180). Pick one stat from each offer. **Replay this run** gives you a link that restores your choices. Run `npm test` to check scoring, draft completion, and replay behavior.

## How it works

- **Scoring:** Points per game and free-throw percentage aren't directly comparable, so each slot scores against the eligible seasons for that stat. Tied values share a rank. Turnovers go the other direction, and percentage stats require a minimum number of attempts.
- **Drafts:** Each seed produces a repeatable offer order. The pool needs at least eleven distinct players with stats available in every slot, enough for ten picks and a reroll even if some players have missing stats.
- **Replays:** A replay stores the seed and actions, not the finished score. The engine checks the version and dataset fingerprint before running those actions again.

The [scoring code](src/v6-stats.js), [draft engine](src/draft-engine.js), and [tests](tests/engine.test.js) are the best places to start. The repo does not include the production datasets or artwork.
