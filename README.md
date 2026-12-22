# Big Book reader

A fast, offline reader for the first 164 pages of Alcoholics Anonymous, with printed page numbers and guided trails that jump from passage to passage.

![The reader on a guided trail](docs/reader.png)

## What it does

- Shows one printed page at a time, so "turn to page 63" works.
- Follows a trail: Next jumps to the following passage and marks the exact words.
- Highlights, notes and full text search.
- Installs like an app and works offline.
- Keeps notes in the reader's own browser. There is no server, no account and no tracking.

## Try it

Needs Node 18 or later. Nothing to install or build.

```bash
node serve.mjs   # http://localhost:8080/bigbook
```

To host it, serve the `bigbook/` folder at `/bigbook` over https.

## How it is built

Plain HTML, CSS and JavaScript, no framework. The book is one JSON file that stores each paragraph with the places where printed pages turn. Trails are lists of positions in that text, so they point at the book and do not repeat it.

| File | Holds |
| --- | --- |
| `book.json` | The text and its page breaks |
| `trails.json` | The passage lists |
| `guides.json` | Suggestions for each step, written for this app |
| `app.js` | The reader |
| `sw.js` | Offline support |

## About the text

The pages here come from the early editions, which are in the public domain in the United States. That may not be true in other countries. This project is not affiliated with or approved by A.A. World Services.

Built with Claude Code.
