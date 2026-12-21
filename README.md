# Offline Character Sheets

A simple D&D 5e-style character sheet that runs entirely in your browser. There is nothing to install, no account, no server and no internet connection needed. Your characters are saved on your own device.

Built with plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Use it

**Online (GitHub Pages):** open the published page for this repository (see *Publish it* below).

**Offline:** download or clone this repository and double-click `index.html`. It works straight from the file system. Keep the `sheet-files` folder next to `index.html`.

## Features

- Characters: multiple characters, multiclassing with a combined Character Level, race, class levels, proficiency bonus
- Scores, saves and skills: ability modifiers with steppers, saving throws, skills (half / proficient / expertise), passive scores. Click a bonus to roll it
- Health: hit-die based max HP, temp HP, HP bar, damage / heal, resistances, vulnerabilities, immunities
- Combat: armor class with armor rules, initiative, speeds, multiple Hit Bonus / Save DC sets
- Magic and Melee: mana and prowess pools, all 319 SRD spells (with attack / save info), custom spells and moves
- Features and abilities with uses and recharge, linked to Custom Content
- Inventory with magic items, attunement and charges, plus Money (standard and custom currencies)
- Familiars and companions with stat blocks
- Conditions, exhaustion, death saves, inspiration, short and long rests
- Dice roller with advantage / disadvantage, keep-highest / lowest and a results history
- Notes (General, World, Character, Background)
- Theme settings: dark / light, page and tab colors; collapsible and movable tabs
- Backups: export and import characters as files

## Where is my data stored?

In your browser's `localStorage`, on the device and browser you use. Nothing is uploaded anywhere. Clearing the browser's site data deletes your characters, so use **Save backup of this sheet** (or **Back up all characters** on the character list) now and then. Different browsers, and the file version versus the GitHub Pages version, each keep their own separate data. Use export and import to move characters between them.

## Publish it (GitHub Pages)

1. Create a new repository on GitHub and upload everything in this folder (keep `index.html` at the top level).
2. In the repository, go to **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the `main` branch and the `/ (root)` folder, then save.
4. After a minute your sheet is live at `https://<your-username>.github.io/<repository-name>/`.

## Project layout

```
index.html              page shell
sheet-files/
  app.js                the application
  style.css             styles
  theme.js              theme and color handling
  spells.js             SRD spell data
  fonts.css             embedded Inter font (base64)
LICENSE                 MIT
THIRD_PARTY_NOTICES.md  SRD 5.1 and font licenses
```

## Customizing

- Spells: edit `sheet-files/spells.js`, or add your own on the in-app **Custom Content** page.
- Colors and fonts: `sheet-files/style.css` and `sheet-files/theme.js`.

## License

The code is MIT licensed (see `LICENSE`). Spell text is from the SRD 5.1 under CC BY 4.0 and the font is under the SIL OFL; see `THIRD_PARTY_NOTICES.md`.
