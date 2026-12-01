---
name: install-plugin
description: "Install the packaged intranet edition of dsh-skill-bundle and select a local boxes directory."
---

Use the internal collection's offline installer and select the pinned package
`@lihuu/dsh-skill-bundle`. Its published JavaScript and default skill boxes
are already included. Obtain the package and its dependencies from the approved
offline distribution.

After the profile reloads, look for the `dsh-skill-bundle-guides` skill. Call
`skill_browse` on that box to list its child skills.

To use a team's own boxes, configure the plugin's `boxesDir` with the absolute
path of the local directory. Give each root and each child a `SKILL.md`. Keep
the bundle ID and name when overriding its Cordis configuration.
