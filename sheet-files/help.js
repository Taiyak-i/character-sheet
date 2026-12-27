// Text for the Guide button. Each entry covers one tab: what it is for, then how each part works.
// parts: [title, text, live]. live lists values from the open sheet to show under "Right now".
const HELP = {
  // ---- Character sheet
  basics: { about: "Who your character is.", parts: [
    ["Classes", "Pick a class from the list, then use Level up. The class fills in its hit die, saving throws, proficiencies and abilities. A box for your subclass appears at the right level. Add another class to multiclass."],
    ["Character level", "All your class levels added together, up to 20."],
    ["Proficiency bonus", "Starts at +2 and goes up by 1 at character levels 5, 9, 13 and 17."]] },
  health: { about: "Hit points, and the damage types that affect you differently.", parts: [
    ["Max HP", "At level 1 you get the full hit die plus your Constitution modifier. Each later level adds the die's average plus Constitution. Put bonuses from feats or items in Other max HP.", ["hpFormula"]],
    ["Damage and healing", "Type an amount, then press Damage or Heal. Damage uses up temporary HP first."],
    ["Resistances", "Resistance halves that damage type, vulnerability doubles it, and immunity ignores it. These lists are reminders, so work out the damage before you enter it."]] },
  inspiration: { about: "Points your DM gives you, from 0 to 100.", parts: [] },
  scores: { about: "Your six abilities and everything built on them. Click any bonus to roll it.", parts: [
    ["Ability scores", "The arrows change a modifier by 1, from -10 to +10."],
    ["Saving throws", "Ability modifier, plus your proficiency bonus if P is ticked, plus Other."],
    ["Skills", "Ability modifier plus one of these: P adds your proficiency bonus, E (expertise) adds it twice, and ½ adds half of it, rounded down. P and E replace ½."],
    ["Passive scores", "10 plus the skill's bonus plus Other. For advantage put +5 in Other, and for disadvantage put -5."]] },
  profs: { about: "The armor, weapons, tools and languages your character can use. Your class fills in its own, and you can type anything else.", parts: [] },
  status: { about: "What is wrong with your character right now.", parts: [
    ["Exhaustion", "Choose a level from 0 to 6 to see its effects. They add up as the level rises."],
    ["Death saves", "At 0 HP, roll a d20 each turn. 10 or more is a tick toward life, and less is a tick toward death. Three of either decides it."],
    ["Conditions", "Tick the ones that apply. The title lists the active ones."]] },
  "combat-main": { about: "How hard you are to hit, how soon you act and how far you move.", parts: [
    ["Armor Class", "Choose your armor and it is worked out for you. Use Other bonus for magic items, or Override AC to type the number yourself.", ["acFormula"]],
    ["Initiative", "Your Dexterity modifier plus Other bonus. Type in Set by hand to use your own number. Click the number to roll.", ["initFormula"]],
    ["Speed", "In feet per turn. Add bonuses from class abilities yourself."]] },
  combat: { about: "The numbers your spells, moves and attacks use. Each set has its own Hit Bonus and Save DC, so a multiclass character can have one for each class.", parts: [
    ["Hit Bonus", "Ability modifier plus your proficiency bonus plus Other bonus. Add it to a d20 to hit.", "tohitFormula"],
    ["Save DC", "8 plus your proficiency bonus plus the ability modifier plus Other bonus. Targets roll against this number.", "dcFormula"],
    ["Choosing a set", "With more than one set, each spell and move has a menu to pick the one it uses."]] },
  magic: { about: "Mana and spells. This sheet uses mana in place of spell slots.", parts: [
    ["Max mana", "Your character level times the modifier of your mana ability.", ["manaFormula"]],
    ["Casting", "Cantrips are free. Other spells cost mana equal to their level, or to the higher level you cast them at."],
    ["Getting it back", "A short rest restores half your max mana, and a long rest restores all of it."],
    ["Spellbook", "Wizards only. Keep every spell you learn here, and tick the ones you prepare for the day. They then appear under Spells. Your book gains 6 spells at wizard level 1 and 2 more each level, plus any you find. Spells tagged ritual can be cast from the book as a ritual without being prepared."],
    ["Spells", "Your cantrips, prepared spells and spells from other sources. The spells your race, subclass or items give you are on top of your class's number."],
    ["Order", "Drag the dots beside a spell to move it within its level. With a keyboard, press the up and down arrows on the dots."]] },
  melee: { about: "Prowess and moves. Prowess is mana's counterpart for fighters and other martial characters.", parts: [
    ["Max prowess", "Your character level times the modifier of your prowess ability.", ["prowessFormula"]],
    ["Moves", "Standard Moves are free. Others cost at least their level in prowess, and you can spend more with the Spend box. Make moves on the Custom Content page. Drag the dots beside a move to reorder it within its level."],
    ["Getting it back", "A short rest restores half your max prowess, and a long rest restores all of it."]] },
  features: { about: "What your classes, feats and other sources let you do.", parts: [
    ["Class abilities", "These come from your classes and update as you level up. Open Description to read one or to make a choice it offers. Drag the dots beside an ability to reorder it."],
    ["Uses", "Use marks one off, and + gives it back. They recharge on the rest shown."],
    ["Optional abilities", "Extra class rules that need your DM's OK. Tick the ones you use."],
    ["Other abilities", "Ones you made on the Custom Content page."]] },
  companions: { about: "Stat blocks for familiars, pets, mounts and hirelings. Click their numbers to roll, the same way as your own.", parts: [] },
  dice: { about: "Rolls any dice. Every roll you make on the sheet is listed here too.", parts: [
    ["Typing a roll", "Mix dice and numbers, such as 2d6+3 or 1d8+1d4+2."],
    ["Highest or lowest", "Add kh or kl and a number to keep only the best or worst dice. 4d6kh3 rolls four and keeps the best three."]] },
  inventory: { about: "What you carry, and what it is worth.", parts: [
    ["Items", "Rename any item, or open its details for a description, rarity and charges."],
    ["Attunement", "Only items marked Attunable can be attuned. The limit is 3 at a time, or more for high-level artificers."],
    ["Money", "Set an amount in Change by, then use the plus and minus buttons. 10 copper make 1 silver, and 10 silver make 1 gold. The total leaves out custom currencies."]] },
  relations: { about: "How people, places and organizations feel about you.", parts: [
    ["The number", "From -100 to 100. The bar fills right when things go well and left when they go badly."],
    ["The word", "Changes every 10 points, from Nemesis at -100 to Unbreakable at 100."]] },
  notes: { about: "Room to write. Everything saves as you go.", parts: [] },

  // ---- Characters page
  list: { about: "All the characters saved in this browser, on this device.", parts: [
    ["Guided creation", "Walks you through making a character step by step. New blank character starts with an empty sheet."],
    ["Backups", "Characters save by themselves, but clearing your browser's data deletes them. Back up all characters saves a file you can import again, here or on another device. To back up just one, open its sheet and press Save backup of this sheet."]] },

  // ---- Guided creation
  create: { about: "Makes a character one step at a time.", parts: [
    ["Moving around", "Use Next and Back, or click any step at the top. You can leave with Save and exit and carry on later."],
    ["Ability points", "You have 12 points to spend on modifiers. Lowering one gives you a point back. Every race adds +1 to two abilities you choose."],
    ["Finishing", "The Review step lists anything still open. You can finish those things later on the sheet."]] },

  // ---- Custom Content page
  custom: { about: "Things you make here can be added to any character sheet.", parts: [
    ["Editing", "Edit changes the entry in the menus. Deleting a spell or move takes it off the menu, and characters who had it will show it as missing."]] },
  "c-spell": { about: "Make your own spells. They appear in the spell menu on every sheet, and in guided creation.", parts: [
    ["Attack or save", "Say whether the spell uses your Hit Bonus or a saving throw, and the sheet shows the right number next to it."]] },
  "c-move": { about: "Make moves for the Melee tab. Level 0 makes a Standard Move, which is free.", parts: [] },
  "c-ability": { about: "Make abilities such as feats, race traits or subclass features.", parts: [
    ["Uses", "0 means no limit. Regains on recharge can be a number or dice, such as 1d4. Leave it blank to regain everything."],
    ["Editing", "Changes also update copies already on your sheets. Uses left are kept."]] },
  "c-item": { about: "Make items to add to an inventory.", parts: [
    ["Charges", "0 means none. Regains on recharge can be a number or dice, such as 1d6+1. Leave it blank to regain everything."],
    ["Editing", "Changes the entry in the menu. Items already on a sheet are edited on that sheet."]] }
};
