# Heart Theft: Admin Guide (v4.0)

Everything you need to install, configure, run and troubleshoot the world. Players should read `PLAYER.md`. Release testing is in `TESTING.md`.

## 1. Installing

1. Put the contents of `heart-theft-v4.0.js` in your World Code entry file.
2. The first two lines import two Bloxd plugins (`@plugins/helpers` and `@plugins/dialogue`). Keep them at the very top of the file. If your editor refuses them, check that you are using the World Code editor with plugins available.
3. Before you publish, change the four things in section 2 below.
4. Join once as an admin and look at the log. You should see no errors. Two reminders appear until you've changed the default password and the Guardian area.

Version 4.0 is a single file. Keep a copy of your previous version so you can roll back.

## 2. Before release: the four must-do settings

| Setting | Where | Default | What to do |
|---|---|---|---|
| `SERVER_PASSWORD` | Server settings | `"changeme"` | Set your own, or `""` for no password. The password is plain text in the code, so only share the code with people you trust. |
| `ADMIN_NAMES` | Server settings | `["EyesInTheSkys"]` | Exact player names, capital letters included. |
| `GUARDIAN.area` | The Guardian | 2000–2100 on both axes (a placeholder) | Set your real forbidden area, or set `enabled: false`. |
| `SPAWN_POS` and the two `SPAWN_CORNER` values | World | `[-243, 5, 80]` and its build-protection box | Match your map. The box stops all players from building in it. |

Also set the **redeem spot** and optionally the **Quartermaster NPC** in-game (section 5).

## 3. Settings reference

All settings are constants near the top of the file. Times are in milliseconds unless noted.

### Rewards schedule

| Setting | Default | Notes |
|---|---|---|
| `REWARD_PERIOD` | `"weekly"` | `"weekly"` or `"daily"`. |
| `REWARD_WEEK_STARTS_ON` | `1` | Weekly only. 0 = Sunday, 1 = Monday ... 6 = Saturday. |
| `RESET_UTC_HOUR` | `5` | 5 = midnight EST (05:00 UTC). It is a fixed UTC hour, so it does not follow daylight saving. During daylight time, use `4` for midnight Eastern. |

Reset moments with the defaults: **every Monday at 05:00 UTC**. Claims are stored as timestamps, so changing the schedule later just re-evaluates them under the new boundaries.

### Server

| Setting | Default | Notes |
|---|---|---|
| `AUTH_TIMEOUT_MS` | `25000` | Time to type `/pw` before being kicked. Admins skip the password. |
| `NPC_NAME`, `NPC_SKIN`, `NPC_COOLDOWN_MS` | `"Quartermaster"`, `"trader_black"`, `1500` | The reward NPC and the tutorial speaker. |
| `EXTRA_ITEM_NAMES` | `[]` | Add names of items released after the built-in list so they can be traded or used as rewards. |

### Hearts and kills

| Setting | Default | Notes |
|---|---|---|
| `STARTING_MAX_HP` | `100` | 10 hearts at first join and after `/reset`. |
| `BASE_MAX_HP` | `200` | Heart cap with no Soul Keys. |
| `SOUL_KEY_BONUS_HP`, `MAX_SOUL_KEYS` | `100`, `2` | Each key adds 10 hearts to the cap. |
| `STEAL_PER_KILL` | `10` | HP moved per kill (10 HP = 1 heart). |
| `HP_PER_HEART` | `10` | Keep at 10 unless you also rework the display. |
| `MULTI_KILL_WINDOW_MS`, `MULTI_KILL_BONUS_HP` | `10000`, 10/20/30/40 | Extra HP taken for the 2nd to 5th quick kill. |
| `HEART_MILESTONES`, `STREAK_MILESTONES` | 15/20/30/40, 3/5/10/15/20 | Announcements only. |
| `LEADERBOARD_SIZE` | `5` | Rows in the sidebar leaderboard. |

### Events

| Setting | Default |
|---|---|
| `BLOOD_MOON_INTERVAL`, `BLOOD_MOON_STEAL_MULT` | 15 min, ×2 |
| `GOLDEN_HOUR_INTERVAL` | 14 min |
| `SOUL_SURGE_INTERVAL` | 20 min |
| `HEART_FLOOD_INTERVAL` | 10 min |
| `PLAGUE_INTERVAL`, `PLAGUE_TICK_MS` | 18 min, 30 s |
| `EVENT_DURATION_MS` | 2 min |

