# Heart Theft: Player Guide

Hearts are your health, your score and your power. Take them from other players, protect your own, and stay out of the Guardian's way.

## The basics

- You start with **10 hearts**.
- Every kill **steals 1 heart** from your victim and adds it to you.
- Reach **0 hearts** and you are **eliminated**: your inventory is cleared and you cannot respawn until another player revives you.
- Your **heart cap** starts at 20. Each **Soul Key** you use raises it by 10 hearts, up to 40.
- Press **H** (or type `/menu`) to open your menu.

### Signing in

If the server has a password, type `/pw <password>` within 25 seconds of joining. Wrong password or no password: you are kicked and can rejoin to try again. Your message is not shown to other players.

### Your first time

New players get a short welcome from the Quartermaster, followed by the shop tutorial. `/tutorial` replays it and `/tutorial skip` stops it.

## Combat and scoring

| What | Result |
|---|---|
| Kill a player | +1 heart for you, -1 for them |
| Multi-kill (kills within 10 seconds of each other) | Bonus hearts taken from the victim: kill 2 = +1, kill 3 = +2, kill 4 = +3, kill 5 and beyond = +4 |
| Kill streaks | Announced at 3, 5, 10, 15 and 20 kills in a row |
| Heart milestones | Announced when anyone reaches 15, 20, 30 or 40 hearts |
| Score | hearts × 10 + kills × 5 − deaths × 5 |

Dying to a mob, a fall or the Guardian does **not** give anyone hearts, and your kill and death counts do not change.

### Titles over your head

The **leader** (highest score) wears a crown. With 3 or more players online you can also earn **Blade Master** (most kills), **Speed Wizard** (a kill streak of 3 or more), **Reincarnate** (most deaths) and **Rock Bottom** (lowest score).

## Crafting special items

Craft these at a **Workbench**. The Workbench lists them by the **base item name** in the table below, but the item in your inventory carries its special name and description.

| Special item | Workbench name | Ingredients | What it does |
|---|---|---|---|
| **Heart Vessel** | Faction Protector | Knight Heart ×10, Golem Eye ×5, Rotten Brain ×10, Block of Moonstone ×4 | +1 heart (up to your cap) |
| **Soul Key** | Beacon | Faction Protector ×1, Draugr Knight Spawner Block ×3, Draugr Huntress Spawner Block ×1, Moonstone Pickaxe ×2 | Raises your heart cap by 10 (maximum 2 keys) |
| **Loser's Revenge** | Block of Lapis Lazuli | Knight Heart ×5, Rotten Brain ×5, Moonstone ×10 | Last place only: +2 to 3 hearts and 3 Draugr Knights hunt the leader |
| **Core of the Underworld** | Dim Lamp Off | Obsidian ×15, Carved Messy Stone ×10, Jack o'Lantern ×3 | Ingredient for the Jewel |
| **Resurrection Jewel** | Dim Lamp On | Beacon ×1, Draugr Huntress Spawner Block ×3, Knight Sword ×3, Core ×1 | Revives an eliminated player with 5 hearts |

**Using an item:** place the block, or open the **Hearts** tab and press **Use**. Items you can't use right now (for example a Heart Vessel at your cap) are handed back.

**Loser's Revenge** only works if you are in **last place** and **5 or more players** are online.

### Reviving a player

Open the **Hearts** tab, choose the eliminated player in **Revive a player** and press **Revive**. This uses one Resurrection Jewel. You can also place a Jewel to receive a 4-digit code and type `/jewel "<PlayerName>" <code>`. The code lasts 2 minutes.

## Withdrawing hearts

Turn hearts into **Heart Vessels** you can store, trade or give away.

- `/withdraw 2` withdraws 2 hearts, or use **Withdraw Heart Vessels** in the Hearts tab.
- You must keep at least 1 heart, have a free inventory slot, and not have been in combat in the last 10 seconds.

## Bounties

Pay your own hearts to put a price on someone's head.

- `/bounty "<PlayerName>" <hearts>` or the **Bounties** tab. The hearts are taken from you immediately.
- A player can only have one bounty at a time.
- Whoever kills the target collects the full amount. It comes from your deposit, not from the victim.
- `/clearbounty <id>` (or **Cancel** in the menu) cancels your own bounty and refunds you.
- Bounties stay active while the poster is offline.

