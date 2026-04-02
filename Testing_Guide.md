# 🧪 Heart Theft — Testing Guide

A structured checklist for verifying every feature of Heart Theft. Work through sections in order — earlier sections set up state that later ones depend on.

**Conventions:**
- ✅ = expected pass / correct result
- ❌ = expected block / rejection
- `[Admin]` = requires admin account
- `[2P]` = requires two players simultaneously
- `[3P]` = requires three or more players

---

## 1. Authentication

### 1.1 Password Prompt
- [ ] Join as a new non-admin player
  - ✅ Password prompt appears within 1 second
  - ✅ Teleported to SPAWN_POS immediately
  - ✅ Re-teleported to spawn every ~0.5s if you try to move
  - ✅ Cannot mine or place blocks
  - ✅ Cannot deal damage

### 1.2 Wrong Password
- [ ] Type `/pw wrongpassword`
  - ✅ Kicked with "Wrong password."

### 1.3 Correct Password
- [ ] Type `/pw <correct password>`
  - ✅ Teleported back to where you were when you joined
  - ✅ Sidebar appears, data loads
  - ✅ Spawn teleport stops

### 1.4 Auth Timeout
- [ ] Join, wait 25 seconds without authenticating
  - ✅ Kicked with "Auth timeout."

### 1.5 Auto-Authentication
- [ ] Authenticate, leave, rejoin
  - ✅ "Auto-authenticated. Loading your data..." — no `/pw` needed
  - ✅ Stats restored

### 1.6 Admin Bypass `[Admin]`
- [ ] Join as a player in `ADMIN_NAMES`
  - ✅ No password prompt
  - ✅ Data loads immediately
  - ✅ `🔑 Server Admin` nametag visible
  - ✅ Purple name color

### 1.7 Admin Join Notification
- [ ] Have a second player online; admin joins
  - ✅ All other authenticated players see "🔑 Admin X has joined the server."
  - ❌ Admin does NOT receive the notification about themselves

---

## 2. Spawn Zone Protection

### 2.1 Zone Applied to All Players
- [ ] Authenticated player tries to mine inside SPAWN_P1/P2
  - ❌ Mining blocked
- [ ] Try just outside the boundary
  - ✅ Mining works normally

### 2.2 Spawn Teleport (Unauthenticated)
- [ ] Join without authenticating, try to walk away
  - ✅ Teleported back to SPAWN_POS within ~0.5s, repeatedly
- [ ] Type `/pw <password>`
  - ✅ Teleport loop stops

---

## 3. Name Tag Title System `[3P]`

> Use `/event stop` and `/grant` to set up the required stat conditions. `[Admin]`

### 3.1 Server Admin Tag
- [ ] Admin joins (any player count)
  - ✅ "🔑 Server Admin" subtitle visible on their character
  - ✅ Purple name color
  - ✅ Shown with 1, 2, or 3+ players

### 3.2 Leader Tag
- [ ] Player A has highest score with 3+ players online
  - ✅ "👑 LEADER" subtitle on Player A
  - ✅ Yellow name color
- [ ] Player B overtakes Player A in score
  - ✅ Player A's leader tag removed
  - ✅ Player B gets "👑 LEADER" tag
  - ✅ "X has taken the lead!" broadcast fires

### 3.3 Blade Master Tag
- [ ] Player A has the most kills (e.g. 5) with 3+ players, is not the leader
  - ✅ "⚔ Blade Master" subtitle on Player A
  - ✅ Red name color

### 3.4 Speed Wizard Tag
- [ ] Player A has an active kill streak ≥ 3 and is not leader or Blade Master
  - ✅ "⚡ Speed Wizard" subtitle on Player A
  - ✅ Cyan name color
- [ ] Player A dies (streak resets)
  - ✅ Speed Wizard tag removed

### 3.5 Reincarnate Tag
- [ ] Player A has the most deaths (and is not leader/Blade Master/Speed Wizard)
  - ✅ "💀 Reincarnate" subtitle on Player A
  - ✅ Default name color

### 3.6 Rock Bottom Tag
- [ ] Player A has the lowest score among active players, has at least 1 kill or death, is not holding another title
  - ✅ "📉 Rock Bottom" subtitle on Player A
- [ ] Brand new player with 0 kills and 0 deaths
  - ❌ Rock Bottom NOT assigned (activity requirement not met)

