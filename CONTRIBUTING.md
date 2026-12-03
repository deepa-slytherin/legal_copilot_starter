# Contributing to Legal Copilot

Thank you for contributing to this academic project.

## Team workflow

- Coordinate changes with the project team before editing shared modules.
- Keep commits focused and use descriptive commit messages.
- Do not commit secrets, generated environments, database files containing personal data, or confidential legal documents.
- Update relevant documentation when an API, feature or setup instruction changes.

## Branching

- `main` — default repository branch.
- `feature/lawyer-directory-privacy` — current integrated development branch.
- `docs/*` — documentation-only improvements.

Do not push directly to `main` unless the project owner explicitly decides to do so. Avoid force-pushing shared branches.

## Commit message examples

- `feat: add lawyer directory filters`
- `fix: enforce private history access`
- `test: cover document upload validation`
- `docs: update local setup instructions`
- `style: polish responsive dashboard layout`

## Before submitting a change

1. Run the relevant backend tests.
2. Run the frontend production build when frontend files change.
3. Review the diff for accidental secrets or unrelated edits.
4. Update the README or technical documentation if behavior changed.
5. Confirm that the change does not claim unsupported legal or AI capabilities.

## Academic integrity and accuracy

Clearly distinguish implemented features from planned work. Do not describe fictional lawyer profiles as verified professionals, keyword retrieval as LLM-generated legal advice, or extractive document summaries as legal risk assessments.
