# dsh-api-contract · JOJO&Adam

An API contract studio for DeepSeek Harness: discuss the interface, get a contract you can actually implement; before changing it, the agent tells you whether the change breaks existing clients.

Not “let the AI write an API doc” — it turns interface decisions into a reviewable process: contract first → machine-checkable → the same ruler for every change.

## Install

```bash
dsh plugin --profile web add @jojonadam/dsh-api-contract
dsh plugin --profile desktop add @jojonadam/dsh-api-contract
```

## What's inside (7 skills)

Routing (`api-contract-studio`) + contract SOP + OpenAPI authoring + breaking-change review + error contract + versioning & deprecation + documentation examples.

## Boundaries

- Covers the interface layer only; no framework or implementation choices.
- Judgements are based on the contract files you provide; if none exists, it builds one first.
- Does not generate production server code.

## License

MIT · JOJO & Adam · <https://jojo-adam.com>
