# solution/

Put the exported solution here (Build Guide, step 10).

1. Export the **Community Support Intake** solution as **Unmanaged** and again as **Managed**.
2. Unzip the unmanaged file into `solution/unmanaged/` so the XML, the web resource and the flow definitions are readable in source control.
3. Keep the managed zip in `solution/managed/` as the deployable artifact.

Nothing in an exported solution contains passwords or tokens. Flows are exported with connection references (names only), not connections.
