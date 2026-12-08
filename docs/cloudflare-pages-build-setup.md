# Cloudflare Pages build configuration

The static runtime shell must be generated during the Cloudflare Pages build, not committed back to \`main\`. This keeps the repository's protected-branch rules intact and ensures a failed GitHub regression check cannot be bypassed by a generator bot push.

## One-time dashboard setting

Before merging the workflow change that removes the generated-file push:

1. Open Cloudflare Dashboard and select **Workers & Pages**.
2. Open the Pages project **pokepoke-dx-site**.
3. Go to **Settings → Build → Build configuration**.
4. Set **Build command** to:

   \`node scripts/generate-pages-html.mjs\`

5. Keep the existing **Build output directory** unchanged. This project serves from the repository root; do not change it to \`dist\` or another new folder.
6. Save the configuration.

Cloudflare Pages supplies \`CF_PAGES_COMMIT_SHA\` during builds. The generator uses that value in the \`pages-runtime-patches\` marker, allowing the post-deployment smoke test to verify that the exact source commit is live.

## Expected build result

The Pages build log should contain a line similar to:

\`[static Pages HTML] generated ...; applied 57/57 required patches; source commit=<40-character commit SHA>\`

A missing or failed required patch returns a non-zero exit code, so Cloudflare Pages will fail the build instead of uploading a partially patched shell.

The GitHub \`regression\` status remains the required pre-merge check. The Pages validation workflow is read-only and never writes to \`main\`; the public pack-opening and Rare Candy browser smoke tests wait for the exact Cloudflare deployment commit before testing it.
