# ❤ Heart Theft — Player Guide

> **Full guide also at:** tinyurl.com/sscs-guide

---

## What Is Heart Theft?

Heart Theft is a PvP survival server where your health bar is your score, your currency, and your lifeline — all at once. Every player starts with **10 hearts (100 HP)**. When you kill another player, you **steal their hearts permanently**. When you die, you lose hearts to whoever killed you.

The goal: grow your heart count, dominate the leaderboard, and survive long enough to reach 20, 30, or even 40 hearts.

---

## Getting Started

### Joining the Server
When you first join, you'll see a **password prompt**. You have 25 seconds to authenticate.

```
/pw <password>
```

Type the password your admin gave you. Once authenticated, the server remembers you — you won't need to type it again. Admins skip this step entirely.

> ⚠️ While unauthenticated you cannot build, mine, or deal damage. You'll be held at the spawn area.

---

## The Core Mechanic: Heart Stealing

Every time you **kill** another player, you steal some of their max hearts permanently:

- **Base steal:** 10 HP (1 heart) per kill
- **Multi-kill bonuses:** rapid kills within 10 seconds add extra hearts
- **Bounty bonus:** if your target had a bounty, you collect extra hearts
- **Blood Moon:** during this event, all steals are doubled

The victim permanently loses those hearts. If a player reaches **0 hearts**, they are **eliminated** and cannot respawn until a Resurrection Jewel is used on them.

### Multi-Kill Bonuses
| Kills in quick succession | Bonus |
|---|---|
| 2 (Double Kill) | +5 hearts |
| 3 (Triple Kill) | +10 hearts |
| 4 (Quad Kill) | +15 hearts |
| 5+ (Rampage) | +20 hearts |

### Heart Cap & Soul Keys
By default your max hearts is capped at **20 hearts (200 HP)**. You can break through this with **Soul Keys**:

| Soul Keys used | Max heart cap |
|---|---|
| 0 | 20 hearts |
| 1 | 30 hearts |
| 2 | 40 hearts |

---

## Scoring System

Your **score** on the leaderboard is calculated as:

```
Score = (Hearts × 10) + (Kills × 5) − (Deaths × 5)
```

Raw heart count matters most, but kill efficiency and survival count too.

> **Note:** Eliminated players (0 hearts) are removed from the leaderboard until revived.

---

## Name Tag Titles

Players with special standing earn a visible subtitle under their name. Titles (except Server Admin) require **3 or more active players** on the server.

| Title | Who Gets It | Color |
|---|---|---|
| 👑 **LEADER** | Highest score | Gold name |
| ⚔ **Blade Master** | Most kills (1+) | Red name |
| ⚡ **Speed Wizard** | Highest active streak (3+) | Cyan name |
| 💀 **Reincarnate** | Most deaths (1+) | Default name |
| 📉 **Rock Bottom** | Lowest score (with activity) | Default name |
| 🔑 **Server Admin** | Admins — always shown | Purple name |

Titles are recalculated every 2 seconds. Priority order when you qualify for multiple: Admin > Leader > Blade Master > Speed Wizard > Reincarnate > Rock Bottom.

---

## Craftable Items

All special items are crafted at a **Workbench** and **activated by placing them** (right-click/place the block).

> 💡 During **Soul Surge**, all ingredient amounts are halved. Rush to a Workbench!

---

### ❤ Heart Vessel
*Crafted as: Faction Protector block*

Permanently adds **+10 max HP (1 heart)**, up to your Soul Key cap.

**Recipe:**
- Knight Heart × 10
- Golem Eye × 5
- Rotten Brain × 10
- Block of Moonstone × 4

---

### 🔑 Soul Key
*Crafted as: Beacon block*

Raises your **heart cap** to the next tier. Maximum 2 per player.

**Recipe:**
- Faction Protector × 1
- Draugr Knight Spawner Block × 3
- Draugr Huntress Spawner Block × 1
- Moonstone Pickaxe × 2

---

### ⚔ Loser's Revenge
*Crafted as: Block of Lapis Lazuli*

**Last place only, 5+ players required.** Grants **2–3 random hearts** and unleashes 3 Draugr Knights to hunt the current leader.

**Recipe:**
- Knight Heart × 5
- Rotten Brain × 5
- Moonstone × 10

---

### 🌑 Core of the Underworld
*Crafted as: Dim Lamp Off*

Crafting component required for a Resurrection Jewel. No direct effect on its own.

