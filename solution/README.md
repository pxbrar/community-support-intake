# Solution

Exported from the trial environment on 23 December 2026.

| Folder | Contents |
|---|---|
| `unmanaged/` | Unmanaged export, version 1.0.0.1, unzipped so changes show up in Git. For development and source control. |
| `managed/` | Managed export, version 1.0.0.2, as a zip. This is the deployable package. |

What is inside: the Case table's custom columns and the Support Request form, the Program and Checklist Item tables, the form script as a web resource, and the model-driven app. No cloud flows yet.

To import either package, the target environment needs Dynamics 365 Customer Service installed, because the solution extends the Case table and its form.

The web resource in `unmanaged/WebResources/` is the same file as `webresources/csi_supportrequest.js`. Dataverse stores it under a generated name.
