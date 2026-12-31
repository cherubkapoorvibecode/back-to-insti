# Security and privacy

Do not post credentials, private notes, contact details or pictures of people in a public issue. Use **Security → Report a vulnerability** on the repository if that option is available. Otherwise ask the maintainer for a private channel through [the creator’s site](https://cherubkapoor.com), without including the sensitive details. A public issue requesting a private contact can also omit all details.

Include the affected revision, browser, a minimal reproduction with synthetic data and likely impact. Test on a local copy. Do not probe production services, view anyone else’s reports or send real personal data.

The source edition serves `public/` and one optional same-origin group chat endpoint on loopback. Keep it local. The chat database uses memory only. Use synthetic data. Keep group codes, session tokens and chat histories out of reports and screenshots. See [chat data and limits](CAMPUS-LIFE.md#data-and-limits).

The feedback form only saves local files. It has no accounts, uploader or inbox. Notes and optional pictures are exported to the device. Treat them as private. Browser storage can persist after closing a tab. File names and metadata are stripped when re-encoding a picture, but its visible contents remain.

Maintainers should review staged paths and history, verify dependency and asset provenance and run the tests before a release. Remove sensitive data from distribution, rotate any affected credentials through the owner and preserve private incident details outside Git.
