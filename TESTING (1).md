# Heart Theft v4.0: Testing Guide

## What has and hasn't been tested

The code was checked against Bloxd's published API docs and run in a **simulated** environment: about 70 scripted checks plus a stress test that fired every command, menu button and callback with thousands of odd inputs. That catches crashes and logic mistakes. It **cannot** show how the real game behaves, so this guide covers what only a live run can confirm.

Sections marked **(verify)** depend on game behaviour that the docs don't fully describe. Please look at those closely.

## 1. Setup

You need:
- **Admin**: your own account (listed in `ADMIN_NAMES`).
- **Player A and Player B**: two other accounts. Two more (C and D) help with titles and Loser's Revenge, which need 3 and 5 players.
- A **test lobby**, not your live world.

Temporary changes for testing (put the originals back before release):

| Change | Why |
|---|---|
| `SERVER_PASSWORD = "test"` | Exercise the sign-in flow. |
| `GUARDIAN.area` around a small safe patch away from spawn | So the Guardian is easy to reach. |
| Event intervals to `60000` (1 min) | Optional. `/event` also starts them on demand. |

Check the **log** after joining. You should see no errors. If the password and Guardian area are still defaults you'll see two reminders.

## 2. Joining and signing in

- [ ] Joining as a player puts you at spawn and asks for `/pw`.
- [ ] Wrong password kicks you. No password for 25 seconds kicks you.
- [ ] Right password returns you to where you joined and loads your data.
- [ ] While signed out: you can't chat, open chests, craft, drop items, move inventory items, or hurt anyone.
- [ ] Admin joins with no password, gets a **Server Admin** tag, and others see the "Admin has joined" message.
- [ ] Rejoining within the same session auto-signs you in.

## 3. Welcome tutorial

- [ ] A brand new player sees 5 spoken lines about 5.5 seconds apart, then the shop tutorial.
- [ ] Leaving mid-tutorial stops it. It does not restart for returning players.
- [ ] `/tutorial` replays it and `/tutorial skip` stops it.
- [ ] A player with an old save does **not** see it.

## 4. Hearts, combat, scoring

- [ ] New player has 10 hearts and the sidebar shows stats and the leaderboard.
- [ ] A kills B: A +1 heart, B -1 heart, kills/deaths update, B gets a death recap in chat.
- [ ] Two kills within 10 seconds give the multi-kill message and extra hearts. Check the numbers against `PLAYER.md`.
- [ ] 3, 5, 10 kills in a row announce streaks. Reaching 15 or 20 hearts announces a milestone.
- [ ] Killing as the admin moves no hearts.
- [ ] Take a player to 0 hearts: they are eliminated, inventory cleared, can't respawn, and a broadcast appears.
- [ ] Mob or fall deaths change nothing in stats.
- [ ] With 3+ players: LEADER, Blade Master, Speed Wizard, Reincarnate and Rock Bottom tags appear sensibly.

## 5. Special items

- [ ] **(verify)** Open a Workbench. Recipes show base names (Faction Protector, Beacon...). This is expected.
- [ ] **(verify)** Craft a Heart Vessel. The item in your inventory is named **Heart Vessel** with its description.
- [ ] Placing the vessel gives +1 heart and removes the item. Using it at your cap hands it back with a message.
- [ ] Soul Key raises the cap to 30, then 40. A third is refused and handed back.
- [ ] Loser's Revenge is refused unless you are last place and 5+ players are online. When valid: +2 or 3 hearts and 3 Draugr Knights chase the leader.
- [ ] Core then Jewel craft correctly. Placing a Jewel gives a code. `/jewel "<name>" <code>` revives an eliminated player to 5 hearts. A wrong or expired code is refused.
- [ ] From the Hearts tab: **Use** works for each item you own, and **Revive a player** consumes one Jewel and revives the chosen player.
- [ ] Craft with Soul Surge active: costs are halved. After it ends, they return.
- [ ] Craft with a plain Beacon already in your inventory: the new Soul Key is separate, and the plain one is untouched.

## 6. Withdraw

- [ ] `/withdraw 2` (and the menu box) gives 2 Heart Vessels with the custom name, and you lose 2 hearts.
- [ ] Refused: withdrawing all your hearts, withdrawing with a full inventory, withdrawing within 10 seconds of PvP, and withdrawing while eliminated.
- [ ] A withdrawn vessel works exactly like a crafted one.

## 7. Bounties

- [ ] `/bounty "B" 3` costs you 3 hearts and shows on B's sidebar and in the Bounties tab.
- [ ] A second bounty on B is refused. A bounty on yourself or an eliminated player is refused.
- [ ] A third player kills B: they gain the **full 3 hearts** plus the normal steal. B loses only the normal steal.
- [ ] Cancelling refunds the hearts.
- [ ] Place a bounty, **log out**, and have someone claim it. When the poster returns, the bounty is gone and they get no refund.
- [ ] Restart the lobby with a bounty open. It is still there.

## 8. Trading

- [ ] Sell a **Heart Vessel** for 2 Diamond. The buyer receives a Heart Vessel with its custom name.
- [ ] A listing with a made-up item name (e.g. `5 ss`) is refused. Capitalisation doesn't matter (`snow`, `Snow`).
- [ ] Buying shows a confirmation. It is refused if either inventory is too full, the seller is offline, or the seller has lost the item.
- [ ] Cancel a sale. Restart the lobby and confirm open sales survive.

