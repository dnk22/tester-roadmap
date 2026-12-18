undefined
### Private environment files and future PROD

[CONTENT-PUBLISH-ENV-01](content-publish-environments.md) adds CLI-only configuration and supersedes the earlier no-PROD-target limit only for the coordinated manual command, not question-only import or release authority. From `website/`:

```sh
cp .env.publication.dev.example .env.publication.dev.local
# Fill the ignored file with the exact DEV Session Pooler URL, host and absolute CA path.
pnpm content:publish --target dev --dry-run
pnpm content:publish --target dev --expected-plan <reviewed-planFingerprint>
```

The DEV file is also used by `questions:import --target dev`. Explicit existing process environment variables take precedence over corresponding file values. Only the selected target's allowlisted variables are loaded; the separate files are ignored by Git and not frontend env files. Keep them private, never commit or print the credentials. Use the Session Pooler URL with its password percent-encoded where needed and without query options.

Future PROD coordinated content publication (PO approved source capability only; there is no PROD project yet):

```sh
cp .env.publication.prod.example .env.publication.prod.local
# After a separate PROD project is approved/provisioned, fill its verified project ref,
# Session Pooler URL, exact host and absolute CA path. Never copy DEV credentials.
git switch main
git pull --ff-only origin main
pnpm content:publish --target prod --dry-run
pnpm content:publish --target prod --expected-plan <reviewed-planFingerprint>
```

Run the PROD commands only after a separate approved release/target and compatible initialized PROD registry, migrations/API, exact main CI, matching deployed release/cutover plan, single operator and verified credentials. The reviewed fingerprint is bound to that PROD project reference. The CLI checks exact current clean main, source, tenant, host, TLS and the existing database contract; it does not itself approve a release, create a project, initialize a new registry, migrate, publish multiple modules, deploy Vercel or operate automatically. An empty/incompatible PROD target fails closed and requires separate authorized first-release initialization. Question-only import remains DEV/local.
