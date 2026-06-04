# Contributing

Thank you for your interest in Repo Safety Checker.

## Good first contributions

- Add a new risky filename rule
- Improve README examples
- Add tests for secret-like patterns
- Improve beginner-friendly warning messages
- Add translations

## Local development

```bash
npm install
npm test
node src/index.js .
```

## Pull request checklist

- Keep the project dependency-free unless a dependency is clearly necessary
- Add or update tests
- Avoid including real secrets in fixtures or examples
- Explain the user-facing impact of the change
