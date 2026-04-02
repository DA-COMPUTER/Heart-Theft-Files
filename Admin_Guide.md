# 🔑 Heart Theft — Admin Guide

*For server operators and administrators only.*

---

## Quick Setup Checklist

Before going live, set these values at the top of `Heart_Theft_Final.txt`:

```js
const SERVER_PASSWORD = "changeme"        // ← your password
const ADMIN_NAMES     = ["EyesInTheSkys"] // ← your player name(s)
const SPAWN_POS       = [-243, 5, 80]     // ← lobby/spawn coordinates
const SPAWN_P1        = [-322, -100, 1]   // ← spawn zone rect corner 1
const SPAWN_P2        = [-163, 1000, 160] // ← spawn zone rect corner 2
const DEBUG           = false             // ← set true to enable console logging
```

---

## CONFIG Reference

### Authentication
| Constant | Default | Description |
|---|---|---|
| `SERVER_PASSWORD` | `"changeme"` | Set to `""` to disable authentication entirely |
| `AUTH_TIMEOUT` | `25000` | MS before unauthenticated players are kicked |
| `ADMIN_NAMES` | `["EyesInTheSkys"]` | Player names with full admin access; bypasses `/pw` |

### Spawn & Zone
| Constant | Default | Description |
|---|---|---|
| `SPAWN_POS` | `[-243, 5, 80]` | Where unauthenticated players are held |
| `SPAWN_P1/P2` | (see above) | Rectangle where building/mining is blocked for everyone |

### Heart Mechanics
| Constant | Default | Description |
|---|---|---|
| `STEAL_PER_KILL` | `10` | Base HP stolen per kill (1 heart) |
| `STARTING_MAX_HP` | `100` | Starting hearts (10) |
| `BASE_MAX_HP` | `200` | Hard cap without Soul Keys (20 hearts) |
| `SOUL_KEY_BONUS` | `100` | HP added to cap per Soul Key |
| `MAX_SOUL_KEYS` | `2` | Maximum Soul Keys per player |
| `HP_PER_HEART` | `10` | HP per heart display unit |
| `HEART_MILESTONES` | `[15,20,30,40]` | Heart counts that trigger server announcements |

### Events
Each event has `_INTERVAL` (time between) and `_DURATION` (how long it runs):

| Event | Interval | Duration | Extra constant |
|---|---|---|---|
| Blood Moon | 900000 (15 min) | 120000 (2 min) | `BLOOD_MOON_STEAL_MULT=2` |
| Golden Hour | 840000 (14 min) | 120000 (2 min) | — |
| Soul Surge | 1200000 (20 min) | 120000 (2 min) | — |
| Heart Flood | 600000 (10 min) | 120000 (2 min) | — |
| Plague | 1080000 (18 min) | 120000 (2 min) | `PLAGUE_TICK=30000` |

> Event timers only advance when no event is active. Only one event runs at a time.

### Persistence
| Constant | Default | Description |
|---|---|---|
| `SAVE_SLOT` | `0` | Moonstone Chest slot for primary save data |
| `SAVE_ITEM` | `"Bedrock"` | Item that carries the JSON payload |

> Slot `SAVE_SLOT+1` (slot 1) is used as a backup by `/reset`, `/remove`, and the automatic backup before destructive admin commands. Do not use slot 0 or slot 1 of players' Moonstone Chests for anything else.

---

## System Architecture

### Data Flow

```
onPlayerJoin
  ├─ is admin → pendingSetup (bypass password)
  ├─ known dbId → pendingSetup (auto-auth)
  └─ unknown → pendingAuth (spawn-locked, timer started)

tick (20×/sec)
  ├─ pendingSetup → setupPlayer()
  │     └─ loadPlayerData() from Moonstone Chest slot 0
  │     └─ hydrate in-memory state
  │     └─ admin join notification (if admin)
  │     └─ updateLB, refreshAll, updateCrown
  ├─ auth timeout check
  ├─ event timers
  ├─ knight retarget (5s)
  ├─ sidebar refresh + jewel/confirm expiry (2s)
  ├─ autosave (30s)
  ├─ spawn teleport for unauthenticated players (0.5s)
  └─ eliminated player inventory clear (0.4s)

onPlayerLeave
  └─ savePlayerData() → slot 0
  └─ clean all session state

doPeriodicSave (engine calls frequently)
  └─ savePlayerData() for all authenticated, fully-setup players
```

### Title System

The `computeTitleHolders()` function runs every time `updateCrown()` is called (which happens after every kill, leaderboard rebuild, and board change). It finds the players with:

- **Most kills** (must have ≥1) → ⚔ Blade Master
- **Highest active streak** (must be ≥3) → ⚡ Speed Wizard
- **Most deaths** (must have ≥1) → 💀 Reincarnate
- **Lowest score** (must have kills or deaths > 0, to exclude new joiners) → 📉 Rock Bottom

Titles only apply with **3+ non-eliminated active players**. Admins always get the Server Admin tag regardless of player count. Priority: Admin > Leader > Blade Master > Speed Wizard > Reincarnate > Rock Bottom — a player can only show one tag at a time.

`updateAllNameTags()` applies all name tags and name colours in a single pass, replacing the old `updateCrown()` direct calls.

### Eliminated Player Inventory Clearing

