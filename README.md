# Starred Issues for Paperclip

Save issues per user with the **Star issue** button and open **View starred** from the issue.

Follow [Local development](#local-development) to test this checkout.

- npm: [`@robertdevore/paperclip-plugin-starred-issues`](https://www.npmjs.com/package/@robertdevore/paperclip-plugin-starred-issues)
- Source and releases: [github.com/robertdevore/paperclip-starred-issues](https://github.com/robertdevore/paperclip-starred-issues)
- Repository version `v0.1.3`

## Requirements

- Paperclip with external plugin support.
- Node.js 24.11 or newer for the checked Paperclip host.

### Current Paperclip compatibility

For quick access, Paperclip already lets you pin a recent task in the coordinator sidebar. Use this plugin for a separate, personal starred list. Pins and stars are independent.

Upstream Paperclip at `820014bd` rejects the published 0.1.2 manifest’s `issueHeaderAction`. The SDK also lacks the `IssuesList` filter for `issueIds`. This build uses an issue toolbar button and the board’s issue summaries endpoint in batches of 50. It preserves star order and omits inaccessible issues. Native list controls are unavailable. Authenticated users have separate stars. A local trusted board shares its local identity.

## How it works

- Open an issue and select **Star issue**.
- Open **View starred** or use **Starred** on hosts with plugin sidebar links to see your starred issues.
- Select an issue to reopen it.
- Select the star button again to remove an issue from Starred.

The plugin stores only `(user_id, issue_id, created_at)` in its own `issue_stars` table. Duplicate stars are prevented by the composite primary key, and stars are removed automatically when an issue is deleted.

## Local development

Clone the public repository when developing or testing changes locally:

```bash
git clone https://github.com/robertdevore/paperclip-starred-issues.git
cd paperclip-starred-issues
pnpm install
pnpm typecheck
pnpm test
pnpm build
paperclipai plugin install "$PWD"
pnpm dev
```

Paperclip watches the local plugin’s built `dist/` files while `pnpm dev` is running. The repository uses the published `@paperclipai/plugin-sdk`, so a fresh clone does not require a local Paperclip checkout or ignored SDK snapshot.

## Release maintenance

The npm package and GitHub repository are both public. Maintainers can publish a new release with:

```bash
npm version patch   # or minor / major
pnpm typecheck
pnpm test
pnpm build
npm pack --dry-run
git push origin main --follow-tags
npm publish --access public
gh release create vX.Y.Z --title "vX.Y.Z" --generate-notes
```

Verify the published package and release:

```bash
npm view @robertdevore/paperclip-plugin-starred-issues version
paperclipai plugin install @robertdevore/paperclip-plugin-starred-issues
paperclipai plugin inspect robertdevore.paperclip-plugin-starred-issues
```

The package tarball contains only the built plugin, migration, README, license, and package metadata. Source, tests, development SDK snapshots, and lockfiles are not included.

## License

MIT
