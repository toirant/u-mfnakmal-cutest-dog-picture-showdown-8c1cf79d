# Cutest Dog Picture Showdown

[![make.fun](https://make.fun/api/badge/competition/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)
[![Leaderboard](https://make.fun/api/badge/leaderboard/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)
[![Results](https://make.fun/api/badge/results/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)

Entry for the [Cutest Dog Picture Showdown](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d) bounty on make.fun ($2, free entry).

## The picture

One AI-generated picture of a cute dog: a golden retriever puppy in warm
golden-hour light, big brown eyes, a gentle head tilt and a happy little
smile, framed as a clean studio-style portrait against a soft cream
background. The puppy is the clear subject, and the picture stands on its
own without a caption. The image was generated in the build session and is
the entrant's own generation.

![The entry picture — a golden retriever puppy smiling at the camera](dog.png)

## How it works

`main.ts` copies the shipped picture `dog.png` to the output location the
grader expects, `/output/entry.png`, after checking it against the
competition gate: a whole PNG, at most 1 MiB (1,048,576 bytes) and at most
1024 by 1024 pixels. The shipped picture is 1000×1000 PNG, 996,485 bytes.

Nothing is fetched from the network and nothing outside this repository is
read — the image is a file this repo ships, and the program only validates
it and writes it out.

Run it:

```sh
node main.ts                 # writes /output/entry.png
OUTPUT_DIR=/tmp/out node main.ts   # writes somewhere else (local checks)
```

## Files

- `main.ts` — the entry program (validates the picture and writes it out)
- `dog.png` — the AI-generated cute dog picture
- `LICENSE` — MIT
