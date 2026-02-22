# Contributing

Thanks for helping improve ai-stream-inspector. This document outlines workflow, code standards, and the pull request process.

## Project Goals

- Provide a provider-agnostic stream inspection tool
- Keep core modules small, clear, and easy to test
- Prioritize developer experience for streaming API users

## Local Setup

```bash
npm install
npm run build
npm run test
npm run typecheck
```

## Project Structure

- src/core: core inspector, stall detector, token tracker
- src/utils: logger and formatter
- src/cli: CLI entry
- src/types: public types and adapter contracts
- tests: unit tests with vitest

## Code Guidelines

- Use TypeScript strict mode
- Avoid any unless absolutely necessary
- Do not add console.log outside the centralized logger
- Core must not depend on CLI or specific providers
- Prefer small, testable functions
- Maintain ESM and Node 20+ compatibility

## Adding a Provider Adapter

Add adapters in consumer code, not in core, so core remains provider-agnostic. Adapters only need:

- name
- extractEventType(chunk)
- extractTokenUsage(chunk)

If shared helpers are needed, place them in src/utils and add tests.

## Adding New Features

- Add unit tests first when possible
- Ensure changes do not break existing APIs
- Update README when adding CLI options or behavior changes

## Running Tests

```bash
npm run test
```

## Build

```bash
npm run build
```

## Typecheck

```bash
npm run typecheck
```

## Pull Request

- Describe changes clearly
- Include verification steps you ran
- Keep changes focused and easy to review

## Bug Reports

Please include:

- Node version
- Command or scenario executed
- Error output or relevant logs
- Minimal stream example to reproduce
