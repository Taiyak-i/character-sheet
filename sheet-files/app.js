(function () {
  "use strict";

  /* ============================================================
     Constants and small helpers
     ============================================================ */
  const ABILS = ["str", "dex", "con", "int", "wis", "cha"];
  // Exhaustion has its own tracker, so it is not in this list.
  const CONDITIONS = [
    "Blinded", "Charmed", "Deafened", "Frightened", "Grappled",
    "Incapacitated", "Invisible", "Paralyzed", "Petrified", "Poisoned",
    "Prone", "Restrained", "Stunned", "Unconscious"
  ];
  const SCHOOLS = [
    "Abjuration", "Conjuration", "Divination", "Enchantment",
    "Evocation", "Illusion", "Necromancy", "Transmutation"
  ];
  const SKILLS = [
    { id: "acrobatics", name: "Acrobatics", abil: "dex" },
    { id: "animalHandling", name: "Animal Handling", abil: "wis" },
    { id: "arcana", name: "Arcana", abil: "int" },
    { id: "athletics", name: "Athletics", abil: "str" },
    { id: "deception", name: "Deception", abil: "cha" },
    { id: "history", name: "History", abil: "int" },
    { id: "insight", name: "Insight", abil: "wis" },
    { id: "intimidation", name: "Intimidation", abil: "cha" },
    { id: "investigation", name: "Investigation", abil: "int" },
    { id: "medicine", name: "Medicine", abil: "wis" },
    { id: "nature", name: "Nature", abil: "int" },
    { id: "perception", name: "Perception", abil: "wis" },
    { id: "performance", name: "Performance", abil: "cha" },
    { id: "persuasion", name: "Persuasion", abil: "cha" },
    { id: "religion", name: "Religion", abil: "int" },
    { id: "sleightOfHand", name: "Sleight of Hand", abil: "dex" },
    { id: "stealth", name: "Stealth", abil: "dex" },
    { id: "survival", name: "Survival", abil: "wis" }
  ];
  const HIT_DICE = [6, 8, 10, 12];
  // dex: "full" = add Dex modifier, "max2" = add Dex modifier up to +2, "none" = no Dex bonus.
  // plus: an extra ability modifier added (Unarmored Defense). str: minimum Str to avoid a speed penalty.
  const ARMOR = [
    { id: "none", group: "Unarmored", name: "No armor", base: 10, dex: "full" },
    { id: "mageArmor", group: "Unarmored", name: "Mage Armor spell", base: 13, dex: "full" },
    { id: "barbarian", group: "Unarmored", name: "Unarmored Defense (Barbarian)", base: 10, dex: "full", plus: "con" },
    { id: "monk", group: "Unarmored", name: "Unarmored Defense (Monk)", base: 10, dex: "full", plus: "wis" },
    { id: "padded", group: "Light armor", name: "Padded", base: 11, dex: "full", stealth: true },
    { id: "leather", group: "Light armor", name: "Leather", base: 11, dex: "full" },
    { id: "studded", group: "Light armor", name: "Studded leather", base: 12, dex: "full" },
    { id: "hide", group: "Medium armor", name: "Hide", base: 12, dex: "max2" },
    { id: "chainShirt", group: "Medium armor", name: "Chain shirt", base: 13, dex: "max2" },
    { id: "scale", group: "Medium armor", name: "Scale mail", base: 14, dex: "max2", stealth: true },
    { id: "breastplate", group: "Medium armor", name: "Breastplate", base: 14, dex: "max2" },
    { id: "halfPlate", group: "Medium armor", name: "Half plate", base: 15, dex: "max2", stealth: true },
    { id: "ringMail", group: "Heavy armor", name: "Ring mail", base: 14, dex: "none", stealth: true },
    { id: "chainMail", group: "Heavy armor", name: "Chain mail", base: 16, dex: "none", str: 13, stealth: true },
    { id: "splint", group: "Heavy armor", name: "Splint", base: 17, dex: "none", str: 15, stealth: true },
    { id: "plate", group: "Heavy armor", name: "Plate", base: 18, dex: "none", str: 15, stealth: true }
  ];
  const DICE = [4, 6, 8, 10, 12, 20, 100];
  const NOTE_KEYS = ["general", "world", "character", "background"];
  const CUSTOM_PANEL = { spells: "c-spell", moves: "c-move", abilities: "c-ability", items: "c-item" };
  const ABIL_NAMES = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };
  const PASSIVES = ["perception", "investigation", "insight"];
  // [value, label] pairs. "" means none / manual.
  const ACTIVATIONS = [["", "Passive / no action"], ["action", "Action"], ["bonus", "Bonus action"], ["reaction", "Reaction"]];
  const RECHARGES = [["", "Manual (no automatic recharge)"], ["short", "Short rest"], ["long", "Long rest"], ["dawn", "Dawn"]];
  const RECHARGE_TAG = { "": "manual", short: "short rest", long: "long rest", dawn: "dawn" };
  const RARITIES = [["", "None / mundane"], ["common", "Common"], ["uncommon", "Uncommon"], ["rare", "Rare"],
    ["veryrare", "Very rare"], ["legendary", "Legendary"], ["artifact", "Artifact"]];
  const ACT_IDS = ACTIVATIONS.map((o) => o[0]);
  const REC_IDS = RECHARGES.map((o) => o[0]);
  const RARITY_IDS = RARITIES.map((o) => o[0]);
  const SIZES = ["Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan"];
  const DMG_TYPES = ["acid", "bludgeoning", "cold", "fire", "force", "lightning", "necrotic", "piercing",
    "poison", "psychic", "radiant", "slashing", "thunder"];
  const DMG_KINDS = [["resistance", "Resistances"], ["vulnerability", "Vulnerabilities"], ["immunity", "Immunities"]];
  // The sections of a stat block that hold a list of named entries
  const COMP_LISTS = [["traits", "Traits"], ["actions", "Actions"], ["bonusActions", "Bonus Actions"],
    ["reactions", "Reactions"], ["legendary", "Legendary Actions"]];
  const COMP_TEXT = ["type", "alignment", "acNote", "hitDice", "speed", "saves", "skills", "vulnerabilities", "resistances",
    "immunities", "conditionImmunities", "senses", "languages", "cr", "xp", "pb", "legendaryNote", "notes"];
  const MAX_ATTUNE = 3;
  const KEY_CHARS = "dndlite.characters";
  const KEY_CUSTOM = "dndlite.custom";
  const KEY_UI = "dndlite.ui";

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const mod = (score) => Math.floor((score - 10) / 2);
  const fmtMod = (n) => (n >= 0 ? "+" + n : String(n));
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const levelLabel = (l) => (l === 0 ? "Cantrip" : "Level " + l);
  const moveLabel = (l) => (l === 0 ? "Standard Move" : "Level " + l);
  const moveCostLabel = (l) => (l === 0 ? "Standard Move (free)" : "Level " + l + " (" + l + " prowess)");
  // What a spell or move relies on: nothing, your Hit Bonus (attack roll) or your Save DC (target saves)
  const SAVE_OPTS = ABILS.map((a) => [a, a.toUpperCase() + " save"]);
  const USES = [["", "Neither"], ["hit", "Hit Bonus (attack roll)"], ["save", "Save DC (target makes a saving throw)"]];
  const str = (v) => String(v == null ? "" : v).trim();

  /* ============================================================
     Storage (localStorage)
     ============================================================ */
  function load(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      alert("Could not save: " + e.message);
    }
  }
  const saveChars = () => save(KEY_CHARS, characters);
  const saveCustom = () => save(KEY_CUSTOM, custom);
  const saveUi = () => save(KEY_UI, ui);

  /* ============================================================
     Character model and rules
     ============================================================ */
  function newCharacter() {
    return {
      id: uid(),
      name: "New Character",
      cls: "",
      classes: [],    // additional classes: { name, level }
      level: 1,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      manaAbility: "int",
      prowessAbility: "str",
      hitDie: 8,
      hpBonus: 0,
      hp: { current: 8, max: 8, temp: 0 },
      ac: { armor: "none", shield: false, misc: 0, override: null },
      mana: { current: 0 },
      prowess: { current: 0 },
      moves: [],      // move ids ("m:id", from Custom Content)
      spells: [],     // spell ids ("b:Name" built-in, "c:id" custom)
      features: [],   // { name, source, desc }
      inventory: [],  // { name, qty, magic, attunable, attuned, desc }
      conditions: [],
      exhaustion: 0,  // 0-6
      deathSaves: { success: [false, false, false], fail: [false, false, false] },
      skills: Object.fromEntries(SKILLS.map((s) => [s.id, { prof: false, exp: false, half: false }])),
      // Hit Bonus and Save DC come in sets, so a multiclass character can keep one per class
      bonusSets: [newBonusSet("s1", "Primary", "str", "int"), newBonusSet("s2", "Secondary", "dex", "wis")],
      useSet: {},     // which set a spell or move uses: { spellOrMoveId: setId } (first set if not listed)
      speeds: { walk: 30, fly: 0, swim: 0, climb: 0, burrow: 0, other: "" },
      inspiration: 0,
      race: "",
      initiative: { misc: 0, override: null },
      saves: Object.fromEntries(ABILS.map((a) => [a, { prof: false, misc: 0 }])),
      passive: { perception: 0, investigation: 0, insight: 0 },
      profs: { armor: "", weapons: "", tools: "", languages: "" },
      resist: { resistance: [], vulnerability: [], immunity: [] },
      companions: [],
      money: { gold: 0, silver: 0, copper: 0, custom: [] }, // custom: [{ name, amount }]
      notes: { general: "", world: "", character: "", background: "" }
    };
  }

  // Max mana = level x the MODIFIER (not the score) of the chosen ability. Never below 0.
  // Character Level = the primary class level plus the level of every additional class
  const totalLevel = (c) => c.level + c.classes.reduce((n, k) => n + k.level, 0);
  // "Fighter 3 / Wizard 2" (or just the class name when there is only one)
  // Suggestions for the "Source" box: every class on every sheet, plus a few common sources
  const sourceList = () => {
    const out = [];
    characters.forEach((c) => [c.cls].concat(c.classes.map((k) => k.name)).forEach((n) => {
      if (str(n) && !out.includes(str(n))) out.push(str(n));
    }));
    ["Racial", "Feat", "Item", "Background"].forEach((n) => { if (!out.includes(n)) out.push(n); });
    return out;
  };
  const classSummary = (c) => {
    if (!c.classes.length) return c.cls || "no class";
    return [{ name: c.cls, level: c.level }].concat(c.classes)
      .map((k) => (str(k.name) || "?") + " " + k.level).join(" / ");
  };
  const maxMana = (c) => Math.max(0, totalLevel(c) * mod(c.abilities[c.manaAbility]));
  // Prowess works exactly like mana (level x ability modifier), for martial characters.
  const maxProwess = (c) => Math.max(0, totalLevel(c) * mod(c.abilities[c.prowessAbility]));

  // Max HP: level 1 = highest hit die roll + Con; each later level = die average (rounded up) + Con.
  const hpPerLevel = (die) => Math.floor(die / 2) + 1;
  function computeMaxHp(c) {
    const con = mod(c.abilities.con);
    const first = Math.max(1, c.hitDie + con);
    const per = Math.max(1, hpPerLevel(c.hitDie) + con);
    return Math.max(1, first + (totalLevel(c) - 1) * per + c.hpBonus);
  }

  // Armor class
  const armorOf = (c) => ARMOR.find((a) => a.id === c.ac.armor) || ARMOR[0];
  function acParts(c) {
    const a = armorOf(c);
    const dm = mod(c.abilities.dex);
    const dexPart = a.dex === "none" ? 0 : a.dex === "max2" ? Math.min(dm, 2) : dm;
    const extra = a.plus ? mod(c.abilities[a.plus]) : 0;
    const shield = c.ac.shield ? 2 : 0;
    return { a, dm, dexPart, extra, shield, total: a.base + dexPart + extra + shield + c.ac.misc };
  }
  const armorClass = (c) => (c.ac.override != null ? c.ac.override : acParts(c).total);
  const armorLabel = (a) =>
    a.name + " (" + a.base + (a.dex === "full" ? " + Dex" : a.dex === "max2" ? " + Dex, max 2" : "") +
    (a.plus ? " + " + a.plus.toUpperCase() : "") + ")";

  // Proficiency bonus: +2 at levels 1-4, +3 at 5-8, +4 at 9-12, +5 at 13-16, +6 at 17-20.
  const profBonus = (c) => 2 + Math.floor((totalLevel(c) - 1) / 4);
  const skillBonus = (c, s) => {
    const k = c.skills[s.id];
    return mod(c.abilities[s.abil]) + (k.exp ? 2 * profBonus(c) : k.prof ? profBonus(c) : k.half ? Math.floor(profBonus(c) / 2) : 0);
  };
  function newBonusSet(id, name, hitAbil, dcAbil) {
    return { id, name, toHit: { ability: hitAbil, prof: true, misc: 0 }, dc: { ability: dcAbil, misc: 0 } };
  }
  const bsetOf = (c, id) => c.bonusSets.find((s) => s.id === id) || c.bonusSets[0];
  const toHitBonus = (c, st) => {
    st = st || c.bonusSets[0];
    return mod(c.abilities[st.toHit.ability]) + (st.toHit.prof ? profBonus(c) : 0) + st.toHit.misc;
  };
  const spellDc = (c, st) => {
    st = st || c.bonusSets[0];
    return 8 + profBonus(c) + mod(c.abilities[st.dc.ability]) + st.dc.misc;
  };
  const rollExpr = (b) => "1d20" + (b >= 0 ? "+" : "") + b;
  const attunedCount = (c) => c.inventory.filter((it) => it.attuned).length;

  /* ---------- Small helpers for the newer sections ---------- */
  const asObj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const optList = (list, sel) =>
    list.map((o) => `<option value="${esc(o[0])}"${o[0] === sel ? " selected" : ""}>${esc(o[1])}</option>`).join("");
  const labelOf = (list, id) => { const o = list.find((x) => x[0] === id); return o ? o[1] : ""; };

  // Initiative = Dex modifier + other bonus, unless you type your own number.
  const initiativeBonus = (c) =>
    c.initiative.override != null ? c.initiative.override : mod(c.abilities.dex) + c.initiative.misc;
  // Saving throw = ability modifier + proficiency bonus (if proficient) + other bonus.
  const saveBonus = (c, a) => mod(c.abilities[a]) + (c.saves[a].prof ? profBonus(c) : 0) + c.saves[a].misc;
  // Passive score = 10 + the skill's bonus + other bonus (use +5 / -5 for advantage / disadvantage).
  const passiveScore = (c, id) => 10 + skillBonus(c, SKILLS.find((s) => s.id === id)) + c.passive[id];

  /* ---------- Uses (abilities) and charges (items) ---------- */
  function clampUses(x, maxKey, key) {
    x[maxKey] = Math.max(0, parseInt(x[maxKey], 10) || 0);
    x[key] = clamp(parseInt(x[key], 10) || 0, 0, x[maxKey]);
  }
  function fixFeature(f) {
    const r = asObj(f);
    const max = Math.max(0, parseInt(r.maxUses, 10) || 0);
    return {
      name: str(r.name) || "Ability", source: str(r.source), desc: typeof r.desc === "string" ? r.desc : "",
      activation: ACT_IDS.includes(r.activation) ? r.activation : "",
      maxUses: max, uses: clamp(parseInt(r.uses, 10) || 0, 0, max),
      recharge: REC_IDS.includes(r.recharge) ? r.recharge : "long", regain: str(r.regain),
      from: str(r.from) // the Custom Content ability this was added from
    };
  }
  // Abilities on a sheet follow their Custom Content definition: edit it there and every sheet updates.
  // Uses left are kept (and raising the maximum grants the extra uses).
  function syncFeatures(c) {
    const before = JSON.stringify(c.features);
    c.features.forEach((f) => {
      if (!f.from) { // abilities added before links existed: match by name and source
        const m = custom.abilities.filter((a) => a.name === f.name && str(a.source) === str(f.source));
        if (m.length === 1) f.from = m[0].id;
      }
      const a = f.from && custom.abilities.find((x) => x.id === f.from);
      if (!a) return;
      const oldMax = f.maxUses, d = fixFeature(a);
      f.name = d.name; f.source = d.source; f.desc = d.desc; f.activation = d.activation;
      f.recharge = d.recharge; f.regain = d.regain; f.maxUses = d.maxUses;
      if (d.maxUses > oldMax) f.uses += d.maxUses - oldMax;
      f.uses = clamp(f.uses, 0, f.maxUses);
    });
    if (JSON.stringify(c.features) !== before) saveChars();
  }
  function fixItem(it) {
    const r = asObj(it);
    const x = Object.assign({ name: "?", qty: 1, magic: false, attunable: false, attuned: false, desc: "",
      rarity: "", maxCharges: 0, charges: 0, recharge: "dawn", regain: "" }, r);
    if (r.desc == null && typeof r.notes === "string") x.desc = r.notes; // older saves called it "notes"
    delete x.notes;
    x.rarity = RARITY_IDS.includes(x.rarity) ? x.rarity : "";
    x.recharge = REC_IDS.includes(x.recharge) ? x.recharge : "dawn";
    x.regain = str(x.regain);
    clampUses(x, "maxCharges", "charges");
    return x;
  }
  // How much comes back on a recharge: blank = everything, a number, or dice such as 1d6+1.
  function regainAmount(text, room) {
    const t = str(text);
    if (!t) return room;
    if (/^\d+$/.test(t)) return Math.min(parseInt(t, 10), room);
    const r = rollDice(t);
    return r ? clamp(r.total, 0, room) : room;
  }
  // kind "short": things that recharge on a short rest. kind "long": everything that recharges on any rest.
  function recoverCharges(c, kind) {
    const notes = [];
    const hit = (r) => (kind === "short" ? r === "short" : r === "short" || r === "long" || r === "dawn");
    const go = (x, maxKey, key) => {
      const room = x[maxKey] - x[key];
      if (x[maxKey] > 0 && room > 0 && hit(x.recharge)) {
        const n = regainAmount(x.regain, room);
        if (n > 0) { x[key] += n; notes.push(x.name + " +" + n); }
      }
    };
    c.features.forEach((f) => go(f, "maxUses", "uses"));
    c.inventory.forEach((it) => go(it, "maxCharges", "charges"));
    return notes;
  }
  const abilityTags = (a) =>
    (a.activation ? ` <span class="tag">${esc(labelOf(ACTIVATIONS, a.activation))}</span>` : "") +
    (a.maxUses > 0 ? ` <span class="tag">${a.maxUses} use${a.maxUses === 1 ? "" : "s"} · ${esc(RECHARGE_TAG[REC_IDS.includes(a.recharge) ? a.recharge : "long"])}</span>` : "");
  const itemTags = (t) =>
    (t.rarity ? ` <span class="tag">${esc(labelOf(RARITIES, t.rarity))}</span>` : "") +
    (t.maxCharges > 0 ? ` <span class="tag">${t.maxCharges} charge${t.maxCharges === 1 ? "" : "s"} · ${esc(RECHARGE_TAG[REC_IDS.includes(t.recharge) ? t.recharge : "dawn"])}</span>` : "");

  /* ---------- Familiars & companions: custom stat blocks ---------- */
  function newCompanion() {
    return {
      id: uid(), name: "New companion", size: "Small", type: "beast", alignment: "unaligned",
      ac: 12, acNote: "", hp: { current: 7, max: 7, temp: 0 }, hitDice: "", speed: "30 ft.",
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      saves: "", skills: "", vulnerabilities: "", resistances: "", immunities: "", conditionImmunities: "",
      senses: "", languages: "", cr: "0", xp: "10", pb: "+2",
      traits: [], actions: [], bonusActions: [], reactions: [], legendary: [], legendaryNote: "", notes: ""
    };
  }
  function normComp(m) {
    ABILS.forEach((a) => { m.abilities[a] = clamp(parseInt(m.abilities[a], 10) || 1, 1, 30); });
    m.ac = clamp(parseInt(m.ac, 10) || 0, 0, 99);
    m.hp.max = Math.max(0, parseInt(m.hp.max, 10) || 0);
    m.hp.current = clamp(parseInt(m.hp.current, 10) || 0, 0, m.hp.max);
    m.hp.temp = Math.max(0, parseInt(m.hp.temp, 10) || 0);
    if (!SIZES.includes(m.size)) m.size = "Medium";
  }
  function repairComp(raw) {
    const d = newCompanion(), r = asObj(raw);
    const m = { id: typeof r.id === "string" && r.id ? r.id : uid() };
    m.name = typeof r.name === "string" ? r.name : d.name;
    m.size = SIZES.includes(r.size) ? r.size : d.size;
    COMP_TEXT.forEach((k) => {
      const v = r[k];
      m[k] = typeof v === "string" ? v : typeof v === "number" ? String(v) : d[k];
    });
    m.ac = r.ac == null ? d.ac : r.ac;
    m.abilities = Object.assign({}, d.abilities, asObj(r.abilities));
    m.hp = Object.assign({}, d.hp, asObj(r.hp));
    COMP_LISTS.forEach((L) => {
      m[L[0]] = (Array.isArray(r[L[0]]) ? r[L[0]] : []).map((x) => ({
        name: typeof asObj(x).name === "string" ? x.name : "",
        desc: typeof asObj(x).desc === "string" ? x.desc : ""
      }));
    });
    normComp(m);
    return m;
  }
  const compSummary = (m) =>
    (str(m.name) || "Unnamed companion") + " — " + [m.size, m.type].filter(Boolean).join(" ") +
    " · AC " + m.ac + " · HP " + m.hp.current + "/" + m.hp.max;

  function compHtml(m, k) {
    const p = (f) => "companions." + k + "." + f;
    const txt = (f, label) => `<label>${label} <input type="text" data-path="${p(f)}" value="${esc(m[f])}"></label>`;
    const num = (f, label, min) => `<label>${label} <input class="qty" type="number" min="${min}" data-path="${p(f)}" data-type="number" value="${f.split(".").reduce((o, x) => o[x], m)}"></label>`;
    const sizeOpts = SIZES.map((s) => `<option${s === m.size ? " selected" : ""}>${s}</option>`).join("");
    const abils = ABILS.map((a) => `<div class="abil">
        <label>${a.toUpperCase()} <input type="number" min="1" max="30" data-path="${p("abilities." + a)}" data-type="number" value="${m.abilities[a]}"></label>
        <span class="mod" data-out="cmod:${k}:${a}">${fmtMod(mod(m.abilities[a]))}</span>
        <button data-act="comp-roll" data-i="${k}" data-abil="${a}">Roll</button></div>`).join("");
    const lists = COMP_LISTS.map((L) => {
      const key = L[0], title = L[1];
      const rows = m[key].map((x, j) => `<li class="item">
          <div class="row"><input type="text" class="itemname" data-path="${p(key + "." + j + ".name")}" value="${esc(x.name)}" placeholder="Name" aria-label="${title} name">
            <button data-act="comp-rm-entry" data-i="${k}" data-list="${key}" data-j="${j}">Remove</button></div>
          <textarea rows="3" data-path="${p(key + "." + j + ".desc")}" aria-label="${title} description">${esc(x.desc)}</textarea></li>`).join("");
      const intro = key === "legendary"
        ? `<textarea rows="2" data-path="${p("legendaryNote")}" placeholder="Legendary actions intro, e.g. how many it can take (optional)" aria-label="Legendary actions intro">${esc(m.legendaryNote)}</textarea>` : "";
      return `<div class="sblist"><div class="row"><strong>${title}</strong>
          <button data-act="comp-add-entry" data-i="${k}" data-list="${key}">Add</button></div>${intro}${rows ? `<ul>${rows}</ul>` : ""}</div>`;
    }).join("");
    return `<details class="comp" data-sec="comp-${esc(m.id)}"${ui["comp-" + m.id] !== false ? " open" : ""}>
      <summary><strong data-out="compSummary:${k}">${esc(compSummary(m))}</strong></summary>
      <div class="row">
        <label>Name <input type="text" class="itemname" data-path="${p("name")}" value="${esc(m.name)}"></label>
        <label>Size <select data-path="${p("size")}">${sizeOpts}</select></label>
        ${txt("type", "Type")}${txt("alignment", "Alignment")}
      </div>
      <div class="row">
        ${num("ac", "AC", 0)}${txt("acNote", "Armor")}
        ${num("hp.current", "HP", 0)}${num("hp.max", "of", 0)}${num("hp.temp", "Temp", 0)}
        ${txt("hitDice", "Hit dice")}
      </div>
      <div class="row">
        <input class="qty" type="number" min="0" id="compAmt${k}" value="1" aria-label="Amount">
        <button data-act="comp-damage" data-i="${k}">Damage</button>
        <button data-act="comp-heal" data-i="${k}">Heal</button>
        <button data-act="comp-init" data-i="${k}">Roll initiative</button>
      </div>
      <div class="abils">${abils}</div>
      <div class="grid2">
        ${txt("speed", "Speed")}${txt("saves", "Saving throws")}${txt("skills", "Skills")}
        ${txt("vulnerabilities", "Damage vulnerabilities")}${txt("resistances", "Damage resistances")}${txt("immunities", "Damage immunities")}
        ${txt("conditionImmunities", "Condition immunities")}${txt("senses", "Senses")}${txt("languages", "Languages")}
        ${txt("cr", "Challenge")}${txt("xp", "XP")}${txt("pb", "Proficiency bonus")}
      </div>
      ${lists}
      <label class="blk">Notes <textarea rows="3" data-path="${p("notes")}">${esc(m.notes)}</textarea></label>
      <p><button data-act="rm-comp" data-i="${k}">Remove this companion</button></p>
    </details>`;
  }

  // Keep all numbers in legal ranges.
  function normalize(c) {
    c.level = clamp(parseInt(c.level, 10) || 1, 1, 20);
    if (!Array.isArray(c.classes)) c.classes = [];
    c.classes.forEach((k) => {
      k.name = typeof k.name === "string" ? k.name : "";
      k.level = clamp(parseInt(k.level, 10) || 1, 1, 20);
    });
    // Character Level can't go past 20: trim the newest classes first
    let over = totalLevel(c) - 20;
    for (let i = c.classes.length - 1; i >= 0 && over > 0; i--) {
      const cut = Math.min(over, c.classes[i].level - 1);
      c.classes[i].level -= cut;
      over -= cut;
    }
    if (over > 0) c.level = Math.max(1, c.level - over);
    ABILS.forEach((a) => {
      const v = parseInt(c.abilities[a], 10);
      c.abilities[a] = clamp(isNaN(v) ? 10 : v, -10, 30); // modifiers run from -10 to +10
    });

    // Hit points come from the hit die. If max HP goes up (level up, higher Con...), current HP goes up too.
    const die = parseInt(c.hitDie, 10);
    c.hitDie = HIT_DICE.includes(die) ? die : 8;
    c.hpBonus = parseInt(c.hpBonus, 10) || 0;
    const prevMax = parseInt(c.hp.max, 10);
    let cur = parseInt(c.hp.current, 10) || 0;
    const newMax = computeMaxHp(c);
    if (!isNaN(prevMax) && newMax > prevMax && cur > 0) cur += newMax - prevMax;
    c.hp.max = newMax;
    c.hp.current = clamp(cur, 0, newMax);
    c.hp.temp = Math.max(0, parseInt(c.hp.temp, 10) || 0);

    // Armor class
    if (!ARMOR.some((a) => a.id === c.ac.armor)) c.ac.armor = "none";
    c.ac.shield = !!c.ac.shield;
    c.ac.misc = parseInt(c.ac.misc, 10) || 0;
    const ov = parseInt(c.ac.override, 10);
    c.ac.override = c.ac.override == null || c.ac.override === "" || isNaN(ov) ? null : clamp(ov, 0, 99);

    c.mana.current = clamp(parseInt(c.mana.current, 10) || 0, 0, maxMana(c));
    c.prowess.current = clamp(parseInt(c.prowess.current, 10) || 0, 0, maxProwess(c));
    c.exhaustion = clamp(parseInt(c.exhaustion, 10) || 0, 0, 6);
    c.inventory.forEach((it) => {
      it.name = str(it.name) || "Unnamed item";
      it.qty = Math.max(0, parseInt(it.qty, 10) || 0);
      if (!it.attunable) it.attuned = false;
    });
    SKILLS.forEach((s) => {
      const k = c.skills[s.id];
      if (k.exp) k.prof = true; // expertise implies proficiency
      if (k.prof) k.half = false; // half proficiency only applies when not proficient
    });
    // Hit Bonus / Save DC sets (always at least one)
    if (!Array.isArray(c.bonusSets) || !c.bonusSets.length) c.bonusSets = [newBonusSet("s1", "Primary", "str", "int")];
    c.bonusSets.forEach((st, i) => {
      st.name = str(st.name) || "Class " + (i + 1);
      if (!ABILS.includes(st.toHit.ability)) st.toHit.ability = "str";
      if (!ABILS.includes(st.dc.ability)) st.dc.ability = "int";
      st.toHit.prof = !!st.toHit.prof;
      st.toHit.misc = parseInt(st.toHit.misc, 10) || 0;
      st.dc.misc = parseInt(st.dc.misc, 10) || 0;
    });
    c.useSet = asObj(c.useSet);
    Object.keys(c.useSet).forEach((k) => { if (!c.bonusSets.some((st) => st.id === c.useSet[k])) delete c.useSet[k]; });

    // Speeds, inspiration (0-100), initiative, saving throws, passive bonuses
    ["walk", "fly", "swim", "climb", "burrow"].forEach((k) => { c.speeds[k] = Math.max(0, parseInt(c.speeds[k], 10) || 0); });
    if (typeof c.speeds.other !== "string") c.speeds.other = "";
    c.race = typeof c.race === "string" ? c.race.slice(0, 80) : "";
    c.inspiration = clamp(parseInt(c.inspiration, 10) || 0, 0, 100);
    c.initiative.misc = parseInt(c.initiative.misc, 10) || 0;
    const io = parseInt(c.initiative.override, 10);
    c.initiative.override = c.initiative.override == null || c.initiative.override === "" || isNaN(io) ? null : clamp(io, -20, 99);
    ABILS.forEach((a) => { c.saves[a].prof = !!c.saves[a].prof; c.saves[a].misc = parseInt(c.saves[a].misc, 10) || 0; });
    PASSIVES.forEach((id) => { c.passive[id] = parseInt(c.passive[id], 10) || 0; });

    // Ability uses, item charges, companions
    c.features.forEach((f) => clampUses(f, "maxUses", "uses"));
    c.inventory.forEach((it) => clampUses(it, "maxCharges", "charges"));
    c.companions.forEach(normComp);

    // Money: whole numbers, never below zero
    if (!c.money || typeof c.money !== "object") c.money = { gold: 0, silver: 0, copper: 0, custom: [] };
    ["gold", "silver", "copper"].forEach((k) => { c.money[k] = Math.max(0, parseInt(c.money[k], 10) || 0); });
    if (!Array.isArray(c.money.custom)) c.money.custom = [];
    c.money.custom.forEach((k) => {
      k.name = typeof k.name === "string" ? k.name : "";
      k.amount = Math.max(0, parseInt(k.amount, 10) || 0);
    });
  }

  // Fill in anything missing (used for saved data and imported files).
  function repair(raw) {
    const d = newCharacter();
    const r = raw && typeof raw === "object" ? raw : {};
    const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
    const c = Object.assign({}, d, r, {
      abilities: Object.assign({}, d.abilities, obj(r.abilities)),
      hp: Object.assign({}, d.hp, obj(r.hp)),
      mana: Object.assign({}, d.mana, obj(r.mana)),
      prowess: Object.assign({}, d.prowess, obj(r.prowess))
    });
    ["spells", "moves", "features", "inventory", "conditions"].forEach((k) => {
      if (!Array.isArray(c[k])) c[k] = [];
    });
    if (!c.id) c.id = uid();
    if (!ABILS.includes(c.manaAbility)) c.manaAbility = "int";
    if (!ABILS.includes(c.prowessAbility)) c.prowessAbility = "str";

    // Skills, to hit, spell DC (older saves may not have them)
    c.skills = {};
    SKILLS.forEach((s) => {
      const k = obj(r.skills)[s.id] || {};
      c.skills[s.id] = { prof: !!k.prof, exp: !!k.exp, half: !!k.half };
    });
    if (Array.isArray(r.bonusSets) && r.bonusSets.length) {
      const seen = {};
      c.bonusSets = r.bonusSets.map((x) => {
        const k = obj(x);
        let id = typeof k.id === "string" && k.id && !seen[k.id] ? k.id : "s" + uid();
        seen[id] = true;
        return {
          id, name: typeof k.name === "string" ? k.name : "",
          toHit: Object.assign({ ability: "str", prof: true, misc: 0 }, obj(k.toHit)),
          dc: Object.assign({ ability: "int", misc: 0 }, obj(k.dc))
        };
      });
    } else {
      // Older saves had one Hit Bonus and one Save DC: they become the first set, plus an empty second one
      const first = newBonusSet("s1", "Primary", "str", r.spellDc ? "int" : c.manaAbility);
      Object.assign(first.toHit, obj(r.toHit));
      Object.assign(first.dc, obj(r.spellDc));
      c.bonusSets = [first, newBonusSet("s2", "Secondary", "dex", "wis")];
    }
    c.useSet = {};
    Object.keys(obj(r.useSet)).forEach((k) => { if (typeof r.useSet[k] === "string") c.useSet[k] = r.useSet[k]; });
    delete c.toHit;
    delete c.spellDc;

    // Armor class and hit die
    c.ac = Object.assign({}, d.ac, obj(r.ac));
    const die = parseInt(r.hitDie, 10);
    c.hitDie = HIT_DICE.includes(die) ? die : 8;
    c.hpBonus = parseInt(r.hpBonus, 10) || 0;

    // Exhaustion moved out of the conditions list into its own tracker
    c.exhaustion = r.exhaustion;
    if (c.conditions.includes("Exhaustion")) {
      c.conditions = c.conditions.filter((n) => n !== "Exhaustion");
      if (!parseInt(c.exhaustion, 10)) c.exhaustion = 1;
    }
    c.conditions = c.conditions.filter((n) => CONDITIONS.includes(n));

    // Death saves: three boxes each way
    const ds = obj(r.deathSaves);
    const three = (a) => [0, 1, 2].map((i) => !!(Array.isArray(a) && a[i]));
    c.deathSaves = { success: three(ds.success), fail: three(ds.fail) };

    c.classes = (Array.isArray(r.classes) ? r.classes : []).map((x) => {
      const k = x && typeof x === "object" ? x : {};
      return { name: typeof k.name === "string" ? k.name : "", level: k.level };
    });

    // Notes: older saves had one text box; it becomes "General"
    const rn = r.notes;
    c.notes = { general: "", world: "", character: "", background: "" };
    if (typeof rn === "string") c.notes.general = rn;
    else if (rn && typeof rn === "object") {
      NOTE_KEYS.forEach((k) => { if (typeof rn[k] === "string") c.notes[k] = rn[k]; });
    }

    // Inventory (the old "notes" text becomes the description) and abilities
    c.inventory = c.inventory.map(fixItem);
    c.features = c.features.map(fixFeature);

    // Sections added later: older saves don't have them
    c.speeds = Object.assign({}, d.speeds, obj(r.speeds));
    c.initiative = Object.assign({}, d.initiative, obj(r.initiative));
    c.saves = {};
    ABILS.forEach((a) => {
      const k = obj(obj(r.saves)[a]);
      c.saves[a] = { prof: !!k.prof, misc: parseInt(k.misc, 10) || 0 };
    });
    c.passive = Object.assign({}, d.passive, obj(r.passive));
    c.profs = {};
    ["armor", "weapons", "tools", "languages"].forEach((k) => {
      const v = obj(r.profs)[k];
      c.profs[k] = typeof v === "string" ? v : "";
    });
    c.resist = {};
    ["resistance", "vulnerability", "immunity"].forEach((k) => {
      const a = obj(r.resist)[k];
      c.resist[k] = Array.isArray(a) ? a.map((v) => str(v)).filter(Boolean) : [];
    });
    c.companions = (Array.isArray(r.companions) ? r.companions : []).map(repairComp);
    c.money = {
      gold: obj(r.money).gold, silver: obj(r.money).silver, copper: obj(r.money).copper,
      custom: (Array.isArray(obj(r.money).custom) ? r.money.custom : []).map((x) => {
        const k = x && typeof x === "object" ? x : {};
        return { name: typeof k.name === "string" ? k.name : "", amount: k.amount };
      })
    };

    const oldMax = parseInt(obj(r.hp).max, 10);
    const oldCur = parseInt(obj(r.hp).current, 10);
    normalize(c);

    // Saves from before hit dice existed: keep their max HP by storing the difference as an "other" bonus
    if (r.hitDie == null && r.hpBonus == null && !isNaN(oldMax) && oldMax >= 1) {
      c.hpBonus = oldMax - computeMaxHp(c) + c.hpBonus;
      c.hp.max = oldMax;
      c.hp.current = clamp(isNaN(oldCur) ? oldMax : oldCur, 0, oldMax);
      normalize(c);
    }
    return c;
  }

  /* ============================================================
     Spell lookup
     ============================================================ */
  const allSpells = () => BUILTIN_SPELLS.concat(custom.spells);
  const findMove = (id) => custom.moves.find((m) => m.id === id);
  const moveSort = (a, b) => {
    const x = findMove(a), y = findMove(b);
    if (!x || !y) return 0;
    return x.level - y.level || x.name.localeCompare(y.name);
  };
  const findSpell = (id) => allSpells().find((s) => s.id === id);
  const spellSort = (a, b) => {
    const x = findSpell(a), y = findSpell(b);
    if (!x || !y) return 0;
    return x.level - y.level || x.name.localeCompare(y.name);
  };
  // Text for a spell or move that uses your Hit Bonus or Save DC (blank if neither)
  const useText = (c, x) => {
    const st = bsetOf(c, c.useSet[x.id]), who = c.bonusSets.length > 1 ? " \u00b7 " + st.name : "";
    return x.attack === "hit" ? "Hit Bonus " + fmtMod(toHitBonus(c, st)) + who
      : x.attack === "save" ? "Save DC " + spellDc(c, st) + " (" + String(ABILS.includes(x.save) ? x.save : "dex").toUpperCase() + " save)" + who
      : "";
  };
  // Same idea for the Custom Content lists, which don't depend on a character
  const useLabel = (x) =>
    x.attack === "hit" ? "uses Hit Bonus"
    : x.attack === "save" ? "uses Save DC (" + String(ABILS.includes(x.save) ? x.save : "dex").toUpperCase() + " save)" : "";
  // Casting time (action cost), range, components, duration
  function spellStats(s, isMove) {
    const bits = [];
    if (s.source) bits.push(`<span><b>Source:</b> ${esc(s.source)}</span>`);
    if (s.castingTime) bits.push(`<span><b>${isMove ? "Action cost" : "Casting time"}:</b> ${esc(s.castingTime)}</span>`);
    if (s.range) bits.push(`<span><b>Range:</b> ${esc(s.range)}</span>`);
    if (s.components) bits.push(`<span><b>Components:</b> ${esc(s.components)}</span>`);
    if (s.duration) bits.push(`<span><b>Duration:</b> ${esc(s.duration)}</span>`);
    return bits.join(" ");
  }

  /* ============================================================
     Dice (used by the Roll buttons)
     ============================================================ */
  function randInt(sides) {
    const cr = window.crypto;
    if (!cr || !cr.getRandomValues) return 1 + Math.floor(Math.random() * sides);
    const buf = new Uint32Array(1);
    const limit = Math.floor(4294967296 / sides) * sides; // avoid modulo bias
    do { cr.getRandomValues(buf); } while (buf[0] >= limit);
    return 1 + (buf[0] % sides);
  }

  // Supports NdS, dS, flat numbers, +/- chains, and kh/kl (keep highest/lowest).
  function rollDice(input) {
    // Spaces are fine around + and -, but "2d6 3" must not silently become "2d63".
    if (/[0-9a-z]\s+[0-9a-z]/i.test(String(input))) return null;
    const s = String(input).replace(/\s+/g, "").toLowerCase();
    if (!s) return null;
    const re = /([+-]?)(?:(\d*)d(\d+)(?:(kh|kl)(\d*))?|(\d+))/y;
    let pos = 0, total = 0;
    const parts = [];
    while (pos < s.length) {
      re.lastIndex = pos;
      const m = re.exec(s);
      if (!m) return null;
      if (pos > 0 && !m[1]) return null; // later terms need a + or -
      pos = re.lastIndex;
      const sign = m[1] === "-" ? -1 : 1;
      if (m[6] !== undefined) {
        total += sign * parseInt(m[6], 10);
        parts.push({ sign, text: m[6] });
      } else {
        const n = m[2] === "" ? 1 : parseInt(m[2], 10);
        const sides = parseInt(m[3], 10);
        if (n < 1 || n > 100 || sides < 2 || sides > 1000) return null;
        const rolls = Array.from({ length: n }, () => randInt(sides));
        let kept = rolls.map((_, i) => i);
        if (m[4]) {
          const k = m[5] === "" ? 1 : parseInt(m[5], 10);
          if (k < 1 || k > n) return null;
          kept = rolls
            .map((v, i) => [v, i])
            .sort((a, b) => (m[4] === "kh" ? b[0] - a[0] : a[0] - b[0]))
            .slice(0, k)
            .map((x) => x[1]);
        }
        total += sign * kept.reduce((t, i) => t + rolls[i], 0);
        parts.push({
          sign,
          text: "[" + rolls.map((v, i) => (kept.includes(i) ? v : "(" + v + ")")).join(", ") + "]"
        });
      }
    }
    const detail = parts
      .map((p, i) => (i === 0 ? (p.sign < 0 ? "-" : "") : p.sign < 0 ? " - " : " + ") + p.text)
      .join("");
    return { expr: s, total, detail };
  }

  // The most recent roll is shown in a bar at the top of the sheet.
  const rollLog = [];
  function doRoll(expr, label) {
    const r = rollDice(expr);
    if (!r) return;
    rollLog.unshift((label ? label + ": " : "") + r.expr + " → " + r.detail + " = " + r.total);
    if (rollLog.length > 20) rollLog.length = 20;
    renderRolls();
  }
  function renderRolls() {
    // The Dice Roller tab keeps the whole list
    const list = $("#diceResults");
    if (list) {
      list.innerHTML = rollLog.length
        ? `<ol class="rolllist">${rollLog.map((r, n) => `<li${n === 0 ? ' class="latest"' : ""}>${esc(r)}</li>`).join("")}</ol>`
        : '<p class="hint">No rolls yet. Results show up here.</p>';
    }
    const bar = $("#rollBar");
    if (!rollLog.length || view !== "sheet") { bar.hidden = true; return; }
    bar.hidden = false;
    $("#rollLatest").textContent = rollLog[0];
    $("#rollHistory").textContent = rollLog.slice(1, 5).join("   \u2022   ");
  }

  /* ============================================================
     State
     ============================================================ */
  let characters = [];
  let custom = { spells: [], moves: [], abilities: [], items: [] };
  let ui = {}; // which panels are collapsed: { panelId: false }
  let currentId = null;
  let view = "list";
  let flash = "";
  let editing = null;     // custom entry being edited: { kind, id }
  let pickedMove = "";    // last move chosen in the "add move" picker
  let pickedSpell = "";   // last spell chosen in the "add spell" picker

  const cur = () => characters.find((c) => c.id === currentId);

  // A collapsible section. Open/closed state is remembered between visits.
  // A collapsible section inside a tab (remembers whether it was left open)
  function subtab(id, title, body, cls) {
    return `<details class="lvl sub${cls ? " " + cls : ""}" data-sec="${id}"${ui[id] !== false ? " open" : ""}>
      <summary>${title}</summary><div class="sub-body">${body}</div></details>`;
  }
  function panel(id, title, body, cls) {
    const open = ui[id] !== false;
    return `<details class="panel${cls ? " " + cls : ""}" data-sec="${id}"${open ? " open" : ""}>
      <summary>${title}</summary><div class="panel-body">${body}</div></details>`;
  }

  /* ============================================================
     Rendering
     ============================================================ */
  function render() {
    if (view === "sheet" && !cur()) view = "list";
    ["list", "sheet", "custom"].forEach((v) => { $("#view-" + v).hidden = v !== view; });
    document.querySelectorAll("[data-nav]").forEach((b) => {
      const target = view === "sheet" ? "list" : view;
      b.classList.toggle("active", b.dataset.nav === target);
    });
    if (view === "list") renderList();
    else if (view === "sheet") renderSheet();
    else renderCustom();
    renderRolls();
  }

  function renderList() {
    const rows = characters
      .map((c) =>
        `<li class="item"><strong>${esc(c.name)}</strong> &mdash; ${c.race ? esc(c.race) + " " : ""}${esc(classSummary(c))}, Character Level ${totalLevel(c)}
         <button data-act="open" data-id="${c.id}">Open</button>
         <button data-act="delete" data-id="${c.id}">Delete</button></li>`)
      .join("");
    $("#view-list").innerHTML = `
      <div class="panel">
        <h2>Characters</h2>
        <p>
          <button data-act="new">New character</button>
          <button data-act="export">Back up all characters</button>
          <button data-act="import">Import backup</button>
        </p>
        ${rows ? `<ul>${rows}</ul>` : "<p>No characters yet. Create one to get started.</p>"}
        <p class="hint">Characters save automatically in this browser on this device. Use the backup buttons to keep a copy as a file.
          To back up just one character, open its sheet and use "Save backup of this sheet".</p>
      </div>`;
  }

  function renderSheet() {
    const c = cur();
    const msg = flash;
    flash = "";
    syncFeatures(c);

    const abilOpts = (sel) => ABILS.map((a) =>
      `<option value="${a}"${a === sel ? " selected" : ""}>${a.toUpperCase()}</option>`).join("");

    /* ---------- Basics (full width, top) ---------- */
    const basics = panel("basics", "Basics", `
      <div class="basics-grid"><div class="basics-main">
      <div class="row">
        <label>Name <input type="text" data-path="name" value="${esc(c.name)}"></label>
        <label>Race <input type="text" data-path="race" value="${esc(c.race)}" placeholder="e.g. Half-elf"></label>
      </div>
      <div class="classes">
        <div class="crow chead"><span>Class</span><span>Level</span><span></span></div>
        <div class="crow">
          <input type="text" data-path="cls" value="${esc(c.cls)}" aria-label="Class">
          <input type="number" min="1" max="20" data-path="level" data-type="number" value="${c.level}" aria-label="Class level">
          <span></span>
        </div>
        ${c.classes.map((k, i) => `<div class="crow">
          <input type="text" data-path="classes.${i}.name" value="${esc(k.name)}" placeholder="Type any class" aria-label="Additional class ${i + 1}">
          <input type="number" min="1" max="20" data-path="classes.${i}.level" data-type="number" value="${k.level}" aria-label="Level of additional class ${i + 1}">
          <button data-act="rm-class" data-i="${i}">Remove</button></div>`).join("")}
        <p><button data-act="add-class" title="Add another class (for multiclass characters)">Add class</button></p>
      </div>
      </div>
      <div class="basics-stats">
        <div class="statbox" title="All classes added up, max 20"><span class="statlbl">Character Level</span><strong class="statnum" data-out="totalLevel">${totalLevel(c)}</strong></div>
        <div class="statbox" title="Added to proficient rolls"><span class="statlbl">Proficiency Bonus</span><strong class="statnum" data-out="pb">${out(c, "pb")}</strong></div>
      </div>
      </div>`);

    /* ---------- Left column: skills, exhaustion & death saves, conditions ---------- */
    const skillRows = SKILLS.map((s) => {
      const k = c.skills[s.id];
      return `<tr>
        <td><input type="checkbox" title="Half proficiency" data-path="skills.${s.id}.half"${k.half ? " checked" : ""}></td>
        <td><input type="checkbox" title="Proficient" data-path="skills.${s.id}.prof"${k.prof ? " checked" : ""}></td>
        <td><input type="checkbox" title="Expertise" data-path="skills.${s.id}.exp"${k.exp ? " checked" : ""}></td>
        <td>${s.name} <small>(${s.abil.toUpperCase()})</small></td>
        <td class="bonus"><button class="rollnum" data-act="rollskill" data-skill="${s.id}" data-out="skill:${s.id}" title="Click to roll ${s.name}">${fmtMod(skillBonus(c, s))}</button></td>
      </tr>`;
    }).join("");
    const skillsP = subtab("skills",
      "Skills", `
      <table>
        <thead><tr><th title="Half proficiency">&frac12;</th><th title="Proficient">P</th><th title="Expertise">E</th><th>Skill</th><th title="Click a bonus to roll it">Bonus</th></tr></thead>
        <tbody>${skillRows}</tbody>
      </table>
      <p class="hint">&frac12; = half proficiency (adds half your proficiency bonus, rounded down). P = proficient (adds your proficiency bonus). E = expertise (adds double). Checking P or E replaces &frac12;.</p>`,
      "skills");

    const passRows = PASSIVES.map((id) => {
      const s = SKILLS.find((x) => x.id === id);
      return `<tr>
        <td>Passive ${s.name} <small>(${s.abil.toUpperCase()})</small></td>
        <td class="bonus" data-out="passive:${id}">${passiveScore(c, id)}</td>
        <td><input class="qty" type="number" data-path="passive.${id}" data-type="number" value="${c.passive[id]}" aria-label="Other bonus for passive ${s.name}"></td>
      </tr>`;
    }).join("");
    const passP = subtab("passives", "Passive Scores", `
      <table>
        <thead><tr><th>Score</th><th>Total</th><th title="Other bonus">Other</th></tr></thead>
        <tbody>${passRows}</tbody>
      </table>
      <p class="hint">10 + the skill's bonus + Other. Use +5 or -5 in Other for advantage or disadvantage.</p>`, "skills");

    const profsP = panel("profs", "Proficiencies", [
      ["armor", "Armor"], ["weapons", "Weapons"], ["tools", "Tools"], ["languages", "Languages"]
    ].map((p) => `<label class="blk">${p[1]}
        <textarea rows="2" data-path="profs.${p[0]}" aria-label="${p[1]} proficiencies">${esc(c.profs[p[0]])}</textarea></label>`).join(""));

    const saveBoxes = (kind) => [0, 1, 2].map((i) =>
      `<input type="checkbox" title="${kind === "success" ? "Success" : "Failure"} ${i + 1}" data-path="deathSaves.${kind}.${i}"${c.deathSaves[kind][i] ? " checked" : ""}>`).join(" ");
    const exhaustP = subtab("exhaust", "Exhaustion &amp; Death Saves", `
      <div class="row">
        <label>Exhaustion level
          <select data-path="exhaustion" data-type="number">${range(0, 6).map((n) =>
            `<option value="${n}"${n === c.exhaustion ? " selected" : ""}>${n}</option>`).join("")}</select>
        </label>
      </div>
      <p class="hint exnote" data-out="exhaustionNote">${esc(out(c, "exhaustionNote"))}</p>
      <div class="saves">
        <div class="row"><strong>Toward life</strong> ${saveBoxes("success")}</div>
        <div class="row"><strong>Toward death</strong> ${saveBoxes("fail")}</div>
        <p class="deathstatus" data-out="deathStatus">${esc(out(c, "deathStatus"))}</p>
        <button data-act="clear-death">Clear death saves</button>
      </div>`);

    const condBoxes = CONDITIONS.map((n) =>
      `<label class="chk"><input type="checkbox" data-cond="${esc(n)}"${c.conditions.includes(n) ? " checked" : ""}> ${esc(n)}</label>`
    ).join("");
    const condP = subtab("conditions",
      `Conditions <small>(active: <span data-out="conds">${esc(out(c, "conds"))}</span>)</small>`,
      `<div>${condBoxes}</div>`);

    /* ---------- Middle column ---------- */
    // Each ability is shown as its modifier, with arrows to raise or lower it by one (-10 to +10)
    const abilRows = ABILS.map((a) => {
      const m = mod(c.abilities[a]);
      return `
      <div class="abil">
        <strong class="abilname" title="${ABIL_NAMES[a]}">${ABIL_NAMES[a]}</strong>
        <span class="stepper">
          <button class="arrow" data-act="abil-dec" data-abil="${a}" aria-label="Lower ${ABIL_NAMES[a]} modifier"${m <= -10 ? " disabled" : ""}>&#9664;</button>
          <button class="mod big rollnum" data-act="rollabil" data-abil="${a}" data-out="mod:${a}" title="Click to roll ${ABIL_NAMES[a]} check">${fmtMod(m)}</button>
          <button class="arrow" data-act="abil-inc" data-abil="${a}" aria-label="Raise ${ABIL_NAMES[a]} modifier"${m >= 10 ? " disabled" : ""}>&#9654;</button>
        </span>
      </div>`;
    }).join("");
    const abilP = subtab("abilities", "Ability Scores", `<div class="abils">${abilRows}</div>
      <p class="hint">Use the arrows to change a modifier, from -10 to +10. Click a modifier, saving throw bonus or skill bonus to roll it.</p>`);

    const saveRows = ABILS.map((a) => `<tr>
        <td><input type="checkbox" title="Proficient" data-path="saves.${a}.prof"${c.saves[a].prof ? " checked" : ""}></td>
        <td>${ABIL_NAMES[a]}</td>
        <td class="bonus"><button class="rollnum" data-act="rollsave" data-abil="${a}" data-out="save:${a}" title="Click to roll ${ABIL_NAMES[a]} save">${fmtMod(saveBonus(c, a))}</button></td>
        <td><input class="qty" type="number" data-path="saves.${a}.misc" data-type="number" value="${c.saves[a].misc}" aria-label="Other bonus for ${ABIL_NAMES[a]} save"></td>
      </tr>`).join("");
    const savesP = subtab("saves", "Saving Throws", `
      <table>
        <thead><tr><th title="Proficient">P</th><th>Save</th><th title="Click a bonus to roll it">Bonus</th><th title="Other bonus">Other</th></tr></thead>
        <tbody>${saveRows}</tbody>
      </table>
      <p class="hint">Bonus = ability modifier + proficiency bonus (if P is checked) + Other.</p>`, "skills");

    const quickP = subtab("quick", "Initiative &amp; Speed", `
      <div class="boxes">
        <div class="box">
          <strong>Initiative</strong>
          <button class="initbtn" data-act="rollinit" title="Click to roll initiative"><span class="big" data-out="init">${out(c, "init")}</span><br>Roll</button>
          <label>Other bonus <input class="qty" type="number" data-path="initiative.misc" data-type="number" value="${c.initiative.misc}"></label>
          <label>Set by hand <input class="qty" type="number" data-path="initiative.override" data-type="optnumber" placeholder="auto" value="${c.initiative.override == null ? "" : c.initiative.override}" title="Type a number to set initiative yourself. Leave blank to calculate it."></label>
          <p class="hint" data-out="initFormula">${esc(out(c, "initFormula"))}</p>
        </div>
        <div class="box">
          <strong>Speed (feet)</strong>
          <div class="speedgrid">
            ${["walk", "fly", "swim", "climb", "burrow"].map((k) =>
              `<label>${k[0].toUpperCase() + k.slice(1)} <input type="number" min="0" step="5" data-path="speeds.${k}" data-type="number" value="${c.speeds[k]}"></label>`).join("")}
          </div>
          <label class="blk">Other <input type="text" data-path="speeds.other" value="${esc(c.speeds.other)}" placeholder="e.g. hover, 20 ft. glide"></label>
        </div>
      </div>`);

    const dmgBlock = (k) => {
      const chips = c.resist[k[0]].map((t, i) =>
        `<span class="chip tag">${esc(t)} <button class="chipx" data-act="rm-dmg" data-kind="${k[0]}" data-i="${i}" aria-label="Remove ${esc(t)}">&times;</button></span>`).join(" ");
      return `<div class="dmg"><strong>${k[1]}:</strong> ${chips || '<span class="hint">none</span>'}
        <form data-form="dmg" data-kind="${k[0]}"><input type="text" name="type" list="dmgTypes" placeholder="e.g. fire" aria-label="Add to ${k[1]}"><button type="submit">Add</button></form></div>`;
    };
    const healthP = panel("health", "Health", `
      <div class="healthgrid">
        <div>
          <div class="hpwrap">
            <div class="hpbar" id="hpBar" role="img" aria-label="Hit points">
              <div class="hpcur" id="hpCur"></div><div class="hptemp" id="hpTemp"></div>
            </div>
            <div class="hptext" data-out="hpText">${esc(out(c, "hpText"))}</div>
          </div>
          <div class="row">
            <label>Hit die
              <select data-path="hitDie" data-type="number">${HIT_DICE.map((n) =>
                `<option value="${n}"${n === c.hitDie ? " selected" : ""}>d${n}</option>`).join("")}</select>
            </label>
            <label>Other max HP <input class="qty" type="number" data-path="hpBonus" data-type="number" value="${c.hpBonus}" title="Extra max HP, e.g. from a feat or item (can be negative)"></label>
          </div>
          <div class="row">
            <label>Current <input class="qty" type="number" min="0" data-path="hp.current" data-type="number" value="${c.hp.current}"></label>
            <label>Temp <input class="qty" type="number" min="0" data-path="hp.temp" data-type="number" value="${c.hp.temp}"></label>
          </div>
          <p class="hint" data-out="hpFormula">${esc(out(c, "hpFormula"))}</p>
          <div class="row">
            <input type="number" min="0" id="hpAmt" value="1" aria-label="Amount">
            <button data-act="hp-damage">Damage</button>
            <button data-act="hp-heal">Heal</button>
            <button data-act="hp-temp">Set temp HP</button>
          </div>
        </div>
        <div>
          <h3 class="subhead">Resistances &amp; vulnerabilities</h3>
          <datalist id="dmgTypes">${DMG_TYPES.map((t) => `<option value="${t}">`).join("")}</datalist>
          ${DMG_KINDS.map(dmgBlock).join("")}
        </div>
      </div>`);

    let armorOpts = "", lastGroup = null;
    ARMOR.forEach((a) => {
      if (a.group !== lastGroup) {
        if (lastGroup !== null) armorOpts += "</optgroup>";
        armorOpts += `<optgroup label="${a.group}">`;
        lastGroup = a.group;
      }
      armorOpts += `<option value="${a.id}"${a.id === c.ac.armor ? " selected" : ""}>${esc(armorLabel(a))}</option>`;
    });
    armorOpts += "</optgroup>";
    const acP = subtab("ac", "Armor Class", `
      <div class="row">
        <span>AC: <strong class="big" data-out="ac">${out(c, "ac")}</strong></span>
      </div>
      <div class="row">
        <label>Armor <select data-path="ac.armor">${armorOpts}</select></label>
      </div>
      <div class="row">
        <label><input type="checkbox" data-path="ac.shield"${c.ac.shield ? " checked" : ""}> Shield (+2)</label>
        <label>Other bonus <input class="qty" type="number" data-path="ac.misc" data-type="number" value="${c.ac.misc}" title="Magic armor, rings, cover, etc."></label>
        <label>Override AC <input class="qty" type="number" min="0" data-path="ac.override" data-type="optnumber" placeholder="auto" value="${c.ac.override == null ? "" : c.ac.override}" title="Type a number to set AC by hand. Leave blank to calculate it."></label>
      </div>
      <p class="hint" data-out="acFormula">${esc(out(c, "acFormula"))}</p>
      <p class="hint warn" data-out="acNote">${esc(out(c, "acNote"))}</p>`);

    const setHtml = (st, i) => `<details class="comp bset" data-sec="bs-${esc(st.id)}"${ui["bs-" + st.id] !== false ? " open" : ""}>
        <summary><strong data-out="setSummary:${esc(st.id)}">${esc(out(c, "setSummary:" + st.id))}</strong></summary>
        <div class="row">
          <label>Name <input type="text" class="itemname" data-path="bonusSets.${i}.name" value="${esc(st.name)}" placeholder="e.g. Wizard, Fighter"></label>
          ${c.bonusSets.length > 1 ? `<button data-act="rm-bset" data-i="${i}">Remove this set</button>` : ""}
        </div>
        <div class="boxes">
          <div class="box">
            <strong>Hit Bonus</strong>
            <div class="big" data-out="tohit:${esc(st.id)}">${out(c, "tohit:" + st.id)}</div>
            <label>Ability <select data-path="bonusSets.${i}.toHit.ability">${abilOpts(st.toHit.ability)}</select></label>
            <label><input type="checkbox" data-path="bonusSets.${i}.toHit.prof"${st.toHit.prof ? " checked" : ""}> Proficient (add proficiency bonus)</label>
            <label>Other bonus <input class="qty" type="number" data-path="bonusSets.${i}.toHit.misc" data-type="number" value="${st.toHit.misc}"></label>
            <p class="hint" data-out="tohitFormula:${esc(st.id)}">${esc(out(c, "tohitFormula:" + st.id))}</p>
            <button data-act="rolltohit" data-set="${esc(st.id)}">Roll hit bonus</button>
          </div>
          <div class="box">
            <strong>Save DC</strong>
            <div class="big" data-out="dc:${esc(st.id)}">${out(c, "dc:" + st.id)}</div>
            <label>Ability <select data-path="bonusSets.${i}.dc.ability">${abilOpts(st.dc.ability)}</select></label>
            <label>Other bonus <input class="qty" type="number" data-path="bonusSets.${i}.dc.misc" data-type="number" value="${st.dc.misc}"></label>
            <p class="hint" data-out="dcFormula:${esc(st.id)}">${esc(out(c, "dcFormula:" + st.id))}</p>
          </div>
        </div>
      </details>`;
    const combatP = panel("combat", "Hit Bonus &amp; Save DC", `
      <p class="hint">Each set below has its own Hit Bonus and Save DC, for example one per class if you multiclass.
        Spells and moves pick which set they use. Open or close a set by clicking its title.</p>
      ${c.bonusSets.map(setHtml).join("")}
      <p><button data-act="add-bset">Add another Hit Bonus &amp; Save DC</button></p>`);

    // Which set a spell or move uses (only shown when there is a choice)
    const setSel = (x) => c.bonusSets.length > 1 && x.attack
      ? `<select class="setsel" data-useset="${esc(x.id)}" aria-label="Which Hit Bonus and Save DC set">${c.bonusSets.map((st) =>
          `<option value="${esc(st.id)}"${bsetOf(c, c.useSet[x.id]).id === st.id ? " selected" : ""}>${esc(st.name)}</option>`).join("")}</select> ` : "";

    const manaP = subtab("mana", "Mana", `
      <div class="row">
        <label>Mana ability <select data-path="manaAbility">${abilOpts(c.manaAbility)}</select></label>
        <span>Max mana = level &times; modifier: <strong data-out="manaFormula">${esc(out(c, "manaFormula"))}</strong></span>
      </div>
      <div class="row">
        <label>Current <input type="number" min="0" data-path="mana.current" data-type="number" value="${c.mana.current}"></label>
        <span>/ <strong data-out="maxMana">${maxMana(c)}</strong></span>
      </div>
      <div class="row">
        <input type="number" min="0" id="manaAmt" value="1" aria-label="Amount">
        <button data-act="mana-spend">Spend</button>
        <button data-act="mana-restore">Restore</button>
      </div>
      <p class="hint">Cantrips are free. A spell costs its level in mana; upcasting costs the level you cast it at.
        Short rest (at the top of the sheet) restores half of max mana (house rule, editable in app.js). Long rest restores all HP and mana.
        Rests also recharge abilities and items set to recharge on a short rest, long rest or dawn.</p>`);

    const prowessP = subtab("prowess", "Prowess", `
      <div class="row">
        <label>Prowess ability <select data-path="prowessAbility">${abilOpts(c.prowessAbility)}</select></label>
        <span>Max prowess = level &times; modifier: <strong data-out="prowessFormula">${esc(out(c, "prowessFormula"))}</strong></span>
      </div>
      <div class="row">
        <label>Current <input type="number" min="0" data-path="prowess.current" data-type="number" value="${c.prowess.current}"></label>
        <span>/ <strong data-out="maxProwess">${maxProwess(c)}</strong></span>
      </div>
      <div class="row">
        <input type="number" min="0" id="prowessAmt" value="1" aria-label="Amount">
        <button data-act="prowess-spend">Spend</button>
        <button data-act="prowess-restore">Restore</button>
      </div>
      <p class="hint">Prowess is the martial version of mana, for melee and other non-casting characters: spend it on special maneuvers and abilities.
        Short rest (at the top of the sheet) restores half of max prowess. Long rest restores all of it.</p>`);

    const useBar = `<p class="stats">${c.bonusSets.map((st) =>
      `<span>${c.bonusSets.length > 1 ? `<b data-out="setName:${esc(st.id)}">${esc(st.name)}</b>: ` : ""}Hit Bonus <b data-out="tohit:${esc(st.id)}">${out(c, "tohit:" + st.id)}</b> &middot; Save DC <b data-out="dc:${esc(st.id)}">${out(c, "dc:" + st.id)}</b></span>`).join(" ")}</p>`;
    // Moves: the martial version of the spell list, paid for with prowess
    const mgroups = {};
    c.moves.forEach((id, i) => {
      const m = findMove(id);
      const lvl = m ? m.level : -1;
      (mgroups[lvl] = mgroups[lvl] || []).push({ i, m });
    });
    const moveItem = ({ i, m }) => {
      if (!m) return `<li class="item">(Missing move) <button data-act="rm-move" data-i="${i}">Remove</button></li>`;
      return `<li class="item spell">
        <div class="spellhead">
          <span><strong>${esc(m.name)}</strong> <small>${esc(m.kind)}</small>
            <span class="tag">${m.level === 0 ? "free" : m.level + " prowess"}</span>
            <span class="tag" data-out="use:moves:${i}">${esc(useText(c, m))}</span></span>
          <span class="spellbtns">${setSel(m)}${m.attack === "hit" ? `<button data-act="roll-attack" data-list="moves" data-i="${i}">Roll attack</button> ` : ""}<label class="spend">Spend <input class="qty" type="number" min="${m.level}" id="moveAmt${i}" value="${m.level}" aria-label="Prowess to spend on ${esc(m.name)}" title="Prowess to spend (at least ${m.level})"></label>
            <button data-act="use-move" data-i="${i}">Use</button>
            <button data-act="rm-move" data-i="${i}">Remove</button></span>
        </div>
        <div class="stats">${spellStats(m, true)}</div>
        <details><summary>Description</summary><p class="desc">${esc(m.desc)}</p></details>
      </li>`;
    };
    const moveGroupsHtml = Object.keys(mgroups).map(Number).sort((a, b) => a - b).map((lvl) => {
      const title = lvl < 0 ? "Missing moves" : moveLabel(lvl);
      return `<details class="lvl" data-sec="mv-${lvl}"${ui["mv-" + lvl] !== false ? " open" : ""}>
        <summary>${title} <small>(${mgroups[lvl].length})</small></summary>
        <ul>${mgroups[lvl].map(moveItem).join("")}</ul></details>`;
    }).join("");
    const moveOpts = range(0, 9).map((lvl) => {
      const list = custom.moves.filter((m) => m.level === lvl).sort((a, b) => a.name.localeCompare(b.name));
      if (!list.length) return "";
      return `<optgroup label="${moveLabel(lvl)}">${list
        .map((m) => `<option value="${esc(m.id)}"${m.id === pickedMove ? " selected" : ""}>${esc(m.name)}</option>`).join("")}</optgroup>`;
    }).join("");
    const movesP = subtab("moves", "Moves", `
      ${useBar}
      ${custom.moves.length
        ? `<p><select id="addMove"><option value="">(choose a move)</option>${moveOpts}</select> <button data-act="add-move">Add move</button></p>
           <div id="addMovePreview" class="preview"></div>`
        : '<p class="hint">No moves yet. Create some on the Custom Content page.</p>'}
      ${moveGroupsHtml || (custom.moves.length ? '<p class="hint">No moves on this sheet yet.</p>' : "")}
      <p class="hint">A move costs at least its level in prowess (Standard Moves are free). Use the Spend box to put more prowess into a move. Moves that use your Hit Bonus have a Roll attack button.</p>`);

    // Spells, split by level (each level collapses)
    const groups = {};
    c.spells.forEach((id, i) => {
      const s = findSpell(id);
      const lvl = s ? s.level : -1;
      (groups[lvl] = groups[lvl] || []).push({ i, s });
    });
    const spellItem = ({ i, s }) => {
      if (!s) {
        return `<li class="item">(Missing spell) <button data-act="rm-spell" data-i="${i}">Remove</button></li>`;
      }
      const lvlSel = s.level === 0 ? "" :
        `<select id="castLvl${i}">${range(s.level, 9)
          .map((l) => `<option value="${l}">Level ${l} (${l} mana)</option>`).join("")}</select>`;
      const conc = /^concentration/i.test(s.duration || "") ? ' <span class="tag">concentration</span>' : "";
      return `<li class="item spell">
        <div class="spellhead">
          <span><strong>${esc(s.name)}</strong> <small>${esc(s.school)}</small>
            <span class="tag">${s.level === 0 ? "free" : s.level + " mana"}</span>${conc}${s.custom ? ' <span class="tag">custom</span>' : ""}
            <span class="tag" data-out="use:spells:${i}">${esc(useText(c, s))}</span></span>
          <span class="spellbtns">${lvlSel} ${setSel(s)}${s.attack === "hit" ? `<button data-act="roll-attack" data-list="spells" data-i="${i}">Roll attack</button> ` : ""}<button data-act="cast" data-i="${i}">Cast</button>
            <button data-act="rm-spell" data-i="${i}">Remove</button></span>
        </div>
        <div class="stats">${spellStats(s)}</div>
        <details><summary>Description</summary><p class="desc">${esc(s.desc)}</p></details>
      </li>`;
    };
    const spellGroups = Object.keys(groups).map(Number).sort((a, b) => a - b).map((lvl) => {
      const title = lvl < 0 ? "Missing spells" : lvl === 0 ? "Cantrips" : levelLabel(lvl);
      return `<details class="lvl" data-sec="spl-${lvl}"${ui["spl-" + lvl] !== false ? " open" : ""}>
        <summary>${title} <small>(${groups[lvl].length})</small></summary>
        <ul>${groups[lvl].map(spellItem).join("")}</ul></details>`;
    }).join("");
    const spellOpts = range(0, 9).map((lvl) => {
      const list = allSpells().filter((s) => s.level === lvl).sort((a, b) => a.name.localeCompare(b.name));
      if (!list.length) return "";
      return `<optgroup label="${levelLabel(lvl)}">${list
        .map((s) => `<option value="${esc(s.id)}"${s.id === pickedSpell ? " selected" : ""}>${esc(s.name)}${s.custom ? " (custom)" : ""}</option>`)
        .join("")}</optgroup>`;
    }).join("");
    const spellsP = subtab("spells", "Spells", `
      ${useBar}
      <p><select id="addSpell"><option value="">(choose a spell)</option>${spellOpts}</select> <button data-act="add-spell">Add spell</button></p>
      <div id="addSpellPreview" class="preview"></div>
      ${spellGroups || '<p class="hint">No spells yet.</p>'}`);

    // Mana and spells share one tab, prowess and moves another
    const inspP = panel("inspiration", "Inspiration", `
      <div class="row">
        <button data-act="insp-dec" aria-label="Remove one inspiration">&minus;</button>
        <input class="qty" type="number" min="0" max="100" data-path="inspiration" data-type="number" value="${c.inspiration}" aria-label="Inspiration points">
        <button data-act="insp-inc" aria-label="Add one inspiration">+</button>
        <small class="hint">(0 to 100)</small>
      </div>`);
    const scoresP = panel("scores", "Scores, Saves, and Skills", abilP + savesP + skillsP + passP);
    const combatTabP = panel("combat-main", "Combat", acP + quickP);
    const statusP = panel("status", "Conditions, Exhaustion &amp; Death Saves", exhaustP + condP);
    const magicP = panel("magic", "Magic", manaP + spellsP);
    const meleeP = panel("melee", "Melee", prowessP + movesP);

    const featRows = c.features.map((f, i) => `
      <li class="item feature">
        <div class="spellhead">
          <span><strong>${esc(f.name)}</strong>${f.source ? " &mdash; " + esc(f.source) : ""}
            <span class="tag" data-out="featAct:${i}">${esc(out(c, "featAct:" + i))}</span>
            <span class="tag" data-out="featUses:${i}">${esc(out(c, "featUses:" + i))}</span></span>
          <span class="spellbtns">${f.maxUses > 0 ? `<button data-act="use-feature" data-i="${i}" title="Use up one charge">Use</button>
            <button data-act="undo-feature" data-i="${i}" title="Give back one use (for a misclick)" aria-label="Give back one use of ${esc(f.name)}"${f.uses >= f.maxUses ? " disabled" : ""}>+</button> ` : ""}
            <button data-act="rm-feature" data-i="${i}">Remove</button></span>
        </div>
        <details><summary>Description</summary>
          <p class="desc">${esc(f.desc)}</p>
        </details>
      </li>`).join("");
    const featAdd = custom.abilities.length
      ? `<select id="addFeature">${custom.abilities.map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</select>
         <button data-act="add-feature">Add ability</button>`
      : `<p class="hint">No custom abilities yet. Create some on the Custom Content page.</p>`;
    const featP = panel("features", "Abilities &amp; Features", `<p>${featAdd}</p>${featRows ? `<ul>${featRows}</ul>` : ""}`);

    // Inventory: every item has an editable name and description
    const invRows = c.inventory.map((it, i) => {
      const preview = it.desc ? ": " + esc(it.desc.length > 60 ? it.desc.slice(0, 60) + "..." : it.desc) : " (none)";
      return `<li class="item invitem">
        <div class="row">
          <input type="text" class="itemname" data-path="inventory.${i}.name" value="${esc(it.name)}" aria-label="Item name">
          <label>Qty <input class="qty" type="number" min="0" data-path="inventory.${i}.qty" data-type="number" value="${it.qty}"></label>
          <label><input type="checkbox" data-path="inventory.${i}.magic"${it.magic ? " checked" : ""}> Magic</label>
          <label><input type="checkbox" data-path="inventory.${i}.attunable"${it.attunable ? " checked" : ""}> Attunable</label>
          <label><input type="checkbox" data-path="inventory.${i}.attuned"${it.attuned ? " checked" : ""}> Attuned</label>
          ${it.maxCharges > 0 ? `<button data-act="use-charge" data-i="${i}">Use charge</button>` : ""}
          <button data-act="rm-item" data-i="${i}">Remove</button>
        </div>
        <div class="stats"><span class="tag" data-out="itemRarity:${i}">${esc(out(c, "itemRarity:" + i))}</span>
          <span class="tag" data-out="itemCharges:${i}">${esc(out(c, "itemCharges:" + i))}</span></div>
        <details><summary>Details &amp; description${preview}</summary>
          <div class="row">
            <label>Rarity <select data-path="inventory.${i}.rarity">${optList(RARITIES, it.rarity)}</select></label>
            <label>Charges <input class="qty" type="number" min="0" data-path="inventory.${i}.charges" data-type="number" value="${it.charges}"></label>
            <label>Max <input class="qty" type="number" min="0" data-path="inventory.${i}.maxCharges" data-type="number" value="${it.maxCharges}"></label>
            <label>Recharges <select data-path="inventory.${i}.recharge">${optList(RECHARGES, it.recharge)}</select></label>
            <label>Regains <input class="regain" type="text" data-path="inventory.${i}.regain" value="${esc(it.regain)}" placeholder="all (or 1d6+1)"></label>
          </div>
          <textarea rows="3" data-path="inventory.${i}.desc" aria-label="Item description">${esc(it.desc)}</textarea></details>
      </li>`;
    }).join("");
    const itemTplAdd = custom.items.length
      ? `<p><select id="addItemTpl">${custom.items.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("")}</select>
         <button data-act="add-item-tpl">Add custom item</button></p>`
      : "";
    const invItemsP = subtab("items", "Items", `
      ${itemTplAdd}
      <form data-form="item-blank" class="row">
        <input type="text" name="name" placeholder="Item name" required>
        <label>Qty <input class="qty" type="number" name="qty" min="0" value="1"></label>
        <input type="text" name="desc" placeholder="Item description (optional)" class="itemname">
        <button type="submit">Add item</button>
      </form>
      ${invRows ? `<ul>${invRows}</ul>` : '<p class="hint">Inventory is empty.</p>'}
      <p class="hint">You can rename any item and give it a description. Rarity, charges and attunement can be set when you create an item on the Custom Content page, or changed in an item's details. Only items marked attunable can be attuned, up to ${MAX_ATTUNE} at a time.</p>`);

    const compP = panel("companions", "Familiars &amp; Companions", `
      <p><button data-act="add-comp">Add familiar / companion</button></p>
      ${c.companions.length ? c.companions.map(compHtml).join("") : '<p class="hint">No companions yet. Add one to build a full stat block for a familiar, pet, mount or hireling.</p>'}`);

    /* ---------- Right column: notes ---------- */
    const noteP = (key, title) => subtab("notes-" + key, title,
      `<textarea rows="10" data-path="notes.${key}" aria-label="${title}">${esc(c.notes[key])}</textarea>`);

    const coinRow = (label, cur, path, name) => `<tr>
        <td>${label}</td>
        <td><input class="qty money" type="number" min="0" data-path="${path}" data-type="number" value="${cur}" aria-label="${label}"></td>
        <td class="nowrap"><button data-act="money-sub" data-cur="${name}" aria-label="Spend ${label}">&minus;</button>
          <button data-act="money-add" data-cur="${name}" aria-label="Add ${label}">+</button></td>
      </tr>`;
    const customRows = c.money.custom.map((k, i) => `<div class="row cur">
        <input type="text" class="curname" data-path="money.custom.${i}.name" value="${esc(k.name)}" aria-label="Currency name">
        <input class="qty money" type="number" min="0" data-path="money.custom.${i}.amount" data-type="number" value="${k.amount}" aria-label="${esc(k.name)} amount">
        <span class="nowrap"><button data-act="money-sub" data-cur="c${i}" aria-label="Spend ${esc(k.name)}">&minus;</button>
          <button data-act="money-add" data-cur="c${i}" aria-label="Add ${esc(k.name)}">+</button>
          <button data-act="rm-money" data-i="${i}" title="Remove this currency" aria-label="Remove ${esc(k.name)}">&times;</button></span>
      </div>`).join("");
    const moneyP = subtab("money", "Money", `
      <div class="row"><label>Change by <input class="qty" type="number" min="0" id="moneyAmt" value="1"></label>
        <span class="hint">The &minus; and + buttons spend or add this amount.</span></div>
      <details class="lvl" data-sec="money-standard"${ui["money-standard"] !== false ? " open" : ""}>
        <summary>Standard <small>(gold, silver, copper)</small></summary>
        <table><tbody>
          ${coinRow("Gold", c.money.gold, "money.gold", "gold")}
          ${coinRow("Silver", c.money.silver, "money.silver", "silver")}
          ${coinRow("Copper", c.money.copper, "money.copper", "copper")}
        </tbody></table>
        <p class="hint">Worth about <strong data-out="moneyTotal">${out(c, "moneyTotal")}</strong> gold (10 copper = 1 silver, 10 silver = 1 gold; custom currencies not counted).</p>
      </details>
      <details class="lvl" data-sec="money-custom"${ui["money-custom"] !== false ? " open" : ""}>
        <summary>Custom <small>(${c.money.custom.length})</small></summary>
        ${customRows || '<p class="hint">No custom currencies yet.</p>'}
        <form data-form="money-custom" class="row">
          <input type="text" name="name" placeholder="New currency (e.g. Platinum, Gems)" required aria-label="New currency name">
          <button type="submit">Add currency</button>
        </form>
      </details>`);

    const invP = panel("inventory",
      `Inventory &amp; Money &mdash; attuned <span data-out="attuned">${out(c, "attuned")}</span>`, invItemsP + moneyP);

    const notesP = panel("notes", "Notes",
      noteP("general", "General Notes") + noteP("world", "World Notes") + noteP("character", "Character Notes") + noteP("background", "Background"));

    const diceP = panel("dice", "Dice Roller", `
      <form data-form="dice" class="row">
        <input type="text" name="expr" value="1d20" aria-label="Dice to roll" placeholder="e.g. 2d6+3">
        <button type="submit">Roll</button>
      </form>
      <div class="row">${DICE.map((n) => `<button data-act="rolldie" data-die="${n}">d${n}</button>`).join("")}</div>
      <div class="row">
        <button data-act="rolladv" title="Roll two d20 and keep the higher">Advantage</button>
        <button data-act="rolldis" title="Roll two d20 and keep the lower">Disadvantage</button>
      </div>
      <p class="hint warn" id="diceMsg"></p>
      <div class="diceresults">
        <div class="row"><strong>Results</strong>
          <button type="button" data-act="clear-rolls" title="Clear the list of previous results">Clear results</button></div>
        <div id="diceResults" aria-live="polite"></div>
      </div>
      <p class="hint">Type any mix such as 2d6+3 or 1d8+1d4+2. Add kh or kl to keep the highest or lowest dice (4d6kh3). Results appear in the bar at the top.</p>`);

    $("#view-sheet").innerHTML = `
      <p class="toolbar">
        <button data-act="back">&larr; All characters</button>
        <button data-act="export-sheet">Save backup of this sheet</button>
        <button data-act="reset-order" title="Put the tabs back in their original order">Reset tab order</button>
        <span class="tbsep"></span>
        <button data-act="short-rest" title="Restores half your mana and prowess and recharges short rest abilities">Short rest</button>
        <button data-act="long-rest" title="Restores all HP, mana and prowess and recharges abilities and items">Long rest</button>
        <span class="tbsep"></span>
        <button data-act="collapse-all">Collapse all</button>
        <button data-act="expand-all">Expand all</button>
      </p>
      <div id="flash" class="flash" role="status"${msg ? "" : " hidden"}>
        <span id="flashText">${esc(msg)}</span>
        <button type="button" class="flashx" data-act="dismiss-flash" aria-label="Dismiss this message" title="Dismiss">&times;</button>
      </div>
      <div class="top-row">${basics}${healthP}</div>
      <div class="sheet-grid">
        <aside class="skills-col">${inspP}${scoresP}${profsP}${statusP}</aside>
        <div class="sheet-main">${combatTabP}${combatP}${magicP}${meleeP}${featP}${compP}</div>
        <aside class="notes-col">${diceP}${invP}${notesP}</aside>
      </div>`;
    arrangePanels();
    renderRolls();
    updateHpBar(c);
    updateSpellPreview();
    updateMovePreview();
  }

  // Tab order: each column's tabs can be moved up and down. The order is remembered in the browser.
  const COLUMNS = ["skills-col", "sheet-main", "notes-col"];
  function arrangePanels() {
    const saved = ui._order2 && typeof ui._order2 === "object" && !Array.isArray(ui._order2) ? ui._order2 : {};
    COLUMNS.forEach((col) => {
      const box = document.querySelector("#view-sheet ." + col);
      if (!box) return;
      const panels = Array.from(box.children).filter((el) => el.matches("details.panel[data-sec]"));
      const want = Array.isArray(saved[col]) ? saved[col] : [];
      const rank = (el) => { const n = want.indexOf(el.dataset.sec); return n < 0 ? 1e6 : n; };
      // saved tabs first in saved order; tabs not in the saved list keep their normal order after them
      panels.map((el, i) => ({ el, i })).sort((x, y) => rank(x.el) - rank(y.el) || x.i - y.i)
        .forEach((o) => box.appendChild(o.el));
      const ordered = Array.from(box.children).filter((el) => el.matches("details.panel[data-sec]"));
      ordered.forEach((el, i) => {
        const sum = el.querySelector(":scope > summary");
        const mk = (act, label, text, off) =>
          `<button type="button" class="mv" data-act="${act}" data-col="${col}" data-sec="${el.dataset.sec}" title="${label}" aria-label="${label}"${off ? " disabled" : ""}>${text}</button>`;
        sum.insertAdjacentHTML("beforeend",
          `<span class="mvbtns">${mk("move-up", "Move this tab up", "&uarr;", i === 0)}${mk("move-down", "Move this tab down", "&darr;", i === ordered.length - 1)}</span>`);
      });
    });
  }
  function moveTab(col, sec, dir) {
    const box = document.querySelector("#view-sheet ." + col);
    if (!box || !COLUMNS.includes(col)) return;
    const ids = Array.from(box.children).filter((el) => el.matches("details.panel[data-sec]")).map((el) => el.dataset.sec);
    const i = ids.indexOf(sec), j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    if (!ui._order2 || typeof ui._order2 !== "object" || Array.isArray(ui._order2)) ui._order2 = {};
    ui._order2[col] = ids;
    saveUi();
  }

  // Shows level, casting time, range, duration and description of the spell chosen in the picker.
  function updateSpellPreview() {
    const sel = $("#addSpell"), box = $("#addSpellPreview");
    if (!sel || !box) return;
    const s = findSpell(sel.value);
    box.innerHTML = s
      ? `<strong>${esc(s.name)}</strong> &mdash; ${levelLabel(s.level)} ${esc(s.school)} &middot; ${s.level === 0 ? "free" : s.level + " mana"}
         <div class="stats">${spellStats(s)}</div>${useLine(s)}<p class="desc">${esc(s.desc)}</p>`
      : "";
  }
  const useLine = (x) => { const c = cur(), t = c ? useText(c, x) : ""; return t ? `<div class="stats"><b>${esc(t)}</b></div>` : ""; };

  function updateMovePreview() {
    const sel = $("#addMove"), box = $("#addMovePreview");
    if (!sel || !box) return;
    const m = findMove(sel.value);
    box.innerHTML = m
      ? `<strong>${esc(m.name)}</strong> &mdash; ${esc(m.kind)} &middot; ${m.level === 0 ? "free" : m.level + " prowess"}
         <div class="stats">${spellStats(m, true)}</div>${useLine(m)}<p class="desc">${esc(m.desc)}</p>`
      : "";
  }

  function renderCustom() {
    const entry = (kind) =>
      editing && editing.kind === kind ? custom[kind].find((x) => x.id === editing.id) || null : null;
    const li = (kind, x, text) =>
      `<li class="item">${text}
        <button data-act="editcustom" data-kind="${kind}" data-id="${esc(x.id)}">Edit</button>
        <button data-act="delcustom" data-kind="${kind}" data-id="${esc(x.id)}">Delete</button></li>`;
    const buttons = (e, label) =>
      `<button type="submit">${e ? "Update " + label : "Save " + label}</button>` +
      (e ? ' <button type="button" data-act="cancel-edit">Cancel</button>' : "");

    // Spells
    const se = entry("spells");
    const sv = (k, def) => esc(se ? (se[k] == null ? "" : se[k]) : def);
    const spellP = panel("c-spell", se ? "Edit Spell" : "New Spell", `
      <form data-form="custom-spell" class="stack">
        <input type="hidden" name="id" value="${se ? esc(se.id) : ""}">
        <label>Name <input type="text" name="name" required value="${sv("name", "")}"></label>
        <label>Level
          <select name="level">${range(0, 9).map((l) =>
            `<option value="${l}"${se && se.level === l ? " selected" : ""}>${levelLabel(l)}</option>`).join("")}</select>
        </label>
        <label>Source <input type="text" name="source" list="sources" value="${sv("source", "")}" placeholder="Class, race, feat, item... (optional)"></label>
        <datalist id="sources">${sourceList().map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
        <label>School <input type="text" name="school" list="schools" value="${sv("school", "Evocation")}"></label>
        <datalist id="schools">${SCHOOLS.map((s) => `<option value="${s}">`).join("")}</datalist>
        <label>Casting time (action cost) <input type="text" name="castingTime" list="castTimes" value="${sv("castingTime", "1 action")}"></label>
        <datalist id="castTimes">${["1 action", "1 bonus action", "1 reaction", "1 minute", "10 minutes", "1 hour"].map((s) => `<option value="${s}">`).join("")}</datalist>
        <label>Range <input type="text" name="range" value="${sv("range", "60 feet")}"></label>
        <label>Components <input type="text" name="components" value="${sv("components", "V, S")}"></label>
        <label>Duration <input type="text" name="duration" value="${sv("duration", "Instantaneous")}"></label>
        <label>Relies on <select name="attack">${optList(USES, se ? se.attack || "" : "")}</select></label>
        <label>Saving throw (if it relies on Save DC) <select name="save">${optList(SAVE_OPTS, se && se.save ? se.save : "dex")}</select></label>
        <label>Description <textarea name="desc" rows="4">${esc(se ? se.desc : "")}</textarea></label>
        ${buttons(se, "spell")}
      </form>
      <ul>${custom.spells.map((s) => li("spells", s,
        `<strong>${esc(s.name)}</strong> &mdash; ${levelLabel(s.level)}, ${esc(s.school)}${useLabel(s) ? ' <span class="tag">' + useLabel(s) + "</span>" : ""}<div class="stats">${spellStats(s)}</div>`)).join("")}</ul>`,
      se ? "editing" : "");

    // Moves
    const me = entry("moves");
    const mv = (k, def) => esc(me ? (me[k] == null ? "" : me[k]) : def);
    const moveP = panel("c-move", me ? "Edit Move" : "New Move", `
      <form data-form="custom-move" class="stack">
        <input type="hidden" name="id" value="${me ? esc(me.id) : ""}">
        <label>Name <input type="text" name="name" required value="${mv("name", "")}"></label>
        <label>Level (prowess cost)
          <select name="level">${range(0, 9).map((l) =>
            `<option value="${l}"${me && me.level === l ? " selected" : ""}>${moveCostLabel(l)}</option>`).join("")}</select>
        </label>
        <label>Source <input type="text" name="source" list="sources" value="${mv("source", "")}" placeholder="Class, race, feat, item... (optional)"></label>
        <label>Type <input type="text" name="kind" list="moveKinds" value="${mv("kind", "Maneuver")}"></label>
        <datalist id="moveKinds">${["Strike", "Maneuver", "Stance", "Technique", "Shout", "Defense"].map((s) => `<option value="${s}">`).join("")}</datalist>
        <label>Action cost <input type="text" name="castingTime" list="castTimes" value="${mv("castingTime", "1 action")}"></label>
        <label>Range <input type="text" name="range" value="${mv("range", "Melee")}"></label>
        <label>Duration <input type="text" name="duration" value="${mv("duration", "Instantaneous")}"></label>
        <label>Relies on <select name="attack">${optList(USES, me ? me.attack || "" : "")}</select></label>
        <label>Saving throw (if it relies on Save DC) <select name="save">${optList(SAVE_OPTS, me && me.save ? me.save : "dex")}</select></label>
        <label>Description <textarea name="desc" rows="4">${esc(me ? me.desc : "")}</textarea></label>
        ${buttons(me, "move")}
      </form>
      <ul>${custom.moves.map((m) => li("moves", m,
        `<strong>${esc(m.name)}</strong> &mdash; ${moveLabel(m.level)}, ${esc(m.kind)}${useLabel(m) ? ' <span class="tag">' + useLabel(m) + "</span>" : ""}<div class="stats">${spellStats(m, true)}</div>`)).join("")}</ul>`,
      me ? "editing" : "");

    // Abilities
    const ae = entry("abilities");
    const av = (k) => esc(ae ? (ae[k] == null ? "" : ae[k]) : "");
    const abilityP = panel("c-ability", ae ? "Edit Ability" : "New Ability", `
      <form data-form="custom-ability" class="stack">
        <input type="hidden" name="id" value="${ae ? esc(ae.id) : ""}">
        <label>Name <input type="text" name="name" required value="${av("name")}"></label>
        <label>Source (class, feat, race...) <input type="text" name="source" value="${av("source")}"></label>
        <label>Takes <select name="activation">${optList(ACTIVATIONS, ae ? ae.activation : "")}</select></label>
        <label>Uses (0 = unlimited) <input type="number" name="maxUses" min="0" value="${ae ? ae.maxUses || 0 : 0}"></label>
        <label>Recharges <select name="recharge">${optList(RECHARGES, ae && ae.recharge ? ae.recharge : "long")}</select></label>
        <label>Regains on recharge <input type="text" name="regain" value="${av("regain")}" placeholder="blank = all uses (or a number, or dice like 1d4)"></label>
        <label>Description <textarea name="desc" rows="4">${av("desc")}</textarea></label>
        ${buttons(ae, "ability")}
      </form>
      <p class="hint">Editing an ability changes the picker. Copies already on a character sheet keep their old text.</p>
      <ul>${custom.abilities.map((a) => li("abilities", a, `<strong>${esc(a.name)}</strong>${a.source ? " &mdash; " + esc(a.source) : ""}${abilityTags(a)}`)).join("")}</ul>`,
      ae ? "editing" : "");

    // Items
    const ie = entry("items");
    const iv = (k) => esc(ie ? (ie[k] == null ? "" : ie[k]) : "");
    const itemP = panel("c-item", ie ? "Edit Item" : "New Item", `
      <form data-form="custom-item" class="stack">
        <input type="hidden" name="id" value="${ie ? esc(ie.id) : ""}">
        <label>Name <input type="text" name="name" required value="${iv("name")}"></label>
        <label><input type="checkbox" name="magic"${ie && ie.magic ? " checked" : ""}> Magic item</label>
        <label><input type="checkbox" name="attunable"${ie && ie.attunable ? " checked" : ""}> Requires attunement</label>
        <label>Rarity <select name="rarity">${optList(RARITIES, ie ? ie.rarity : "")}</select></label>
        <label>Charges (0 = none) <input type="number" name="maxCharges" min="0" value="${ie ? ie.maxCharges || 0 : 0}"></label>
        <label>Recharges <select name="recharge">${optList(RECHARGES, ie && ie.recharge ? ie.recharge : "dawn")}</select></label>
        <label>Regains on recharge <input type="text" name="regain" value="${iv("regain")}" placeholder="blank = all charges (or a number, or dice like 1d6+1)"></label>
        <label>Description <textarea name="desc" rows="3">${iv("desc")}</textarea></label>
        ${buttons(ie, "item")}
      </form>
      <p class="hint">Editing an item changes the picker. Items already on a character sheet can be edited on that sheet.</p>
      <ul>${custom.items.map((t) => li("items", t, `<strong>${esc(t.name)}</strong>${t.magic ? ' <span class="tag">magic</span>' : ""}${t.attunable ? ' <span class="tag">attunement</span>' : ""}${itemTags(t)}${t.desc ? "<div class=\"stats\">" + esc(t.desc) + "</div>" : ""}`)).join("")}</ul>`,
      ie ? "editing" : "");

    const back = cur()
      ? `<button data-act="back-sheet">&larr; Back to ${esc(cur().name || "character sheet")}</button> ` : "";
    $("#view-custom").innerHTML = `
      <p>${back}<button data-act="back">&larr; All characters</button></p>
      <div class="panel">
        <h2>Custom Content</h2>
        <p class="hint">Things you add here show up in the spell, ability, and item pickers on every character sheet.
          Use Edit on any entry to change it. Deleting a custom spell removes it from the picker; characters that already know it will show it as missing.</p>
      </div>
      ${spellP}${moveP}${abilityP}${itemP}`;
  }

  /* ============================================================
     Live updates (no re-render, so focus is never lost while typing)
     ============================================================ */
  function out(c, k) {
    if (k.indexOf("mod:") === 0) return fmtMod(mod(c.abilities[k.slice(4)]));
    if (k.indexOf("use:") === 0) {
      const p = k.split(":"), id = (c[p[1]] || [])[+p[2]], x = p[1] === "moves" ? findMove(id) : findSpell(id);
      return x ? useText(c, x) : "";
    }
    if (k === "moneyTotal") {
      const v = c.money.gold + c.money.silver / 10 + c.money.copper / 100;
      return String(Math.round(v * 100) / 100);
    }
    if (k === "hpText") {
      return "HP " + c.hp.current + " / " + c.hp.max + (c.hp.temp > 0 ? "  (+" + c.hp.temp + " temp)" : "");
    }
    if (k === "totalLevel") return String(totalLevel(c));
    if (k === "maxMana") return String(maxMana(c));
    if (k === "maxProwess") return String(maxProwess(c));
    if (k === "prowessFormula") {
      const m = mod(c.abilities[c.prowessAbility]);
      return totalLevel(c) + " × " + fmtMod(m) + " (" + c.prowessAbility.toUpperCase() + " modifier) = " +
        maxProwess(c) + (m < 0 ? " (minimum 0)" : "");
    }
    if (k === "init") return fmtMod(initiativeBonus(c));
    if (k === "initFormula") {
      const base = "DEX " + fmtMod(mod(c.abilities.dex)) + (c.initiative.misc ? " + other " + fmtMod(c.initiative.misc) : "");
      return c.initiative.override != null ? "Manual " + fmtMod(c.initiative.override) + " (calculated: " + base + ")" : base;
    }
    if (k.indexOf("save:") === 0) return fmtMod(saveBonus(c, k.slice(5)));
    if (k.indexOf("passive:") === 0) return String(passiveScore(c, k.slice(8)));
    if (k.indexOf("featAct:") === 0) {
      const f = c.features[+k.slice(8)];
      return f && f.activation ? labelOf(ACTIVATIONS, f.activation) : "";
    }
    if (k.indexOf("featUses:") === 0) {
      const f = c.features[+k.slice(9)];
      return f && f.maxUses > 0 ? f.uses + "/" + f.maxUses + " · " + RECHARGE_TAG[f.recharge] : "";
    }
    if (k.indexOf("itemRarity:") === 0) {
      const it = c.inventory[+k.slice(11)];
      return it && it.rarity ? labelOf(RARITIES, it.rarity) : "";
    }
    if (k.indexOf("itemCharges:") === 0) {
      const it = c.inventory[+k.slice(12)];
      return it && it.maxCharges > 0 ? it.charges + "/" + it.maxCharges + " charges" : "";
    }
    if (k.indexOf("cmod:") === 0) {
      const p = k.split(":"), m = c.companions[+p[1]];
      return m && m.abilities[p[2]] != null ? fmtMod(mod(m.abilities[p[2]])) : "";
    }
    if (k.indexOf("compSummary:") === 0) {
      const m = c.companions[+k.slice(12)];
      return m ? compSummary(m) : "";
    }
    if (k === "manaFormula") {
      const m = mod(c.abilities[c.manaAbility]);
      return totalLevel(c) + " × " + fmtMod(m) + " (" + c.manaAbility.toUpperCase() + " modifier) = " +
        maxMana(c) + (m < 0 ? " (minimum 0)" : "");
    }
    if (k === "hpMax") return String(c.hp.max);
    if (k === "hpFormula") {
      const con = mod(c.abilities.con), per = Math.max(1, hpPerLevel(c.hitDie) + con);
      return "Level 1: d" + c.hitDie + " max (" + c.hitDie + ") " + fmtMod(con) + " Con = " + Math.max(1, c.hitDie + con) +
        (totalLevel(c) > 1 ? "; each later level: average " + hpPerLevel(c.hitDie) + " " + fmtMod(con) + " Con = " + per + " (×" + (totalLevel(c) - 1) + ")" : "") +
        (c.hpBonus ? "; other " + fmtMod(c.hpBonus) : "") + ".";
    }
    if (k === "ac") return String(armorClass(c));
    if (k === "acFormula") {
      const p = acParts(c);
      let s = p.a.name + " " + p.a.base;
      if (p.a.dex === "none") s += " + Dex 0 (heavy armor ignores Dex)";
      else s += " + Dex " + fmtMod(p.dexPart) + (p.a.dex === "max2" && p.dm > 2 ? " (capped at +2)" : "");
      if (p.a.plus) s += " + " + p.a.plus.toUpperCase() + " " + fmtMod(p.extra);
      if (c.ac.shield) s += " + shield 2";
      if (c.ac.misc) s += " + other " + fmtMod(c.ac.misc);
      s += " = " + p.total;
      return c.ac.override != null ? "Manual AC " + c.ac.override + " (calculated: " + s + ")" : s;
    }
    if (k === "acNote") {
      const a = armorOf(c), bits = [];
      if (a.str && c.abilities.str < a.str) bits.push("Needs Str " + a.str + " (you have " + c.abilities.str + "): speed -10 ft.");
      if (a.stealth) bits.push("Disadvantage on Stealth.");
      return bits.join(" ");
    }
    if (k === "pb") return fmtMod(profBonus(c));
    if (k.indexOf("skill:") === 0) return fmtMod(skillBonus(c, SKILLS.find((s) => s.id === k.slice(6))));
    {
      const m = k.match(/^(tohit|tohitFormula|dc|dcFormula|setName|setSummary):(.+)$/);
      if (m) {
        const st = c.bonusSets.find((x) => x.id === m[2]);
        if (!st) return "";
        if (m[1] === "tohit") return fmtMod(toHitBonus(c, st));
        if (m[1] === "dc") return String(spellDc(c, st));
        if (m[1] === "setName") return st.name;
        if (m[1] === "setSummary") return st.name + " \u2014 Hit Bonus " + fmtMod(toHitBonus(c, st)) + " \u00b7 Save DC " + spellDc(c, st);
        if (m[1] === "tohitFormula")
          return st.toHit.ability.toUpperCase() + " " + fmtMod(mod(c.abilities[st.toHit.ability])) +
            (st.toHit.prof ? " + proficiency " + fmtMod(profBonus(c)) : "") +
            (st.toHit.misc ? " + other " + fmtMod(st.toHit.misc) : "");
        return "8 + proficiency " + fmtMod(profBonus(c)) + " + " + st.dc.ability.toUpperCase() + " " +
          fmtMod(mod(c.abilities[st.dc.ability])) + (st.dc.misc ? " + other " + fmtMod(st.dc.misc) : "");
      }
    }
    if (k === "attuned") return attunedCount(c) + "/" + MAX_ATTUNE;
    if (k === "conds") return CONDITIONS.filter((n) => c.conditions.includes(n)).join(", ") || "none";
    if (k === "exhaustionNote") {
      if (c.exhaustion < 1) return "";
      // Effects stack: each level includes the ones before it (5e rules).
      const fx = ["Disadvantage on ability checks.", "Speed halved.", "Disadvantage on attack rolls and saving throws.",
        "Hit point maximum halved.", "Speed reduced to 0.", "Death."];
      return "Exhaustion " + c.exhaustion + ": " + fx[c.exhaustion - 1] +
        (c.exhaustion > 1 ? " Also in effect: " + fx.slice(0, c.exhaustion - 1).map((t, i) => "(" + (i + 1) + ") " + t.charAt(0).toLowerCase() + t.slice(1)).join(" ") : "") +
        " A long rest with food and drink removes one level.";
    }
    if (k === "deathStatus") {
      const s = c.deathSaves.success.filter(Boolean).length;
      const f = c.deathSaves.fail.filter(Boolean).length;
      if (f >= 3) return "Dead: three failed saves.";
      if (s >= 3) return "Stable: three successful saves.";
      return s || f ? "Successes " + s + " · Failures " + f : "";
    }
    return "";
  }

  function getPath(obj, path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }
  function setPath(obj, path, val) {
    const k = path.split(".");
    let o = obj;
    for (let i = 0; i < k.length - 1; i++) o = o[k[i]];
    o[k[k.length - 1]] = val;
  }

  // Draws the health bar: green/amber/red for current HP, blue for temp HP stacked after it
  function updateHpBar(c) {
    const cur = $("#hpCur"), tmp = $("#hpTemp"), bar = $("#hpBar");
    if (!cur || !tmp || !c) return;
    const total = Math.max(1, c.hp.max + c.hp.temp);
    cur.style.width = (c.hp.max ? (c.hp.current / total) * 100 : 0) + "%";
    tmp.style.width = (c.hp.temp / total) * 100 + "%";
    const ratio = c.hp.max ? c.hp.current / c.hp.max : 0;
    cur.className = "hpcur " + (ratio > 0.5 ? "hp-ok" : ratio > 0.25 ? "hp-warn" : "hp-low");
    bar.setAttribute("aria-label", out(c, "hpText"));
  }
  function refreshLive(c) {
    updateHpBar(c);
    document.querySelectorAll("#view-sheet [data-out]").forEach((el) => {
      el.textContent = out(c, el.dataset.out);
    });
    document.querySelectorAll("#view-sheet [data-path]").forEach((el) => {
      const v = getPath(c, el.dataset.path);
      if (el.type === "checkbox") el.checked = !!v;
      else el.value = v == null ? "" : v;
    });
  }

  function setFlash(msg) {
    const f = $("#flash");
    if (f) { $("#flashText").textContent = msg; f.hidden = !msg; }
    else flash = msg;
  }

  /* ============================================================
     Events
     ============================================================ */
  // Remember which sections are collapsed. "toggle" doesn't bubble, so listen in the capture phase.
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d || !d.matches || !d.matches("details[data-sec]")) return;
    if ((ui[d.dataset.sec] !== false) === d.open) return; // nothing changed
    if (d.open) delete ui[d.dataset.sec];
    else ui[d.dataset.sec] = false;
    saveUi();
  }, true);

  document.addEventListener("click", (e) => {
    if (e.target.id === "rollClear") {
      rollLog.length = 0;
      renderRolls();
      return;
    }
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      view = nav.dataset.nav;
      editing = null;
      render();
      return;
    }
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;

    switch (act) {
      case "new": {
        const n = newCharacter();
        n.hp.max = n.hp.current = computeMaxHp(n);
        n.mana.current = maxMana(n);
        n.prowess.current = maxProwess(n);
        characters.push(n);
        currentId = n.id;
        view = "sheet";
        saveChars();
        render();
        return;
      }
      case "open":
        currentId = btn.dataset.id;
        view = "sheet";
        render();
        return;
      case "delete": {
        const t = characters.find((x) => x.id === btn.dataset.id);
        if (t && confirm("Delete " + t.name + "? This cannot be undone.")) {
          characters = characters.filter((x) => x !== t);
          if (currentId === t.id) currentId = null;
          saveChars();
          render();
        }
        return;
      }
      case "move-up":
      case "move-down":
        e.preventDefault(); // the button sits in the tab's title bar; don't let it open or close the tab
        moveTab(btn.dataset.col, btn.dataset.sec, act === "move-up" ? -1 : 1);
        render();
        return;
      case "reset-order":
        delete ui._order2;
        saveUi();
        render();
        return;
      case "back-sheet":
        view = cur() ? "sheet" : "list";
        editing = null;
        render();
        return;
      case "back":
        view = "list";
        render();
        return;
      case "export":
        exportAll();
        return;
      case "export-sheet": {
        const c = cur();
        if (c) exportSheet(c);
        return;
      }
      case "import":
        $("#importFile").click();
        return;
      case "editcustom": {
        editing = { kind: btn.dataset.kind, id: btn.dataset.id };
        delete ui[CUSTOM_PANEL[btn.dataset.kind]]; // make sure the form is open
        saveUi();
        render();
        const form = $("form[data-form=custom-" + { spells: "spell", moves: "move", abilities: "ability", items: "item" }[btn.dataset.kind] + "]");
        if (form && form.scrollIntoView) form.scrollIntoView({ block: "nearest" });
        return;
      }
      case "cancel-edit":
        editing = null;
        render();
        return;
      case "delcustom": {
        const list = custom[btn.dataset.kind];
        if (list && confirm("Delete this custom entry?")) {
          custom[btn.dataset.kind] = list.filter((x) => x.id !== btn.dataset.id);
          if (editing && editing.id === btn.dataset.id) editing = null;
          saveCustom();
          render();
        }
        return;
      }
    }

    const c = cur();
    if (c) sheetAction(act, btn, c, parseInt(btn.dataset.i, 10));
  });

  function sheetAction(act, btn, c, i) {
    const amt = (sel) => Math.max(0, parseInt(($(sel) || {}).value, 10) || 0);

    switch (act) {
      case "hp-damage": {
        let n = amt("#hpAmt");
        const t = Math.min(c.hp.temp, n); // temp HP absorbs damage first
        c.hp.temp -= t;
        n -= t;
        c.hp.current = Math.max(0, c.hp.current - n);
        flash = c.hp.current === 0 ? "You are at 0 HP." : "Damage applied.";
        break;
      }
      case "hp-heal":
        c.hp.current = Math.min(c.hp.max, c.hp.current + amt("#hpAmt"));
        flash = "Healed.";
        break;
      case "hp-temp":
        c.hp.temp = Math.max(c.hp.temp, amt("#hpAmt"));
        flash = "Temp HP is now " + c.hp.temp + " (temp HP doesn't stack; the higher value is kept).";
        break;

      case "mana-spend": {
        const n = amt("#manaAmt");
        if (n > c.mana.current) flash = "Not enough mana (need " + n + ", have " + c.mana.current + ").";
        else { c.mana.current -= n; flash = "Spent " + n + " mana."; }
        break;
      }
      case "mana-restore":
        c.mana.current += amt("#manaAmt");
        flash = "Mana restored.";
        break;
      case "prowess-spend": {
        const n = amt("#prowessAmt");
        if (n > c.prowess.current) flash = "Not enough prowess (need " + n + ", have " + c.prowess.current + ").";
        else { c.prowess.current -= n; flash = "Spent " + n + " prowess."; }
        break;
      }
      case "prowess-restore":
        c.prowess.current += amt("#prowessAmt");
        flash = "Prowess restored.";
        break;
      case "short-rest": {
        c.mana.current += Math.floor(maxMana(c) / 2);
        c.prowess.current += Math.floor(maxProwess(c) / 2);
        const got = recoverCharges(c, "short");
        flash = "Short rest: restored half of max mana and prowess." + (got.length ? " Recharged: " + got.join(", ") + "." : "");
        break;
      }
      case "long-rest": {
        c.mana.current = maxMana(c);
        c.prowess.current = maxProwess(c);
        c.hp.current = c.hp.max;
        c.hp.temp = 0;
        const got = recoverCharges(c, "long");
        flash = "Long rest: HP, mana and prowess fully restored." + (got.length ? " Recharged: " + got.join(", ") + "." : "");
        break;
      }

      case "clear-death":
        c.deathSaves = { success: [false, false, false], fail: [false, false, false] };
        flash = "Death saves cleared.";
        break;

      case "cast": {
        const s = findSpell(c.spells[i]);
        if (!s) break;
        const sel = document.getElementById("castLvl" + i);
        const lvl = s.level === 0 ? 0 : parseInt(sel ? sel.value : s.level, 10);
        if (lvl > c.mana.current) {
          flash = "Not enough mana for " + s.name + ": need " + lvl + ", have " + c.mana.current + ".";
          break;
        }
        c.mana.current -= lvl;
        flash = lvl === 0
          ? "Cast " + s.name + " (cantrip, free)."
          : "Cast " + s.name + (lvl > s.level ? " at level " + lvl : "") + " for " + lvl + " mana. " + c.mana.current + " left.";
        break;
      }
      case "add-spell": {
        const sel = $("#addSpell");
        if (!sel || !sel.value) break;
        pickedSpell = sel.value;
        if (c.spells.includes(sel.value)) { flash = "That spell is already on the sheet."; break; }
        c.spells.push(sel.value);
        c.spells.sort(spellSort);
        pickedSpell = ""; // back to the blank choice, which also clears the preview
        flash = "Spell added.";
        break;
      }
      case "rm-spell":
        c.spells.splice(i, 1);
        break;

      case "add-move": {
        const sel = $("#addMove");
        if (!sel || !sel.value) break;
        if (c.moves.includes(sel.value)) { flash = "That move is already on the sheet."; break; }
        c.moves.push(sel.value);
        c.moves.sort(moveSort);
        pickedMove = "";
        flash = "Move added.";
        break;
      }
      case "rm-move":
        c.moves.splice(i, 1);
        break;
      case "use-move": {
        const m = findMove(c.moves[i]);
        if (!m) break;
        const box = document.getElementById("moveAmt" + i);
        const n = Math.max(m.level, box ? parseInt(box.value, 10) || 0 : m.level); // never less than the move's level
        if (n > c.prowess.current) {
          flash = "Not enough prowess for " + m.name + ": need " + n + ", have " + c.prowess.current + ".";
          break;
        }
        c.prowess.current -= n;
        flash = n === 0 ? "Used " + m.name + " (free)." : "Used " + m.name + " with " + n + " prowess. " + c.prowess.current + " left.";
        break;
      }
      case "roll-attack": {
        const list = btn.dataset.list;
        if (list !== "spells" && list !== "moves") return;
        const x = (list === "moves" ? findMove : findSpell)(c[list][i]);
        if (x && x.attack === "hit") doRoll(rollExpr(toHitBonus(c, bsetOf(c, c.useSet[x.id]))), x.name + " attack");
        return;
      }

      case "add-feature": {
        const sel = $("#addFeature");
        const a = sel && custom.abilities.find((x) => x.id === sel.value);
        if (a) c.features.push(fixFeature({
          name: a.name, source: a.source, desc: a.desc, activation: a.activation,
          maxUses: a.maxUses, uses: a.maxUses, recharge: a.recharge, regain: a.regain, from: a.id
        }));
        break;
      }
      case "rm-feature":
        c.features.splice(i, 1);
        break;

      case "add-item-tpl": {
        const sel = $("#addItemTpl");
        const t = sel && custom.items.find((x) => x.id === sel.value);
        if (t) c.inventory.push(fixItem({
          name: t.name, qty: 1, magic: !!t.magic, attunable: !!t.attunable, attuned: false, desc: t.desc || "",
          rarity: t.rarity, maxCharges: t.maxCharges, charges: t.maxCharges, recharge: t.recharge, regain: t.regain
        }));
        break;
      }
      case "rm-item":
        c.inventory.splice(i, 1);
        break;

      case "rollinit":
        doRoll(rollExpr(initiativeBonus(c)), "Initiative");
        return;
      case "rollsave": {
        const a = btn.dataset.abil;
        if (ABILS.includes(a)) doRoll(rollExpr(saveBonus(c, a)), a.toUpperCase() + " save");
        return;
      }
      case "insp-inc":
        c.inspiration += 1;
        break;
      case "insp-dec":
        c.inspiration -= 1;
        break;
      case "rm-dmg": {
        const arr = c.resist[btn.dataset.kind];
        if (arr) arr.splice(i, 1);
        break;
      }
      case "use-feature": {
        const f = c.features[i];
        if (!f) break;
        if (f.uses > 0) { f.uses -= 1; flash = "Used " + f.name + ": " + f.uses + "/" + f.maxUses + " left."; }
        else flash = f.name + " has no uses left.";
        break;
      }
      case "undo-feature": {
        const f = c.features[i];
        if (f && f.uses < f.maxUses) { f.uses += 1; flash = "Gave back one use of " + f.name + ": " + f.uses + "/" + f.maxUses + "."; }
        break;
      }
      case "use-charge": {
        const it = c.inventory[i];
        if (!it) break;
        if (it.charges > 0) { it.charges -= 1; flash = "Used a charge of " + it.name + ": " + it.charges + "/" + it.maxCharges + " left."; }
        else flash = it.name + " has no charges left.";
        break;
      }

      case "add-comp":
        c.companions.push(newCompanion());
        flash = "Companion added. Fill in its stat block below.";
        break;
      case "rm-comp": {
        const m = c.companions[i];
        if (m && confirm("Remove " + (str(m.name) || "this companion") + "? This cannot be undone.")) c.companions.splice(i, 1);
        break;
      }
      case "comp-add-entry": {
        const m = c.companions[i], list = btn.dataset.list;
        if (m && COMP_LISTS.some((L) => L[0] === list)) m[list].push({ name: "", desc: "" });
        break;
      }
      case "comp-rm-entry": {
        const m = c.companions[i], list = btn.dataset.list, j = parseInt(btn.dataset.j, 10);
        if (m && COMP_LISTS.some((L) => L[0] === list) && m[list][j]) m[list].splice(j, 1);
        break;
      }
      case "comp-damage":
      case "comp-heal": {
        const m = c.companions[i];
        if (!m) break;
        let n = amt("#compAmt" + i);
        if (act === "comp-damage") {
          const t = Math.min(m.hp.temp, n); // temp HP absorbs damage first
          m.hp.temp -= t;
          n -= t;
          m.hp.current = Math.max(0, m.hp.current - n);
          flash = (str(m.name) || "Companion") + (m.hp.current === 0 ? " drops to 0 HP." : " takes damage.");
        } else {
          m.hp.current = Math.min(m.hp.max, m.hp.current + n);
          flash = (str(m.name) || "Companion") + " is healed.";
        }
        break;
      }
      case "comp-roll": {
        const m = c.companions[i], a = btn.dataset.abil;
        if (m && ABILS.includes(a)) doRoll(rollExpr(mod(m.abilities[a])), (str(m.name) || "Companion") + " " + a.toUpperCase() + " check");
        return;
      }
      case "comp-init": {
        const m = c.companions[i];
        if (m) doRoll(rollExpr(mod(m.abilities.dex)), (str(m.name) || "Companion") + " initiative");
        return;
      }

      case "abil-inc":
      case "abil-dec": {
        const a = btn.dataset.abil;
        if (!ABILS.includes(a)) break;
        const m = clamp(mod(c.abilities[a]) + (act === "abil-inc" ? 1 : -1), -10, 10);
        c.abilities[a] = 10 + 2 * m; // the score that gives exactly this modifier
        break;
      }
      case "dismiss-flash":
        setFlash("");
        return;
      case "clear-rolls":
        rollLog.length = 0;
        renderRolls();
        return;
      case "collapse-all":
      case "expand-all":
        document.querySelectorAll("#view-sheet details[data-sec]").forEach((d) => { d.open = act === "expand-all"; });
        return;
      case "rollabil": {
        const a = btn.dataset.abil;
        doRoll(rollExpr(mod(c.abilities[a])), a.toUpperCase() + " check");
        return;
      }
      case "rollskill": {
        const s = SKILLS.find((x) => x.id === btn.dataset.skill);
        if (s) doRoll(rollExpr(skillBonus(c, s)), s.name);
        return;
      }
      case "rolltohit": {
        const st = bsetOf(c, btn.dataset.set);
        doRoll(rollExpr(toHitBonus(c, st)), c.bonusSets.length > 1 ? "Hit Bonus (" + st.name + ")" : "Hit Bonus");
        return;
      }
      case "money-add":
      case "money-sub": {
        const key = btn.dataset.cur;
        const target = /^c\d+$/.test(key) ? c.money.custom[+key.slice(1)] : ["gold", "silver", "copper"].includes(key) ? c.money : null;
        const field = target === c.money ? key : "amount";
        if (!target) break;
        const n = amt("#moneyAmt");
        if (act === "money-add") target[field] += n;
        else if (n > target[field]) flash = "Not enough: you only have " + target[field] + ".";
        else target[field] -= n;
        break;
      }
      case "rm-money":
        c.money.custom.splice(i, 1);
        break;
      case "rolldie": {
        const n = parseInt(btn.dataset.die, 10);
        if (DICE.includes(n)) doRoll("1d" + n, "d" + n);
        return;
      }
      case "rolladv":
        doRoll("2d20kh1", "Advantage");
        return;
      case "rolldis":
        doRoll("2d20kl1", "Disadvantage");
        return;
      case "add-class":
        c.classes.push({ name: "", level: 1 });
        break;
      case "rm-class":
        c.classes.splice(i, 1);
        break;
      case "add-bset":
        c.bonusSets.push(newBonusSet("s" + uid(), "Class " + (c.bonusSets.length + 1), "str", "int"));
        flash = "Added another Hit Bonus & Save DC set.";
        break;
      case "rm-bset": {
        const st = c.bonusSets[i];
        if (st && c.bonusSets.length > 1 && confirm("Remove " + st.name + "? Spells and moves that used it will switch to the first set.")) c.bonusSets.splice(i, 1);
        break;
      }
      default:
        return;
    }
    normalize(c);
    saveChars();
    render();
  }

  // Editing a field: update data, save, and refresh derived numbers in place.
  document.addEventListener("change", (e) => {
    const t = e.target;

    if (t.id === "importFile") {
      if (t.files && t.files[0]) importFile(t.files[0]);
      t.value = "";
      return;
    }
    if (t.dataset && t.dataset.useset) {
      const cc = cur();
      if (cc) { cc.useSet[t.dataset.useset] = t.value; normalize(cc); saveChars(); refreshLive(cc); }
      return;
    }
    if (t.id === "addMove") {
      pickedMove = t.value;
      updateMovePreview();
      return;
    }
    if (t.id === "addSpell") {
      pickedSpell = t.value;
      updateSpellPreview();
      return;
    }

    const c = cur();
    if (!c || view !== "sheet") return;

    if (t.dataset.cond) {
      const n = t.dataset.cond;
      c.conditions = c.conditions.filter((x) => x !== n);
      if (t.checked) c.conditions.push(n);
      saveChars();
      refreshLive(c);
      return;
    }

    const path = t.dataset.path;
    if (!path) return;

    let v;
    if (t.type === "checkbox") v = t.checked;
    else if (t.dataset.type === "number") v = parseInt(t.value, 10) || 0;
    else if (t.dataset.type === "optnumber") {
      v = t.value.trim() === "" ? null : parseInt(t.value, 10);
      if (v != null && isNaN(v)) v = null;
    } else v = t.value;

    // Attunement rules
    if (/^inventory\.\d+\.attuned$/.test(path) && v) {
      const item = c.inventory[parseInt(path.split(".")[1], 10)];
      if (!item.attunable) {
        setFlash(item.name + " does not require attunement.");
        refreshLive(c);
        return;
      }
      if (attunedCount(c) >= MAX_ATTUNE) {
        setFlash("You can only be attuned to " + MAX_ATTUNE + " items at once.");
        refreshLive(c);
        return;
      }
    }

    // Raising the maximum number of uses/charges also hands out the new ones
    const mx = path.match(/^(features|inventory)\.(\d+)\.(maxUses|maxCharges)$/);
    const grown = mx && c[mx[1]][mx[2]] ? c[mx[1]][mx[2]] : null;
    const before = grown ? parseInt(grown[mx[3]], 10) || 0 : 0;

    setPath(c, path, v);

    if (grown) {
      const gain = (parseInt(grown[mx[3]], 10) || 0) - before;
      const key = mx[3] === "maxUses" ? "uses" : "charges";
      if (gain > 0) grown[key] = (parseInt(grown[key], 10) || 0) + gain;
    }

    // Skills: expertise needs proficiency, and removing proficiency removes expertise.
    const sk = path.match(/^skills\.(\w+)\.(prof|exp|half)$/);
    if (sk && c.skills[sk[1]]) {
      const k = c.skills[sk[1]];
      if (sk[2] === "exp" && v) { k.prof = true; k.half = false; }
      if (sk[2] === "prof" && v) k.half = false;
      if (sk[2] === "prof" && !v) k.exp = false;
      if (sk[2] === "half" && v) { k.prof = false; k.exp = false; }
    }

    normalize(c);
    saveChars();
    refreshLive(c);
    // Set names also appear in the spell and move pickers, so redraw when one is renamed
    if (/^bonusSets\.\d+\.name$/.test(path)) render();
  });

  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-form]");
    if (!f) return;
    e.preventDefault();
    const d = new FormData(f);

    // Resistances, vulnerabilities and immunities: add one (ignoring duplicates)
    if (f.dataset.form === "dmg") {
      const c = cur(), list = c && c.resist[f.dataset.kind], v = str(d.get("type"));
      if (list && v && !list.some((x) => x.toLowerCase() === v.toLowerCase())) { list.push(v); saveChars(); }
      render();
      return;
    }

    if (f.dataset.form === "money-custom") {
      const c = cur(), nm = str(d.get("name"));
      if (c && nm) { c.money.custom.push({ name: nm, amount: 0 }); normalize(c); saveChars(); }
      render();
      return;
    }

    // Dice roller: nothing is re-drawn, so the box keeps what was typed
    if (f.dataset.form === "dice") {
      const expr = str(d.get("expr")), msg = $("#diceMsg");
      if (rollDice(expr)) { if (msg) msg.textContent = ""; doRoll(expr, ""); }
      else if (msg) msg.textContent = "Couldn't read that. Try something like 2d6+3.";
      return;
    }

    const name = str(d.get("name"));
    if (!name) return;

    // Add a new custom entry, or update the one being edited.
    const upsert = (kind, prefix, fields) => {
      const id = str(d.get("id"));
      const existing = id && custom[kind].find((x) => x.id === id);
      if (existing) Object.assign(existing, fields);
      else custom[kind].push(Object.assign({ id: prefix + uid() }, fields));
      editing = null;
      saveCustom();
      render();
    };

    switch (f.dataset.form) {
      case "custom-spell":
        upsert("spells", "c:", {
          name,
          level: clamp(parseInt(d.get("level"), 10) || 0, 0, 9),
          source: str(d.get("source")),
          school: str(d.get("school")) || "Other",
          castingTime: str(d.get("castingTime")),
          range: str(d.get("range")),
          components: str(d.get("components")),
          duration: str(d.get("duration")),
          desc: String(d.get("desc") || ""),
          attack: ["hit", "save"].includes(d.get("attack")) ? d.get("attack") : "",
          save: ABILS.includes(d.get("save")) ? d.get("save") : "dex",
          custom: true
        });
        break;
      case "custom-move":
        upsert("moves", "m:", {
          name,
          level: clamp(parseInt(d.get("level"), 10) || 0, 0, 9),
          source: str(d.get("source")),
          kind: str(d.get("kind")) || "Maneuver",
          castingTime: str(d.get("castingTime")),
          range: str(d.get("range")),
          duration: str(d.get("duration")),
          desc: String(d.get("desc") || ""),
          attack: ["hit", "save"].includes(d.get("attack")) ? d.get("attack") : "",
          save: ABILS.includes(d.get("save")) ? d.get("save") : "dex",
          custom: true
        });
        break;
      case "custom-ability":
        upsert("abilities", "a:", {
          name, source: str(d.get("source")), desc: String(d.get("desc") || ""),
          activation: ACT_IDS.includes(d.get("activation")) ? d.get("activation") : "",
          maxUses: Math.max(0, parseInt(d.get("maxUses"), 10) || 0),
          recharge: REC_IDS.includes(d.get("recharge")) ? d.get("recharge") : "long",
          regain: str(d.get("regain"))
        });
        break;
      case "custom-item":
        upsert("items", "i:", {
          name, magic: d.get("magic") === "on", attunable: d.get("attunable") === "on", desc: String(d.get("desc") || ""),
          rarity: RARITY_IDS.includes(d.get("rarity")) ? d.get("rarity") : "",
          maxCharges: Math.max(0, parseInt(d.get("maxCharges"), 10) || 0),
          recharge: REC_IDS.includes(d.get("recharge")) ? d.get("recharge") : "dawn",
          regain: str(d.get("regain"))
        });
        break;
      case "item-blank": {
        const c = cur();
        if (!c) break;
        c.inventory.push(fixItem({
          name, qty: Math.max(0, parseInt(d.get("qty"), 10) || 0), desc: String(d.get("desc") || "")
        }));
        normalize(c);
        saveChars();
        render();
        break;
      }
    }
  });

  /* ============================================================
     Backup files (one sheet, or everything) and import
     ============================================================ */
  const stamp = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function exportAll() {
    downloadJson("character-sheets-backup-" + stamp() + ".json",
      { app: "offline-character-sheets", version: 1, characters, custom });
  }

  // Backup of a single sheet. It also carries any custom spells that character knows,
  // so the sheet is complete when imported somewhere else.
  function exportSheet(c) {
    const safe = c.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "character";
    downloadJson(safe + "-backup-" + stamp() + ".json", {
      app: "offline-character-sheets", version: 1, characters: [c],
      custom: { spells: custom.spells.filter((s) => c.spells.includes(s.id)), moves: custom.moves.filter((m) => c.moves.includes(m.id)), abilities: [], items: [] }
    });
    setFlash("Saved a backup file for " + c.name + ".");
  }

  function importFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        if (!d || !Array.isArray(d.characters)) throw new Error("This is not a valid backup file.");
        d.characters.forEach((raw) => {
          const fixed = repair(raw);
          const idx = characters.findIndex((x) => x.id === fixed.id);
          if (idx >= 0) characters[idx] = fixed;
          else characters.push(fixed);
        });
        if (d.custom && typeof d.custom === "object") {
          ["spells", "moves", "abilities", "items"].forEach((k) => {
            (Array.isArray(d.custom[k]) ? d.custom[k] : []).forEach((x) => {
              if (x && x.id && !custom[k].some((y) => y.id === x.id)) custom[k].push(x);
            });
          });
        }
        saveChars();
        saveCustom();
        view = "list";
        render();
        alert("Import complete: " + d.characters.length + " character(s).");
      } catch (err) {
        alert("Import failed: " + err.message);
      }
    };
    reader.readAsText(file);
  }

  /* ============================================================
     Start
     ============================================================ */
  (function init() {
    const saved = load(KEY_CHARS, []);
    characters = (Array.isArray(saved) ? saved : []).map(repair);
    const cu = load(KEY_CUSTOM, {}) || {};
    custom = {
      spells: Array.isArray(cu.spells) ? cu.spells : [],
      moves: Array.isArray(cu.moves) ? cu.moves : [],
      abilities: Array.isArray(cu.abilities) ? cu.abilities : [],
      items: Array.isArray(cu.items) ? cu.items : []
    };
    const u = load(KEY_UI, {});
    ui = u && typeof u === "object" && !Array.isArray(u) ? u : {};
    render();
  })();
})();