Each timer only counts while no event is running, so events never overlap. Tint and music for each event are the `*_TINT` and `*_MUSIC` constants.

### Items and crafting

The item constants (`HEART_VESSEL_ITEM`, `SOUL_KEY_ITEM`, `REVENGE_ITEM`, `JEWEL_ITEM`, `CORE_ITEM`) choose which base blocks carry the special items. Recipes are in `registerRecipes`. `SPECIAL_DETAILS` holds the custom names and descriptions. The Workbench always lists recipes by base name. The game has no way to rename them there.

### Rewards content, redeem teleport and combat rules

| Setting | Default | Notes |
|---|---|---|
| `BONUS_TRIGGER_BLOCK` | `"Gold Block"` | Players stand on it to claim, **only while no NPC is placed**. |
| `DEFAULT_REWARDS` | 1 Diamond → 1 Ultra Lucky Block | Starting values. Later changes made in-game are saved and override these. |
| `BONUS_REDEEM_BLOCK` | `null` | Optional `[x, y, z]` of your reward block. You can set the spot in-game instead. |
| `COMBAT_TAG_MS` | `10000` | Teleporting and withdrawing are blocked for this long after PvP. |
| `TELEPORT_COOLDOWN_MS` | `30000` | Redeem TP cooldown. |

### The Guardian

All in the `GUARDIAN` block:

| Setting | Notes |
|---|---|
| `enabled` | Master switch. |
| `area` | `minX`, `maxX`, `minZ`, `maxZ`: block coordinates, both ends included. Covers every height. Swapped min and max are corrected. |
| `name`, `nameColour`, `killfeedIcon` | Shown in the killfeed. The icon is an **item name**, because the killfeed shows an item's icon. |
| `deathMessage`, `deathMessageColour` | Private chat message sent after the kill. Light blue by default. |
| `heartLoss`, `heartLossCount`, `heartLossMessage` | Optional heart penalty. `{hearts}` in the message is replaced by the amount actually lost. Reaching 0 hearts eliminates the player. |
| `protectBlocks` | Nothing in the area can be built or broken by non-admins, mobs, explosions (including from outside), fluids or growth. |
| `allowNaturalChanges` | `true` lets saplings, stems, melting ice and flowing fluids work. |
| `blockedMessage` | Private chat message when a player tries to build. |

Who is exempt: admins (for kills and block changes). Who is skipped: players who are signed out, still loading, eliminated or already dead. The check runs every 100 ms.

**Make sure your respawn point is outside the area.** This code does not set a respawn position, so players respawn at the world default.

### Saving

| Setting | Notes |
|---|---|
| `DB_SAVE`, `DB_BACKUP`, `DB_BOUNTIES`, `DB_SALES`, `DB_REWARDS` | Database keys. Do not change on a live world. |
| `SAVE_SLOT` | The Moonstone Chest slot that old (v1) saves used. Read once for migration. |
| `INVENTORY_SLOTS` | `46`: slots 0–45. Armour slots are ignored by trades and rewards. |

## 4. Admin tools

Admins sign in without a password, get a **Server Admin** tag, and their joins are announced. Admin kills never move hearts and never claim bounties. Admins get an **Admin** tab in the menu (press **H**), and all commands also work in chat. Players who try an admin command see "Unknown command".

| Command | Menu | What it does |
|---|---|---|
| `/grant "<name>" hearts\|kills\|deaths\|soulkeys <amount>` | Grant: <name> (e.g. `hearts 2`) | Adjust a stat (negative takes). Hearts are limited to the player's cap, and can't be granted to eliminated players. |
| `/event bloodmoon\|goldenhour\|soulsurge\|heartflood\|plague\|stop` | Start / Stop event | Start an event now (replacing any running one) or stop it. `/event p` also works for plague. |
| `/tp to\|here "<name>"` | Teleport to / Bring here | Move yourself or a player. |
| `/reset "<name>"` | Reset stats | Wipes stats back to 10 hearts. Backs up first. Asks for confirmation. Their tutorial replays on next join. |
| `/restore "<name>"` | Restore backup | Loads the single backup slot. Asks for confirmation. |
| `/remove "<name>"` | Eliminate | Eliminates a player (backup kept). Asks for confirmation. |
| `/setrequired <amount> <item>` | Set reward requirement | e.g. `3 Diamond`. Real item names only. |
| `/setrewards <amount> <item>, <amount> <item>` | Set possible rewards | One is picked at random per claim. e.g. `1 Ultra Lucky Block, 5 Diamond`. |
| `/setspot` | Set redeem spot | Saves where you are standing as the Redeem TP target. |
| `/setnpc` / `/removenpc` | Place / Remove reward NPC | Puts the Quartermaster where you stand. Removing it brings back the Gold Block. |
| `/serverboot` | Server reboot | Saves everyone, ends events, resets event timers and kicks all non-admins. Asks for confirmation. |

