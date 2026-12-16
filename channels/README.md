# Channels

One file per channel. See "Channels" in `BUILD_SPEC.md` for what each setting does and how to add one.

**tech.json** describes the tech channel to the bot. Mitch, the looks and the captions are in its house film (`videos/_house`), not here.

**sports.json**, the parts to fill in:
- `stats.api`: `name` (shown as the source), `base_url` (https), and how the key is sent (`key_header`, `key_prefix`). The key itself goes in `.env`, under the name in `key_env`. Leave `base_url` empty to use only files.
- `sponsor.sponsors`: one entry per sponsor, like `"acme": {"name": "Acme", "logo": null, "line": "Sponsored by", "disclosure": null}`. `logo` is the path of a PNG in this repo. With `disclosure` null, the general text above it is used.
- `end_card`: `{"lines": ["Follow for more"], "seconds": 1.2}`, or null for none.
