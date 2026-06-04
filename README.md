# Repo Safety Checker

A tiny CLI that helps beginners check repositories for accidental secrets before publishing them on GitHub.

Repo Safety Checker scans a local project folder and warns about common risky files, missing safety defaults, and secret-like strings. It is intentionally small, dependency-free, and easy to audit.

## Why this exists

New open-source maintainers often publish their first repositories without realizing that local files, tokens, private keys, or databases may be included.

This tool gives a simple pre-publish safety checklist:

- risky file names such as `.env`, `.pem`, `.key`, `.sqlite`, `.db`
- secret-like text such as `API_KEY=...`, `TOKEN=...`, `SECRET=...`
- missing `README.md`
- missing `LICENSE`
- missing or incomplete `.gitignore`
- accidental `node_modules/` or build folders

It is not a replacement for GitHub secret scanning or a professional security audit. It is a beginner-friendly guardrail.

## Install

For now, run it directly from the repository:

```bash
npm install
npm test
node src/index.js .
```

After publishing to npm in the future, the goal is:

```bash
npx repo-safety-checker .
```

## Usage

Scan the current folder:

```bash
node src/index.js .
```

Scan another folder:

```bash
node src/index.js /path/to/project
```

Example output:

```text
Repo Safety Checker

[OK] README.md found
[OK] LICENSE found
[WARN] .gitignore is missing recommended entry: .env
[WARN] Risky file detected: .env
[WARN] Possible secret-like text in src/config.js: API_KEY

Result: review warnings before publishing.
```

## What it checks

### Risky files

- `.env`
- `.env.local`
- `.pem`
- `.key`
- `.p12`
- `.sqlite`
- `.db`
- `id_rsa`
- `id_ed25519`

### Secret-like text

The scanner looks for common names such as:

- `API_KEY`
- `SECRET`
- `TOKEN`
- `PASSWORD`
- `PRIVATE_KEY`

It only reports the key name and file path. It does not print the secret value.

## Roadmap

- Add more detection rules
- Add JSON output
- Add GitHub Action support
- Add safer `.gitignore` templates
- Add beginner-friendly explanations for each warning
- Add translations

## Contributing

Issues and pull requests are welcome. Please keep the project dependency-free unless a dependency is clearly necessary.

## Security

If you find a real security problem, please do not open a public issue with sensitive details. See [SECURITY.md](SECURITY.md).

## License

MIT