Every 400ms, the tick loop calls `api.clearInventory(id)` on all eliminated players. This prevents living players from passing Heart Vessels or other items to eliminated players to give them a revival advantage. The call is wrapped in try/catch so a missing or incorrect API name won't crash the server.

### Leaderboard Exclusion

`rebuildBoard()` filters out eliminated players (`!isEliminated(id)`) so they don't distort scores or hold "last place" status. Eliminated players still see their own stats in the sidebar but their score doesn't appear in the leaderboard rankings.

### Save Format (slot 0)

```json
{
  "maxHp": 150,
  "kills": 12,
  "deaths": 3,
  "soulKeys": 1,
  "eliminated": false,
  "milestones": { "15": true },
  "bounties": [{ "id": 2, "targetName": "OtherPlayer", "hearts": 3 }],
  "sales": [{ "id": 1, "sellerName": "MyName", "item": "Coal", "amt": 32, "pay": "Iron Bar", "payAmt": 5 }],
  "nextSaleId": 2
}
```

---

## Admin Commands

All admin commands show "Unknown command." to non-admins.

### `/grant "<PlayerName>" <feature> <amount>`
Adjust a player's stats. Amount can be negative.

```
/grant "Player" hearts 5       — give 5 hearts (respects Soul Key cap)
/grant "Player" hearts -3      — take 3 hearts (can trigger elimination)
/grant "Player" kills 10       — adjust kill count
/grant "Player" deaths -5      — adjust death count (affects score)
/grant "Player" soulkeys 1     — add a Soul Key (capped at MAX_SOUL_KEYS)
```

### `/event <n>|stop`
Trigger or stop events. `start*()` always calls `endAnyActiveEvent()` first.

```
/event bloodmoon | goldenhour | soulsurge | heartflood | plague | stop
```

### `/tp to "<PlayerName>"` / `/tp here "<PlayerName>"`
Teleport yourself to a player, or pull a player to you.

### `/reset "<PlayerName>"`
Two-step confirmation (30s window). Wipes the player's data and backs up their current save to slot 1. Use `/restore` to undo.

### `/restore "<PlayerName>"`
Two-step confirmation. Reads the backup from slot 1 and restores it to slot 0. Reloads in-memory state.

### `/remove "<PlayerName>"`
Two-step confirmation. Backs up the player's current save to slot 1, then **eliminates them** (sets to 0 hearts, stuck on death screen). Stats (kills, deaths, Soul Keys) are preserved in the backup. Use `/restore` to undo.

> `/remove` is different from `/reset` — it eliminates the player in-game but keeps their stats intact in the backup, whereas `/reset` wipes their stats entirely.

---

## Troubleshooting

### Titles not appearing
- Fewer than 3 non-eliminated active players. Titles (except Admin) require 3+.
- A newly joined player has no kills or deaths yet — Rock Bottom and Blade Master won't assign to them until they have activity.
- `updateAllNameTags()` runs every `updateCrown()` call — if it seems stale, a `/event stop` or any kill will trigger a refresh.

### Eliminated player still appears on leaderboard
`rebuildBoard()` filters out eliminated players. If this seems broken, check that `isEliminated(id)` is returning correctly — it reads from `nameIsEliminated[getName(id)]`, which requires the player to be fully set up (not in `pendingSetup`).

### Player's inventory isn't being cleared after elimination
`api.clearInventory(id)` may not be the correct API method name for your Bloxd version. Check the world code console for `[HT:elimclear]` error lines (requires `DEBUG=true`). If the method name is wrong, look up the correct inventory clear function in the Bloxd API docs and update the call in the tick's `elimClearTimer` block.

### `/remove` player still has items
The inventory clear runs every 400ms. There's a brief window after elimination where they may still hold items. This is intentional — the periodic clear handles it within half a second.

### Admin join notification not appearing
The notification fires at the end of `setupPlayer()` after the `isAdmin(id)` check. If it's not appearing, check that the joining player's exact display name matches an entry in `ADMIN_NAMES`. The check is case-sensitive.

### Player placed a Moonstone Chest in a rotated orientation
`onPlayerChangeBlock` uses `toBlock.startsWith(MOONSTONE_CHEST)` which catches all rotation variants (`"Moonstone Chest|rot|1"` through `|rot|4"`). If placement is still happening, check that the `MOONSTONE_CHEST` constant exactly matches the in-game block name.

### Data not saving after a crash
`doPeriodicSave` is called frequently by the engine. For it to work, players must be fully authenticated (not in `pendingAuth` or `pendingSetup`). The 30-second autosave in tick also covers online players. If a player crashes before either save runs, data from that session is lost — this is a limitation of the Moonstone Chest persistence approach.

---

## Security Notes

- Admin names are **display names**, not account IDs. If a player can change their display name to match an admin name, they gain admin access.
- The server password is **plaintext** in world code. Anyone with F8 access can see it.
- Save data integrity: `loadPlayerData()` validates all field types but not value ranges. A player with creative mode access to their Moonstone Chest slot 0 could inject arbitrary stats.
- `authenticatedDbIds` is session-only — clears when the server restarts.

---

## Deployment

1. Press **F8** in your Bloxd.io world.
2. Select all, delete, paste `Heart_Theft_Final.txt`.
3. Edit the CONFIG section (password, admin names, spawn coords).
4. Save. Code runs immediately.

> Saving new world code is equivalent to a server restart — in-flight state (hearts, events, streaks) is not preserved across saves. Players must rejoin for changes to take effect.