## Trading

- **Sell:** hold the item, open the **Trades** tab and enter a price such as `5 Diamond`. Or type `/sell "item" amount "payment item" amount`.
- **Buy:** press **Buy** on a listing and confirm, or use `/accept "<seller>" <id>`.
- Both players need free inventory space. Items keep their special names, so Heart Vessels and Soul Keys trade normally.
- You can only buy while the seller is **online**.
- Item names must be real in-game names. "Diamond" works. Made-up names are refused.
- `/sales` lists open sales and `/cancelsale <id>` removes yours.

Items are not locked away while listed. If you no longer have the item when someone accepts, the sale is cancelled.

## Rewards

Once per **week**, hand in the required item for a reward.

- Open the **Rewards** tab to see the required item, the possible prizes and when the reward resets.
- Take the item to the **Quartermaster** and talk to them (or stand on the Gold Block if the server has no Quartermaster).
- **Redeem TP** in the Rewards tab teleports you to the redeem spot. It has a 30 second cooldown and does not work in combat or while eliminated.
- The reward resets **Monday at midnight Eastern Standard Time (05:00 UTC)**. If the server owner changes it to daily, the same time of day is used.
- If there are several possible prizes, one is picked at random.

## Events

Every few minutes a server event runs for **2 minutes**. Only one event at a time. Watch the sidebar and chat.

| Event | Roughly every | Effect |
|---|---|---|
| Blood Moon | 15 minutes | Heart steals are **doubled** |
| Golden Hour | 14 minutes | **No PvP damage.** Mobs still hurt |
| Soul Surge | 20 minutes | Crafting costs are **halved** |
| Heart Flood | 10 minutes | Everyone gets **+1 free heart**, removed when the event ends |
| Plague | 18 minutes | Everyone **loses 1 heart every 30 seconds**. It can eliminate you |

The Heart Flood heart is never saved permanently, so it can't be kept by leaving.

## The Guardian

A forbidden area is guarded. Walking in at **any height** means instant death, with a message in light blue sent only to you. Nothing can be built or broken there, and explosions can't break its blocks. Depending on server settings, a Guardian death may also cost you hearts. Admins are not affected.

## Commands

| Command | What it does |
|---|---|
| `/menu` (or press **H**) | Open the menu |
| `/stats` | Your hearts, kills, deaths, score and rank |
| `/top` | The leaderboard |
| `/guide [items\|events\|commands]` | In-game help |
| `/tutorial` / `/tutorial skip` | Replay or stop the welcome tutorial |
| `/withdraw [hearts]` | Turn hearts into Heart Vessels (default 1) |
| `/bounty "<name>" <hearts>` / `/clearbounty <id>` | Place or cancel a bounty |
| `/jewel "<name>" <code>` | Revive with a placed Jewel's code |
| `/sell "item" amt "pay" amt` / `/sales` / `/accept "<seller>" <id>` / `/cancelsale <id>` | Trading |
| `/pw <password>` | Sign in |

## Tips

- Raise your cap with a Soul Key before stacking Heart Vessels. A vessel used at your cap is handed back instead of used.
- Golden Hour blocks PvP damage, so it is a safe time to craft, trade and redeem rewards.
- If you are last and the server is busy, Loser's Revenge can turn the game around.
- Check the sidebar banner before a fight. Blood Moon doubles what you can win or lose.
- Stay well away from the Guardian's area. It does not warn you before it strikes.

## Troubleshooting

| Problem | Try |
|---|---|
| "Please sign in and wait for your data to load" | Wait a second, or use `/pw`. |
| "Free up an inventory slot" | Make space, then repeat. Nothing is taken before the space check passes. |
| "You can't teleport/withdraw during combat" | Wait 10 seconds after your last fight. |
| Your hearts look different from last time | Heart Flood and Plague change hearts for 2 minutes. Check the sidebar banner. |
| You were kicked while loading | Rejoin. Your data is never overwritten if it couldn't be read. |
