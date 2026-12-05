# Brief: Longest sentence report

## Problem

The writing standard caps a sentence at 25 words. A writer has no quick way to find the longest sentence in one file.

## User story

As a writer, I run one script on a Markdown file, so that I see its longest sentence and its word count.

## Acceptance criteria

- The script `ravintio-zero/scripts/longest-sentence.mjs` takes one file path and prints the word count and the text of the longest sentence.
- A sentence ends at a full stop, a question mark, or a line break that follows a blank line.
- A missing file exits 1 and prints a message on stderr.
- The script uses no package and no network.