**Recipe:**
- Obsidian × 15
- Carved Messy Stone × 10
- Jack o'Lantern × 3

---

### 💎 Resurrection Jewel
*Crafted as: Dim Lamp On*

Generates a **4-digit revival code** (valid 2 minutes). Used to restore an eliminated player to **5 hearts**.

**Recipe:**
- Beacon × 1
- Draugr Huntress Spawner Block × 3
- Knight Sword × 3
- Core of the Underworld × 1

**How to use:**
1. Craft it and place it — a private code appears in your chat.
2. Give the code to a living player near the eliminated player.
3. They type: `/jewel "<EliminatedPlayerName>" <code>`
4. The eliminated player respawns with 5 hearts.

> **Note:** Eliminated players have their inventories cleared every ~0.4 seconds. Items cannot be passed to them while eliminated.

---

## Bounty System

Place a **heart bounty** on another player. You pay hearts upfront; their killer collects it.

```
/bounty "<PlayerName>" <hearts>
```

- Cost comes directly from your max HP. You can't go below 1 heart.
- Cancel with `/clearbounty <id>` for a full refund.
- If you kill your own bounty target, the bounty is removed with no bonus.
- Active bounties show on the target's sidebar: `💰 BOUNTY #N: Xh`

---

## Trading System

Post sell orders for items. Anyone online can accept them.

```
/sell "item name" <amount> "payment item" <amount>
/sales                          — list all open sales
/accept "<SellerName>" <id>     — buy from a specific seller
/cancelsale <id>                — cancel your own listing
```

Sales persist across sessions — listings are restored when you rejoin.

---

## Commands Reference

| Command | Description |
|---|---|
| `/pw <password>` | Authenticate on first join |
| `/stats` | Your HP, hearts, kills, deaths, score, rank |
| `/top` | Top 5 leaderboard in chat |
| `/guide [items\|events\|commands]` | In-game guide |
| `/bounty "<PlayerName>" <hearts>` | Place a heart bounty |
| `/clearbounty <id>` | Cancel your bounty and refund |
| `/jewel "<PlayerName>" <code>` | Revive a 0-heart player |
| `/sell "item" <amt> "pay item" <amt>` | Post a trade listing |
| `/sales` | List all open sales |
| `/accept "<SellerName>" <id>` | Accept a trade |
| `/cancelsale <id>` | Cancel your own listing |

> Names with spaces must be in double quotes: `/bounty "Player Name" 3`

---

## Events

Events fire automatically on a rotating timer — only one runs at a time. They cannot stack.

| Event | Frequency | Duration | Effect |
|---|---|---|---|
| 🌕 **Blood Moon** | ~15 min | 2 min | All heart steals DOUBLED |
| ⭐ **Golden Hour** | ~14 min | 2 min | PvP damage BLOCKED (mobs still hurt) |
| ✨ **Soul Surge** | ~20 min | 2 min | All crafting amounts HALVED |
| 💚 **Heart Flood** | ~10 min | 2 min | Everyone gains +1 temporary heart |
| ☠ **Plague** | ~18 min | 2 min | Everyone loses 1 heart every 30 seconds |

---

## Elimination & Revival

When your max HP reaches 0:
- You're locked on the death screen — you cannot respawn on your own.
- Your inventory is cleared every ~0.4 seconds (items cannot be passed to you).
- You're removed from the leaderboard.
- Your eliminated state is saved — you'll still be eliminated if you rejoin.

To return: another player must use a **Resurrection Jewel** on you. You'll revive with 5 hearts and can respawn normally.

---

## Gameplay Strategies

**Early game:** Farm Draugr mobs for Knight Hearts, Golem Eyes, and Rotten Brains. Craft and place Heart Vessels immediately — don't hoard. Rush a first Soul Key to unlock the 30-heart cap.

**PvP:** Blood Moon doubles everything — capitalize on it aggressively. Kill streaks compound fast: a 3-kill window turns a flat steal into a Rampage bonus. Target players with bounties on their heads for extra reward.

**Title awareness:** The ⚔ Blade Master title marks the kill leader. The ⚡ Speed Wizard is on a streak — dangerous but a high-value target. The 📉 Rock Bottom player is likely to use Loser's Revenge soon — watch out if you're the leader.

**Comeback:** As last place with 5+ players online, Loser's Revenge is your lifeline. The random 2–3 heart gain plus 3 Draugr Knights on the leader can swing the game. Don't sit on it.

---

*Heart Theft — full guide at tinyurl.com/sscs-guide*