## 9. Rewards

- [ ] As admin, set a requirement and rewards (`3 Dirt`, `2 Diamond, 5 Gold Block`). The Rewards tab shows them for a normal player, with a reset countdown.
- [ ] Without an NPC, standing on the Gold Block offers the trade. Placing the NPC disables the block.
- [ ] **(verify)** `/setnpc` shows the Quartermaster standing there. They can't be damaged. Interacting with them (the normal interact button) speaks the requirement and opens the trade popup.
- [ ] Claiming gives one prize, takes the payment and shows "Resets in ...". A second claim is refused.
- [ ] A full inventory refuses the claim and **takes nothing**.
- [ ] **Redeem TP** works once, then waits 30 seconds, and is refused in combat. With no spot set it says so.
- [ ] **Reset test (fast):** set `REWARD_PERIOD = "daily"` and `RESET_UTC_HOUR` to the *next* UTC hour (Eastern time + 5 in winter, +4 in summer). Claim, wait for the top of the hour, claim again successfully. Put both settings back.
- [ ] Weekly boundary (by reading the Rewards tab): the displayed countdown should end on **Monday 05:00 UTC** (Sunday 11:59 PM EST + 1 minute).

## 10. Events

Use `/event <name>` or wait.

- [ ] **Blood Moon**: steals doubled, tint and music change, banner on sidebar.
- [ ] **Golden Hour**: player vs player damage blocked, mobs still hurt.
- [ ] **Soul Surge**: recipe costs halved, restored after.
- [ ] **Heart Flood**: everyone +1 heart. Rejoin during it: still only +1, never stacked. When it ends, the heart goes. Leave during it and rejoin after: your hearts are unchanged.
- [ ] **Plague**: -1 heart every 30 seconds, 4 times in total. Someone at 1 heart is eliminated.
- [ ] Each event ends after 2 minutes, `/event stop` ends it early, and starting a new one replaces the old.

## 11. The Guardian

Use a normal player (not admin).

- [ ] Walking into the area from any side kills the player **once**.
- [ ] **(verify)** The killfeed shows your configured name and icon, **one line only** (not also a default death line).
- [ ] The player gets one light-blue private message. Nobody else sees it.
- [ ] Wait on the respawn screen inside the area: **no** extra deaths or messages.
- [ ] Flying above or tunnelling below the area still triggers it. The exact corner blocks (min and max) trigger it, one block outside does not.
- [ ] Admin walks in and out freely and can build and break there.
- [ ] A normal player can't place or break blocks at the border from outside, and gets the blocked message.
- [ ] **(verify)** TNT or another explosion placed outside near the edge does not break blocks inside. Mobs can't break blocks inside.
- [ ] With `heartLoss = true` and `heartLossCount = 2`: a Guardian death costs 2 hearts and shows the loss message. With a count at or above their hearts, they are eliminated.
- [ ] Heart loss during Heart Flood does not take the bonus heart for good.
- [ ] Respawning outside the area works normally.

## 12. Persistence

- [ ] Leave and rejoin: hearts, kills, deaths, soul keys and milestones are the same.
- [ ] Restart the lobby: same. Eliminated players are still eliminated.
- [ ] A v1/v2/v3 save (if you have one) loads, and old claim data is respected.
- [ ] Eliminated player leaves and rejoins: still eliminated, empty inventory.

## 13. Admin tools

- [ ] Every Admin tab tile works: events, grant, teleport to/here, reset, restore, eliminate, reward settings, NPC, reboot.
- [ ] `/reset` and `/remove` and `/serverboot` each ask for confirmation. Declining does nothing.
- [ ] `/restore` after `/reset` brings the old stats back.
- [ ] A normal player gets "Unknown command" for admin commands and sees no Admin tab.
- [ ] Bad input does not crash: `/grant`, `/event foo`, `/tp` without names, `/setrewards` with nonsense.

## 14. Menu

- [ ] H opens the menu on each tab (Hearts, Rewards, Bounties, Trades, Admin for you).
- [ ] Items update after actions (new listings, new bounties, claimed rewards).
- [ ] The dropdowns, number and text boxes accept input, and results show in the menu and in chat.

## 15. Stress and soak

- [ ] 10+ players for 30 minutes: no lag, sidebar updates, events cycle.
- [ ] A group of players fighting inside Blood Moon and Plague, with someone leaving and rejoining.
- [ ] An explosion of many blocks near the Guardian edge: no lag.
- [ ] Leave the lobby empty, then rejoin after a while: no errors in the log.

## 16. Release checklist

- [ ] Real `SERVER_PASSWORD` set, `ADMIN_NAMES` correct.
- [ ] Guardian area, spawn position and build-protection box set for the real map.
- [ ] Redeem spot and NPC set. Reward requirement and prizes set.
- [ ] Test-only changes reverted (intervals, `REWARD_PERIOD`, `RESET_UTC_HOUR`).
- [ ] Previous version saved somewhere safe.
- [ ] One more join as a fresh player to see the whole new-player experience.

## 17. If something fails

Please send:
1. What you did, step by step, and what you expected.
2. What happened instead, with the exact chat or log text.
3. The relevant `[HeartTheft]` log lines.
4. Which section of this guide it was from, and which players were involved.

If a **(verify)** item behaves differently from what's described, that tells us the game works differently from its docs. Report it and it can be adjusted.
