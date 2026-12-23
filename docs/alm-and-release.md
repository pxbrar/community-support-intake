# Application lifecycle and release

## Practices

In place now: solution-based development, source control and continuous integration. Solution checker and the release workflow are set up and have not been run yet.

| Practice | How it is done here |
|---|---|
| Solution-based development | Every component sits in one unmanaged solution under the `csi` publisher. Nothing is customized in the default solution. |
| Source control | Unmanaged solution export unzipped into `solution/unmanaged/`, with the script, tests and documentation in the same Git repository. Splitting it further with `pac solution unpack` is a next step. |
| Versioning | Solution version `major.minor.build.revision`. Each export raises the revision. Git tags match the solution version. |
| Continuous integration | `ci.yml` runs a syntax check and 18 unit tests on every push and pull request. |
| Static analysis | Solution checker run on the solution before export. Findings recorded below. |
| Release | `release.yml` runs the tests again, then publishes the managed solution zip as a GitHub Release. Run it from the Actions tab. |
| Deployable artifact | Managed solution zip. Unmanaged is for development only. |

## Solution checker results

| Date | Critical | High | Medium | Low | Notes |
|---|---|---|---|---|---|
| | | | | | |

## Target pipeline

What this becomes with three environments and a service principal.

```mermaid
flowchart LR
    Dev[Development: unmanaged] -->|export + unpack| PR[Pull request]
    PR -->|unit tests, solution checker| Main[main branch]
    Main -->|pack managed| Test[Test: managed]
    Test -->|acceptance tests + approval| Prod[Production: managed]
```

1. Developer exports from development and unpacks to source (`pac solution unpack`).
2. Pull request runs unit tests and solution checker. A reviewer approves.
3. Merge packs a managed solution and imports it into test.
4. Acceptance tests run in test. A named approver releases to production.
5. Connection references and environment variables carry the settings that differ between environments, so the same package is promoted unchanged.

## Not built, and why

- **Automated import into an environment.** Needs an application registration and service principal, which a personal-email trial does not provide.
- **Environment variables.** The checklist document list is a fixed array in flow 1. It is item 4 in the backlog.

## Rollback

A managed solution upgrade can be rolled back by importing the previous managed version, or removed by deleting the managed solution. Data in custom tables is deleted with the solution, so export it first.
