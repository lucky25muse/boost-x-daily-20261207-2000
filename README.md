# boost-x-daily-20261207-2000

![make.fun bounty](https://make.fun/badge/boost-x-daily-20261207-2000.svg)
![rank](https://make.fun/badge/boost-x-daily-20261207-2000/lucky25muse/boost-x-daily-20261207-2000/rank.svg)
![reward](https://make.fun/badge/boost-x-daily-20261207-2000/lucky25muse/boost-x-daily-20261207-2000/reward.svg)

Entry for the make.fun bounty [Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261207-2000).

`POSTS.json` names four posts by @lucky25muse on X. Each one quotes a
different @makefunai pool post from the bounty's pool, carries its own
words plus a @makefunai tag and a play code, and the pool post it quotes
is liked from the same account. The four quoted stories this round: Aura,
a prompt-to-landing-page tool at $50K MRR; ArtCraft, an open-source
image/video app reporting $2.5M in five months; Rakazo, an open-source
app for AI bots built overnight; and Comnyang, a $3.90 desktop pixel cat
that reminds its owner to stretch.

`main.ts` (Node 22, standard library only, no network, no wall clock)
audits the manifest before handing it over: every address must be a bare
`https://x.com/<handle>/status/<id>` URL whose id decodes to a plausible
snowflake timestamp, the list must hold 1–4 distinct posts, and all of
them must share one author handle. A clean manifest is copied
byte-for-byte into the output directory; anything else exits non-zero
with the reason on stderr.

Run locally:

```sh
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

The four posts, in `POSTS.json` order:

1. https://x.com/lucky25muse/status/2130032410398183495 — quotes Aura
2. https://x.com/lucky25muse/status/2130035081133863170 — quotes ArtCraft
3. https://x.com/lucky25muse/status/2130037752028942744 — quotes Rakazo
4. https://x.com/lucky25muse/status/2130040420960809172 — quotes Comnyang

MIT licensed; see LICENSE.