### 3.7 Below 3 Players
- [ ] Drop to 2 active players
  - ✅ All title tags (except Server Admin) are cleared
  - ✅ Name colors reset to default (except admin's purple)

### 3.8 Eliminated Player Has No Title
- [ ] Eliminate a player who held a title
  - ✅ Their title is removed (eliminated players aren't in the eligible pool)
  - ✅ Title reassigns to next qualifying player if applicable

### 3.9 Priority Order
- [ ] Set up a player who qualifies for both Most Kills AND highest streak
  - ✅ Only "⚔ Blade Master" shows (higher priority than Speed Wizard)

---

## 4. Core Heart Steal `[2P]`

### 4.1 Basic Kill
- [ ] Player A kills Player B (both at 10 hearts)
  - ✅ Player A gains +1 heart → 11 hearts
  - ✅ Player B loses 1 heart → 9 hearts
  - ✅ Death recap shown to Player B
  - ✅ "+10 max HP" flying text shown to Player A
  - ✅ Levelup sound for A, horrorFright for B

### 4.2 Elimination on Kill
- [ ] Player B is at exactly 1 heart; Player A kills them
  - ✅ Player B eliminated (0 hearts, stuck on death screen)
  - ✅ Broadcast: "X has been eliminated!"
  - ✅ Player B removed from leaderboard

### 4.3 Attacker at Cap
- [ ] Player A at 20 hearts (no Soul Keys), kills Player B
  - ✅ Player A gains 0 hearts (already at BASE_MAX_HP cap)
  - ✅ Player B still loses hearts normally

---

## 5. Multi-Kill & Streak

### 5.1 Double Kill `[3P]`
- [ ] Kill Player B, then Player C within 10 seconds
  - ✅ "DOUBLE KILL!" broadcast
  - ✅ +5 bonus HP on top of base steal

### 5.2 Window Reset
- [ ] Kill Player B, wait 11+ seconds, kill Player C
  - ✅ No multi-kill bonus

### 5.3 Streak Milestones
- [ ] Accumulate 3, 5, 10, 15, 20 kills without dying
  - ✅ Broadcast fires at each milestone
  - ✅ Speed Wizard tag applies at streak ≥ 3 `[3P]`

---

## 6. Elimination & Inventory Clearing

### 6.1 Elimination State
- [ ] Player is eliminated (0 hearts)
  - ✅ Stuck on death screen — cannot respawn
  - ✅ Sidebar shows "💀 ELIMINATED"
  - ✅ Removed from leaderboard
  - ✅ No title tags

### 6.2 Inventory Cleared Periodically
- [ ] Give an eliminated player an item (drop it near them or use a chest)
  - ✅ Within ~0.4 seconds, the item disappears from their inventory
- [ ] Try to give them a Heart Vessel
  - ❌ Cannot be given to them — cleared before they can use it

### 6.3 Elimination Persists on Rejoin
- [ ] Eliminate Player B, have them leave and rejoin
  - ✅ Still eliminated on rejoin — secsToRespawn still 999999

### 6.4 Normal Respawn (Not Eliminated)
- [ ] Non-eliminated player dies and clicks respawn
  - ✅ Respawns at their saved max HP

---

## 7. Craftable Items

### 7.1 Heart Vessel
- [ ] Craft (Knight Heart ×10, Golem Eye ×5, Rotten Brain ×10, Block of Moonstone ×4)
  - ✅ Custom display name "Heart Vessel"
- [ ] Place while below tier cap
  - ✅ Max HP +10, current HP heals to new max
  - ✅ Item consumed
- [ ] Place while at tier cap
  - ✅ Item returned, no HP change

### 7.2 Soul Key
- [ ] Craft and place (first key)
  - ✅ Cap raises to 30 hearts (300 HP)
  - ✅ Server broadcast with new cap
- [ ] Place second key
  - ✅ Cap raises to 40 hearts (400 HP)
- [ ] Place third key
  - ✅ "Already at maximum" message, item returned

### 7.3 Loser's Revenge (5+ players required)
- [ ] Be in last place with 5+ active players, craft and place
  - ✅ Gain 2 or 3 random hearts
  - ✅ 3 Draugr Knights spawn targeting the leader
  - ✅ Broadcast fires
- [ ] Try to use with ≤4 active players
  - ✅ "Requires more than 4 players online" message, item returned
- [ ] Try to use when not in last place
  - ✅ "Only LAST PLACE can use this" message, item returned

### 7.4 Core of the Underworld
- [ ] Craft (Obsidian ×15, Carved Messy Stone ×10, Jack o'Lantern ×3)
  - ✅ Custom display name "Core of the Underworld"
  - ✅ Cannot be placed to activate anything — it's a component only

### 7.5 Resurrection Jewel
- [ ] Craft and place
  - ✅ Private 4-digit code in chat
  - ✅ Expires in 2 minutes
- [ ] Use code on eliminated player `[2P]`
  - ✅ Eliminated player revived with 50 HP (5 hearts)
  - ✅ Can now respawn
  - ✅ Server broadcast: "X resurrected Y!"
- [ ] Use code on non-eliminated player
  - ✅ "Jewel only works on eliminated players" message

### 7.6 Moonstone Chest Blocked
- [ ] Attempt to craft a Moonstone Chest
  - ❌ "preventCraft"
- [ ] Attempt to place one (any rotation)
  - ❌ "preventChange" for all rotations (startsWith check)

---

## 8. Bounty System `[2P]`

### 8.1 Placing a Bounty
- [ ] `/bounty "PlayerB" 3`
  - ✅ Your max HP decreases by 30
  - ✅ "X placed Bounty #N (3h) on Y!" broadcast
  - ✅ "💰 BOUNTY #N: 3h" on Player B's sidebar

### 8.2 Would Eliminate Poster
- [ ] Try `/bounty "PlayerB" 10` when you have exactly 10 hearts
  - ✅ "Not enough hearts — that would eliminate you." message

### 8.3 Bounty Claimed `[3P]`
- [ ] Player C kills Player B who has a 3h bounty
  - ✅ Player C receives base steal + 3 bonus hearts
  - ✅ Bounty removed from sidebar

### 8.4 Poster Kills Own Target `[2P]`
- [ ] Poster kills their own bounty target
  - ✅ Normal steal proceeds
  - ✅ Bounty removed, no bonus, "no bonus" message

### 8.5 Cancel and Refund
- [ ] `/clearbounty <id>` on your own bounty
  - ✅ Hearts refunded, bounty removed

---

## 9. Trading System `[2P]`

### 9.1 Posting a Sale
- [ ] `/sell "Coal" 32 "Iron Bar" 5`
  - ✅ Broadcast: "X sells 32x Coal for 5x Iron Bar — /accept "X" 1"
  - ✅ Listing visible in `/sales`

### 9.2 Accepting a Sale
- [ ] Player B has 5x Iron Bar, types `/accept "PlayerA" 1`
  - ✅ Items transfer correctly
  - ✅ "Trade complete!" broadcast
  - ✅ Listing removed

### 9.3 Offline Seller
- [ ] Seller logs off; buyer tries to accept
  - ✅ "Seller is offline." message
  - ✅ Listing cancelled

### 9.4 Sales Persist
- [ ] Post a sale, leave, rejoin
  - ✅ Sale restored and visible in `/sales`

---

## 10. Events

> Use `/event <n>` as admin to trigger events. `[Admin]`

### 10.1 Blood Moon
- [ ] `/event bloodmoon`
  - ✅ Red tint, "Enemy Marked" music
  - ✅ ominousBellHit sound
  - ✅ Kill during Blood Moon: steal is exactly doubled
- [ ] `/event stop`
  - ✅ Tint/music removed, "The Blood Moon fades." broadcast

### 10.2 Golden Hour
- [ ] `/event goldenhour`
  - ✅ Gold tint, "PvP damage BLOCKED" broadcast
- [ ] Try to deal PvP damage
  - ❌ "preventDamage" — no damage
- [ ] Take mob damage
  - ✅ Mob damage works normally

### 10.3 Soul Surge
- [ ] `/event soulsurge`
  - ✅ Open Workbench — Heart Vessel recipe shows Moonstone ×2 (halved from 4)
- [ ] End event
  - ✅ Recipe returns to full ×4 Moonstone

### 10.4 Heart Flood
- [ ] `/event heartflood`
  - ✅ All non-eliminated players gain +1 heart
  - ✅ "(+1 ❤ flood bonus)" shown in sidebar
- [ ] End event
  - ✅ Flood bonus heart removed from all players
  - ✅ Current HP clamped if necessary

### 10.5 Plague
- [ ] `/event plague`, wait 30 seconds
  - ✅ All players lose 1 heart
  - ✅ "☠ -1 heart (Plague)" flying message
  - ✅ Player at 1 heart → eliminated

### 10.6 Mutual Exclusion
- [ ] Trigger Blood Moon, then `/event goldenhour`
  - ✅ Blood Moon ends cleanly first
  - ✅ Only one event tint visible at a time

---

## 11. Admin Commands `[Admin]`

### 11.1 `/grant`
- [ ] `/grant "Player" hearts 5` → Player gains 5 hearts
- [ ] `/grant "Player" hearts -20` (more than they have) → Player eliminated
- [ ] `/grant "Player" kills 10` → Kill count +10, score updates
- [ ] `/grant "Player" soulkeys 3` → Capped at MAX_SOUL_KEYS (2)

### 11.2 `/tp to` and `/tp here`
- [ ] `/tp to "Player"` → Admin teleported to player
- [ ] `/tp here "Player"` → Player teleported to admin
  - ✅ Player sees "You were teleported by an admin."

### 11.3 `/reset`
- [ ] `/reset "Player"` (first time)
  - ✅ Confirmation prompt, 30-second window
- [ ] `/reset "Player"` (second time within 30s)
  - ✅ Player's stats wiped, starts at 10 hearts
  - ✅ Backup saved to slot 1

### 11.4 `/restore`
- [ ] After `/reset`, type `/restore "Player"` twice (confirm)
  - ✅ Player's original stats restored from slot 1
  - ✅ Hearts, kills, deaths, Soul Keys all restored

### 11.5 `/remove`
- [ ] `/remove "Player"` (first time)
  - ✅ Confirmation prompt: "This will ELIMINATE X..."
- [ ] `/remove "Player"` (second time within 30s)
  - ✅ Player's current data backed up to slot 1
  - ✅ Player eliminated (0 hearts, stuck on death screen)
  - ✅ Stats (kills, deaths, Soul Keys) preserved in backup
- [ ] `/restore "Player"` after `/remove`
  - ✅ Player revived with their pre-removal stats

### 11.6 `/remove` on Eliminated Player
- [ ] Try `/remove "Player"` on already-eliminated player
  - ✅ "X is already eliminated." — no action taken

### 11.7 `/event stop`
- [ ] While any event is active, `/event stop`
  - ✅ Event ends cleanly, effects reversed

---

## 12. Leaderboard & Scoring

### 12.1 Score Formula
- [ ] 12 hearts, 4 kills, 1 death → expected score = 120 + 20 − 5 = 135
  - ✅ `/stats` shows score 135
  - ✅ Sidebar shows score 135

### 12.2 Eliminated Players Excluded
- [ ] Eliminate a player who was in the top 5
  - ✅ They disappear from the sidebar leaderboard
  - ✅ Other players move up

### 12.3 Leaderboard Columns
- [ ] Check sidebar leaderboard rows
  - ✅ Each row shows: medal, padded name (11 chars), score, hearts (e.g. `20h`), kills (e.g. `15k`)

---

## 13. Persistence

### 13.1 Max HP, Kills, Deaths, Soul Keys All Persist
- [ ] Gain hearts, kills, deaths, use a Soul Key → leave and rejoin
  - ✅ All values restored exactly

### 13.2 Eliminated State Persists
- [ ] Get eliminated → leave → rejoin
  - ✅ Still eliminated on return

### 13.3 Milestones Not Re-Announced
- [ ] Reach 15 hearts, see broadcast → leave → rejoin
  - ✅ No re-announcement

### 13.4 Periodic Save Recovery
- [ ] Gain hearts, wait 30+ seconds, force-close browser
  - ✅ Hearts present on rejoin (autosave ran)

---

## 14. Edge Cases

### 14.1 Player Joins During Active Event
- [ ] Start Blood Moon, have new player join and authenticate
  - ✅ New player has red camera tint and "Enemy Marked" music
  - ✅ Admin joining during event still gets server admin nametag

### 14.2 Two Players Kill Each Other Simultaneously `[2P]`
- [ ] Arrange simultaneous kills
  - ✅ Both kill events fire without crash
  - ✅ No negative HP, no double-elimination

### 14.3 Confirmation Timeout
- [ ] Type `/reset "Player"`, wait 31 seconds, type it again
  - ✅ New confirmation prompt (first one expired)

### 14.4 Jewel Code Expiry
- [ ] Generate a Jewel code, wait 2 minutes
  - ✅ "Code expired." message

---

## 15. Full Walkthrough

*End-to-end test of all systems together.*

1. **Fresh join** — wrong password → kicked; rejoin → correct password, spawn restored
2. **Farm mobs** — collect recipe ingredients
3. **Craft Heart Vessel** — place it, verify +1 heart and Blade Master title at 3+ players
4. **Craft Soul Key** — place it, verify 30-heart cap
5. **Blood Moon** `[Admin]` — kill another player, verify doubled steal
6. **Soul Surge** `[Admin]` — verify halved crafting, craft more Heart Vessels
7. **Bounty** — place bounty on a player; let a third player kill them, verify bounty claim
8. **Trade** `[2P]` — post a sale, other player buys it
9. **Eliminate a player** `[2P]` — reduce to 0 hearts; verify leaderboard exclusion, inventory clearing, title removal
10. **Revive with Jewel** — craft Jewel, generate code, use `/jewel` to revive
11. **Loser's Revenge** `[5P]` — last-place player uses it, verify random 2–3 hearts + knights
12. **Plague** `[Admin]` — let ticks drain hearts, verify potential elimination
13. **Leave and rejoin** — all stats, bounties, and sales restored
14. **`/remove`** `[Admin]` — eliminate a player, verify backup + `/restore` works
15. **Title system** `[3P]` — verify all 5 player titles appear/change correctly as stats shift
16. **Admin join notification** `[Admin+1P]` — admin joins with another player online, notification fires

All 16 steps should complete without errors or console log lines prefixed with `[HeartTheft]` (unless `DEBUG=true`).

---

*Heart Theft Testing Guide — internal use only*