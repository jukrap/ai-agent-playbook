# Example project · Adding a login feature

[Quick start](../../docs/quick-start.md) · [Documentation](../../docs/README.md) · [Korean](../../translations/ko/examples/continuity/README.ko.md)

This example follows a login feature from the first design discussion through a change of coding agents. It uses a fictional web application with a React frontend and a Django API. The repository includes the sample records only. The test results illustrate what to document.

| Record | What the next agent can learn |
| --- | --- |
| [Current status](login/CURRENT.md) | Where development stopped and which checks are pending |
| [Authentication decision](login/knowledge/decisions/authentication.md) | Why the team chose sessions and when to reconsider |
| [API work log](login/worklogs/2026-12/2026-12-26-login-api.md) | Changed files, test command and results |

## 1. Document the project

Start by checking how the project works. Give the agent access to the repository and [set up AAPB](../../docs/quick-start.md).

> Check the project layout, dependencies and test commands. Summarize your findings in `.ai-agent-playbook/knowledge/architecture/overview.md`. Link to existing developer guides and flag anything you couldn't verify.

In this project, the frontend lives in `frontend/` and the API in `backend/`. Both run on the same domain. That deployment detail matters when the team decides how to authenticate users.

## 2. Record a decision

Ask for a comparison before you start the implementation.

> Compare Django sessions and JWTs for this application. Consider how we deploy the frontend and API and how we manage accounts today. Leave the code unchanged.

Once the team agrees on an approach, record the outcome.

> We'll use Django sessions for the web app. Save the decision, the alternative we considered and the reasons to revisit it in `knowledge/decisions/authentication.md` under the AAPB directory.

The [decision](login/knowledge/decisions/authentication.md) applies to the web app. The team plans to review the requirements again if it adds a mobile client.

## 3. Implement and test the API

> Follow the authentication decision. Implement login and logout, then test valid credentials, an incorrect password, an unknown account and logout.

After the tests run, ask for a work log.

> Record the changed files, test command and observed results in a dated work log. Update `CURRENT.md` with the next tasks and links to the decision and log. Keep any existing team notes.

The [work log](login/worklogs/2026-12/2026-12-26-login-api.md) records 12 passing backend tests. The browser checks still need to run. The next agent can see both facts in [CURRENT.md](login/CURRENT.md) without reading the entire log.

## 4. Resume in a new chat

Open the same project with a fresh session or another agent.

> Start with `.ai-agent-playbook/CURRENT.md`. Check the linked decision and work log against the current code. Summarize what's done and what's left before editing anything.

A response based on the sample records alone might read as follows.

> The team chose Django sessions. The log reports 12 passing backend tests. The next step is to connect the login form and check session behavior in a browser. I haven't inspected the current code or rerun the tests.

If the code has changed, resolve any differences before proceeding. Once the form works, record which browser checks passed or failed. Keep the earlier API test result in its original log.

## 5. Look up a past decision

> Why did we choose sessions over JWTs? We're adding a mobile app. Check whether the original decision covers it. Don't change the implementation yet.

You can also search the records from the project root.

```sh
aapb records search --query "login" --scope working
aapb records search --query "JWT" --path knowledge/decisions
```

The mobile app triggers a review. Keep the accepted web decision in effect until the team agrees on a replacement. Link the new decision to the earlier one and state which clients it covers.

## Try the records locally

In an empty practice folder, create `.ai-agent-playbook/` and copy the **contents** of [login/](login/) into it. Keep the paths intact.

```text
.ai-agent-playbook/
├── CURRENT.md
├── knowledge/decisions/authentication.md
└── worklogs/2026-12/2026-12-26-login-api.md
```

Run `aapb records read` and `aapb records validate` from the practice folder. Try the two searches above. The second should find the authentication decision. These steps require no web application.

When switching machines or Git worktrees, make sure the new environment can access the records. Cloning a repository won't copy ignored files. See [workspaces](../../docs/workspaces.md) and [record locations](../../docs/structured-playbook-layout.md).
