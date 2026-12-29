# The full gate, run before landing: the locked install and every check in package.json
[group('quality')]
q-check:
    pnpm install --frozen-lockfile
    pnpm check
