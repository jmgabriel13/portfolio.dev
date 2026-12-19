# Portfolio V1

Static portfolio for JM Gabriel, a software engineer focused on C#/.NET backend development, Azure, and fintech. The site presents selected projects, professional experience, and a public résumé.

[Live site](https://jmgabriel13.github.io/portfolio.dev/) · [Public résumé](https://jmgabriel13.github.io/portfolio.dev/assets/cv/JMCV.pdf) · [Production source](https://github.com/jmgabriel13/portfolio.dev/tree/feat/portfolio-redesign)

## Branches

| Branch | Purpose |
| --- | --- |
| `dev` | GitHub's default branch. Its site files are an earlier implementation. |
| `feat/portfolio-redesign` | Portfolio V1 production source. The architecture and checks below refer to this branch. |

## Architecture

The production site uses HTML, CSS, and browser JavaScript. Local preview requires no package install or application build. GitHub Pages handles the hosted build.

| Path | Purpose |
| --- | --- |
| `index.html` | Page content, semantic navigation, native project disclosures, and metadata |
| `assets/css/style.css` | Responsive layout, typography, focus indicators, and motion styles |
| `assets/js/script.js` | Mobile navigation, sticky résumé link, and optional entrance motion |
| `assets/js/analytics.js` | Separate, disabled analytics integration with an allowlisted event contract |
| `assets/images/` | Public site imagery |
| `assets/cv/JMCV.pdf` | Public résumé at a stable URL |
| `workflow-kit/` | [Public AI engineering workflow examples](https://jmgabriel13.github.io/portfolio.dev/workflow-kit/) |

Core content and native disclosures work with JavaScript off. The enhanced mobile menu supports keyboard navigation and Escape, and optional motion respects reduced-motion preferences. Relative paths support the `/portfolio.dev/` hosting path. Google Fonts are optional and have system fallbacks. Contact links open an email client.

## Development and testing

Use the production-source branch as the baseline for changes intended for the live site. To preview that version in a local checkout, open `index.html` directly or serve the repository root with a static file server.

```sh
node --check assets/js/script.js
node --check assets/js/analytics.js
```

1. Preview desktop and mobile widths, including 320 px. Check for overflow and verify keyboard focus, menu dismissal, section navigation, and project disclosures.
2. Check the hero, sticky-header, and Experience résumé links. Verify that each opens `assets/cv/JMCV.pdf`, and that the sticky link appears once the hero link scrolls out of view.
3. Repeat core checks with JavaScript off and reduced motion enabled. Confirm that production configuration is disabled and that the browser makes zero collector requests.
4. Maintainers with the local harness can run `node --test _tests/analytics.cjs` with Node.js, Playwright, and Chrome. Set `PORTFOLIO_PLAYWRIGHT` to the Playwright package directory if it is outside Node's module lookup path. The 38-test harness is excluded from the public checkout and intercepts or mocks provider traffic. The markup comparison uses a historical baseline. When deliberately changing text, check the exact diff and update the expected text in the local harness before interpreting that assertion.

## Deployment

GitHub Pages publishes the root of `feat/portfolio-redesign` through the `pages-build-deployment` workflow. A push to that branch can update the live site.

1. Verify the branch, preview the changes, and review the exact staged file list.
2. After an approved push, confirm that the Pages workflow succeeded for the release commit. Inspect the generated artifact for the expected files and excluded material.
3. Verify the live site and résumé links. For a résumé replacement, compare the hosted PDF's SHA-256 with the approved file. Check the disabled analytics setting and browser network activity on the deployed site.

## Privacy and release safeguards

Analytics ships disabled with `enabled: false` and `provider: 'none'`. URL parameters, fragments, and browser storage cannot enable it. Local provider tests isolate requests from the real collector. Treat any production activation as a separate change.

Publish only approved public files. Keep résumé authoring sources, recruiter exports, local tests, configuration secrets, and development evidence outside the published inventory. For a public PDF replacement, check the visible text, extraction, links, and metadata before release. The site's [Privacy & Analytics disclosure](https://jmgabriel13.github.io/portfolio.dev/#privacy) describes the visitor preference and the dormant integration.
