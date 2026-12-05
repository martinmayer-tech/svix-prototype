# Brief: Slug helper

## Problem

Maintainers turn a feature title into a kebab-case slug by hand when they name a feature folder. The hand edits cause mistakes such as a double hyphen or a trailing hyphen.

## User story

As a maintainer, I run one script on a title, so that I get a clean kebab-case slug.

## Acceptance criteria

- The script `ravintio-zero/scripts/slugify.mjs` takes a title as its arguments and prints the slug.
- The slug is lower case, uses only letters, digits, and single hyphens, and has no hyphen at either end.
- A title with no letter or digit exits 1 and prints a message on stderr.
- The script uses no package and no network.