Players can't be reset, restored or removed unless they are **online** and signed in.

## 5. Setting up the reward system

1. Pick the Gold Block fallback or the NPC. For the NPC, stand where it should be and press **Place reward NPC** (or `/setnpc`). It is protected from damage and shows a "Weekly reward" prompt.
2. Stand where players should arrive and press **Set redeem spot** (or `/setspot`).
3. Set the **requirement** and the **possible rewards** in the Admin tab.
4. Check the **Rewards** tab as a normal player. It shows the requirement, the prizes and the time until the next reset.

The NPC is created when its area is loaded. If the chunk isn't loaded yet it will appear as soon as it is. Each restart removes any old copy first so you never get duplicates.

## 6. Data and backups

| Data | Stored in | Key |
|---|---|---|
| Player progress (hearts, kills, deaths, soul keys, eliminated, milestones, last claim time, tutorial seen) | Player database | `ht_save` |
| One backup per player (made by reset and remove) | Player database | `ht_backup` |
| Bounties | Lobby database | `ht_bounties` |
| Sales | Lobby database | `ht_sales` |
| Reward settings, redeem spot, NPC position | Lobby database | `ht_rewards` |

- **Bounties, sales and reward settings belong to one lobby.** Player progress follows the player.
- The backup is **one slot**. A second reset or remove overwrites it.
- A save that **cannot be read is never overwritten**: the player is kicked with a message and the problem is logged.
- Players are saved on every change, by the world's periodic save, on leaving, and when the world closes.
- Heart Flood's bonus heart is never written to a save.

### Upgrading from earlier versions

| From | What happens |
|---|---|
| v1 | Saves lived in a Moonstone Chest. On the player's first join the old save, bounties and sales are read once and moved to the database. The chest is left alone. |
| v2 / v3.x | Saves load as they are. Old "last claimed" day numbers are converted, so a claim made this week still counts. |
| Rolling back to v3.x | v4 saves load fine, but claims are forgotten. |

## 7. Running the world

- Watch the log for lines starting `[HeartTheft]`: unreadable saves, failed setups and the startup reminders.
- To clear the server before maintenance, use `/serverboot`. Players can rejoin straight away.
- Change `REWARD_PERIOD` or `RESET_UTC_HOUR` and republish. No data needs migrating.

## 8. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Players are killed over and over after respawning | The respawn point is inside the Guardian area. Move the area or the respawn. |
| Guardian never triggers | `enabled` is false, area coordinates are wrong, or you are testing as an admin. |
| Two killfeed lines per Guardian death | The game may add its own death line. Report it. This can't be turned off from code. |
| NPC missing | Not placed yet, or its chunk isn't loaded. It retries every 2 seconds. Use `/setnpc` again. |
| Reward claim fails | The player needs the required item and a free slot. The chat message says which. Nothing is taken unless the prize is delivered. |
| Redeem TP says no spot set | Press **Set redeem spot** first. |
| A trade is rejected as unknown item | The name isn't in the built-in list. Add it to `EXTRA_ITEM_NAMES`. |
| "Something went wrong while loading you in" | A player's setup failed. See the log. They can rejoin and are never saved over. |
| `/pw` doesn't work | The password has changed, or the player has already signed in. |
| Events seem slow to start | Event timers restart from zero whenever the world restarts, so the first event can take up to 10 minutes. Use `/event` to confirm events work. |

## 9. Known limitations

- The Workbench shows base item names. Only inventory items show the custom names.
- The game's own respawn screen can't be removed or restyled. The Guardian sends only a chat message.
- The Guardian's killfeed icon must be an item icon. It has no true "killer" because the game only names real entities.
- Signed-out players can still pick up items from the ground, because the game doesn't allow blocking that. They are blocked from everything else.
- Trade listings don't lock items. The seller must still hold them when the buyer accepts.
- The built-in item name list was taken from Bloxd's published list. Newer items need `EXTRA_ITEM_NAMES`.
- Heart Theft keeps no state outside the lobby database and player database. If you restore the world from a backup, restore both.
