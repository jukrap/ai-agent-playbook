# Project instructions

[Templates](../README.md) · [Korean](../../translations/ko/templates/agents/README.ko.md)

Once the project has a `.ai-agent-playbook/CURRENT.md` file, add this paragraph to the instructions your coding agent reads.

> When a task depends on earlier work, start with `.ai-agent-playbook/CURRENT.md`. Check the linked records against the current code. Use `.ai-agent-playbook/GUIDE.md` to decide where to save new material.

Omit the last sentence if the project has no guide. Keep the project's build, test, access and publication rules. Use only the parts of the [full example](AGENTS.md) that apply to your project and adjust the paths.

If you prefer the CLI, preview the managed instruction from the project root.

```sh
aapb bootstrap --kind single --agents link --lang en --dry-run
```

Review the planned changes before applying. Avoid adding the same instruction by hand and through the CLI. [Setup options](../../docs/commands.md)
