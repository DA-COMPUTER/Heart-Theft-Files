import { setTimeout, setInterval, clearTimeout, clearInterval } from "@plugins/helpers"
import { sayDialogue } from "@plugins/dialogue"

/* ═══════════════ HEART THEFT v4.0 — World Code ═══════════════
   Settings you are likely to change are grouped at the top of this file:
     Rewards schedule · Server settings (password, admins) · The Guardian · Hearts and kills · Events · World
   Before release: set SERVER_PASSWORD, ADMIN_NAMES, the GUARDIAN area and SPAWN_POS.
   See ADMIN.md for every setting. */

/* ── Rewards schedule ── */
const REWARD_PERIOD = "weekly" // "weekly" or "daily": how often each player can claim the reward
const REWARD_WEEK_STARTS_ON = 1 // weekly only: 0 = Sunday, 1 = Monday ... 6 = Saturday
const RESET_UTC_HOUR = 5 // reset time. 5 = midnight EST (05:00 UTC), the same all year (no daylight saving)

/* ── Server settings ── */
const SERVER_PASSWORD = "REDACTED" /* change before publishing */
const AUTH_TIMEOUT_MS = 25000
const ADMIN_NAMES = []
const NPC_NAME = "Quartermaster",
  NPC_SKIN = "trader_black",
  NPC_COOLDOWN_MS = 1500

/* ── The Guardian (forbidden area) ──
   Regular players who enter the area are killed at once. Admins are exempt.
   The area is a column: it covers every height, from the void to the sky.
   Every Guardian setting lives in this block. */
// prettier-ignore
const GUARDIAN = {
  enabled: true,
  area: { minX: "???", maxX: "???", minZ: "???", maxZ: "???" }, // block coordinates, both ends included

  // Identity
  name: "The Guardian",          // shown in the killfeed
  nameColour: "#ff5555",         // killfeed colour of the name
  killfeedIcon: "Diamond Sword", // the killfeed shows this item's icon. Any item name works

  // After a death (private chat messages)
  deathMessage: "The Guardian struck you down for entering a forbidden area.",
  deathMessageColour: "#87cefa", // light blue
  heartLoss: false,              // true: a player killed by the Guardian also loses hearts
  heartLossCount: 1,             // how many hearts they lose. Reaching 0 hearts eliminates them, like any other loss
  heartLossMessage: "You lost {hearts} heart(s).", // {hearts} is the amount actually lost

  // Block protection
  protectBlocks: true,           // non-admins and every other cause (mobs, explosions, fluids...) cannot change blocks in the area
  allowNaturalChanges: false,    // true lets saplings, stems, melting ice and flowing fluids work inside the area
  blockedMessage: "This area is protected by The Guardian." // private chat message when a player tries to build
}

/* ── Hearts and kills ── */
const STEAL_PER_KILL = 10,
  STARTING_MAX_HP = 100,
  BASE_MAX_HP = 200
const HP_PER_HEART = 10,
  HEARTS_PER_ROW = 10
const HEART_MILESTONES = [15, 20, 30, 40],
  STREAK_MILESTONES = [3, 5, 10, 15, 20]
const MULTI_KILL_WINDOW_MS = 10000
const MULTI_KILL_BONUS_HP = { 2: 10, 3: 20, 4: 30, 5: 40 }
const MULTI_KILL_NAMES = { 2: "DOUBLE KILL", 3: "TRIPLE KILL", 4: "QUAD KILL", 5: "RAMPAGE" }
const LEADERBOARD_SIZE = 5

/* ── Events ── */
const BLOOD_MOON_INTERVAL = 900000,
  BLOOD_MOON_STEAL_MULT = 2
const GOLDEN_HOUR_INTERVAL = 840000
const SOUL_SURGE_INTERVAL = 1200000
const HEART_FLOOD_INTERVAL = 600000
const PLAGUE_INTERVAL = 1080000,
  PLAGUE_TICK_MS = 30000
const EVENT_DURATION_MS = 120000
const BLOOD_MOON_MUSIC = "Enemy Marked",
  BLOOD_MOON_TINT = [0.5, 0, 0, 0.25]
const GOLDEN_HOUR_MUSIC = "Adigold - Healing Thoughts",
  GOLDEN_HOUR_TINT = [0.4, 0.3, 0, 0.2]
const SOUL_SURGE_MUSIC = "Adigold - Butterfly Effect",
  SOUL_SURGE_TINT = [0, 0.3, 0.4, 0.2]
const HEART_FLOOD_MUSIC = "Adigold - Just a Little Hope",
  HEART_FLOOD_TINT = [0, 0.4, 0.1, 0.2]
const PLAGUE_MUSIC = "cdk-Silence-Await",
  PLAGUE_TINT = [0.1, 0.2, 0, 0.25]

/* ── Items ── */
const HEART_VESSEL_ITEM = "Faction Protector",
  SOUL_KEY_ITEM = "Beacon"
const REVENGE_ITEM = "Block of Lapis Lazuli",
  JEWEL_ITEM = "Dim Lamp On",
  CORE_ITEM = "Dim Lamp Off"
const HEART_VESSEL_NAME = "Heart Vessel",
  SOUL_KEY_NAME = "Soul Key"
const REVENGE_NAME = "Loser's Revenge",
  JEWEL_NAME = "Resurrection Jewel"
const SOUL_KEY_BONUS_HP = 100,
  MAX_SOUL_KEYS = 2,
  JEWEL_CODE_TTL_MS = 120000
const MOONSTONE_CHEST = "Moonstone Chest",
  SERVER_CURRENCY = "Lucky Block"

/* ── World ── */
const SPAWN_POS = ["???", "???", "???"]
const SPAWN_CORNER_1 = ["???", "???", "???"],
  SPAWN_CORNER_2 = ["???", "???", "???"]

/* ── Saving and inventory ── */
const SAVE_SLOT = 0
const INVENTORY_SLOTS = 46 /* slots 0-45; 46-50 are armour */

/* ── Database keys and menu ── */
const DB_SAVE = "ht_save",
  DB_BACKUP = "ht_backup",
  DB_BOUNTIES = "ht_bounties",
  DB_SALES = "ht_sales"
const MENU_BUTTON = { id: "htMenu", icon: "heart", keycode: "KeyH", description: "Heart Theft menu" }

/* ── Bonus block ── */
const BONUS_TRIGGER_BLOCK = "Gold Block"
/* Defaults until an admin changes them in the menu */
const DEFAULT_REWARDS = {
  required: { amt: 1, item: "Diamond" },
  prizes: [{ amt: 1, item: "Ultra Lucky Block" }],
  spot: null
}
const BONUS_REDEEM_BLOCK = null /* [x, y, z] of your Gold Block, or set it from the Admin menu */
/* Names of items added to Bloxd after the built-in list was made, so they can still be traded */
const EXTRA_ITEM_NAMES = []
const DB_REWARDS = "ht_rewards"
const COMBAT_TAG_MS = 10000,
  TELEPORT_COOLDOWN_MS = 30000

/* ── Colours ── */
const RED = "#ff8888",
  GREEN = "#66ff66",
  GOLD = "#ffdd00",
  GREY = "#aaaaaa",
  ADMIN_COL = "#ffdd88",
  PURPLE = "#cc88ff"

if (SERVER_PASSWORD === "changeme")
  api.log("[HeartTheft] WARNING: SERVER_PASSWORD is still the default. Change it before release.")
if (GUARDIAN.enabled && GUARDIAN.area.minX === 2000 && GUARDIAN.area.maxX === 2100)
  api.log("[HeartTheft] NOTE: the Guardian area is still the placeholder (2000-2100). Set your real area.")

/* ═══════════════ STATE ═══════════════ */
/* Tables keyed by player name have no prototype, so odd names like "constructor" are harmless */
const nameKills = Object.create(null),
  nameDeaths = Object.create(null),
  nameSoulKeys = Object.create(null),
  nameMilestones = Object.create(null),
  nameIsEliminated = Object.create(null)
const nameStreaks = Object.create(null),
  nameLastClaim = Object.create(null),
  lastCombat = {},
  lastTeleport = {},
  loadFailed = {}
const idToName = {},
  nameToId = Object.create(null),
  heartFloodBonus = Object.create(null)
const pendingAuth = {},
  pendingSetup = new Set(),
  authenticatedDbIds = new Set()
const joinPos = {},
  pendingPopups = {}
const jewelCodes = {},
  lastKillTime = {},
  multiKillCount = {}
const allBounties = {},
  bountyByTarget = Object.create(null),
  menuItems = {}
const playerSales = Object.create(null),
  bonusOnBlock = new Set(),
  revengeKnightIds = []
const currentTitleHolders = { mostDeaths: null, mostKills: null, highestStreak: null, lowestScore: null }
let nextBountyId = 1
let cachedBoard = [],
  currentTopPlayerId = null
let npcId = null,
  eventEndTimer = null,
  plagueTimer = null
const lastDisplay = {},
  lastNpcUse = {},
  npcPopup = {},
  nameTutorialDone = Object.create(null),
  tutorialRun = {}
let worldLoaded = false
const rewards = {
  ...DEFAULT_REWARDS,
  spot: BONUS_REDEEM_BLOCK && [
    BONUS_REDEEM_BLOCK[0] + 0.5,
    BONUS_REDEEM_BLOCK[1] + 1,
    BONUS_REDEEM_BLOCK[2] + 0.5
  ]
}
let menuActor = null

/* ═══════════════ HELPERS ═══════════════ */
function parts(text, color, icon) {
  const line = { str: (icon ? "  " : "") + text, style: { color } }
  return icon ? [{ icon, style: { color } }, line] : [{ str: "  " + text, style: { color } }]
}
function say(id, text, color, icon) {
  api.sendMessage(id, parts(text, color, icon))
  if (menuActor === id) api.sendOverShopInfo(id, [{ str: text, style: { color } }])
}
/* Yes/No popup. onYes must re-check the game state, which may have changed */
function askConfirm(id, text, onYes) {
  const requestId = api.addUiRequestPopup(id, text)
  if (requestId === null) return say(id, "Too many popups. Try again in a moment.", RED)
  pendingPopups[requestId] = { playerId: id, onYes }
  return requestId
}
function isLocked(id) {
  return !!pendingAuth[id] || pendingSetup.has(id)
}
function activeIds() {
  return api.getPlayerIds().filter(id => !isLocked(id))
}
function broadcast(text, color, icon) {
  for (const id of activeIds()) say(id, text, color, icon)
}
function soundAll(sound, vol, pitch) {
  for (const id of activeIds()) api.playSound(id, sound, vol, pitch)
}
function getName(id) {
  return idToName[id] || ""
}
function isAdmin(id) {
  return ADMIN_NAMES.includes(getName(id))
}
function getKills(id) {
  return nameKills[getName(id)] || 0
}
function getDeaths(id) {
  return nameDeaths[getName(id)] || 0
}
function getStreak(id) {
  return nameStreaks[getName(id)] || 0
}
function getSoulKeys(id) {
  return nameSoulKeys[getName(id)] || 0
}
function isEliminated(id) {
  return !!nameIsEliminated[getName(id)]
}
function getMaxHp(id) {
  return api.getClientOption(id, "maxHealth") || 0
}
function getHearts(id) {
  return Math.round(getMaxHp(id) / HP_PER_HEART)
}
function getFloodBonus(id) {
  return heartFloodBonus[getName(id)] || 0
}
/* max HP without the temporary Heart Flood heart */
function getPermanentHp(id) {
  return Math.max(0, getMaxHp(id) - getFloodBonus(id))
}
function getMaxCap(id) {
  return BASE_MAX_HP + getSoulKeys(id) * SOUL_KEY_BONUS_HP + getFloodBonus(id)
}
function getScore(id) {
  return getHearts(id) * 10 + getKills(id) * 5 - getDeaths(id) * 5
}
function setMaxHp(id, hp) {
  api.setClientOption(id, "maxHealth", hp)
  api.setClientOption(id, "initialHealth", hp)
  if ((api.getHealth(id) || 0) > hp) api.setHealth(id, hp)
}
/* Apply a permanent HP value, adding the flood heart again if a flood is running */
function applyPermanentHp(id, hp) {
  const n = getName(id)
  delete heartFloodBonus[n]
  if (hp > 0 && activeEvent === "heartflood") heartFloodBonus[n] = HP_PER_HEART
  setMaxHp(id, hp + (heartFloodBonus[n] || 0))
  api.setClientOption(id, "secsToRespawn", hp > 0 ? 5 : 999999)
}
function getHeldSlot(id) {
  return api.getItemSlot(id, api.getSelectedInventorySlotI(id))
}
function padStr(s, l) {
  s = String(s)
  return s.length >= l ? s.slice(0, l) : s + " ".repeat(l - s.length)
}
function commandArgs(raw) {
  const out = []
  let cur = "",
    quoted = false
  for (const c of raw) {
    if (c === '"') quoted = !quoted
    else if (c === " " && !quoted) {
      if (cur) {
        out.push(cur)
        cur = ""
      }
    } else cur += c
  }
  if (cur) out.push(cur)
  return out
}
function findPlayer(name) {
  const id = api.getPlayerId(name)
  return id && api.playerIsInGame(id) && !isLocked(id) ? id : null
}

/* ═══════════════ SAVE / LOAD ═══════════════ */
function savePlayerData(id) {
  const n = getName(id)
  if (!n || loadFailed[id]) return
  const data = {
    maxHp: isEliminated(id) ? 0 : getPermanentHp(id),
    kills: nameKills[n] || 0,
    deaths: nameDeaths[n] || 0,
    soulKeys: nameSoulKeys[n] || 0,
    eliminated: !!nameIsEliminated[n],
    milestones: nameMilestones[n] || {},
    lastClaimAt: nameLastClaim[n] || 0,
    tutorialDone: !!nameTutorialDone[n]
  }
  try {
    api.setPlayerDbValue(id, DB_SAVE, JSON.stringify(data))
  } catch (e) {
    api.log("[HeartTheft] save failed for " + n + ": " + String(e))
  }
}
/* Bounties and sales belong to the lobby, so they survive whoever is offline */
function saveWorld() {
  api.setLobbyDbValue(DB_BOUNTIES, JSON.stringify(Object.values(allBounties)))
  api.setLobbyDbValue(DB_SALES, JSON.stringify(playerSales))
}
function readLobby(key, fallback) {
  try {
    return JSON.parse(api.getLobbyDbValue(key) || "null") ?? fallback
  } catch (e) {
    api.log("[HeartTheft] could not read " + key + ": " + String(e))
    return fallback
  }
}
function loadWorld() {
  if (worldLoaded) return
  Object.assign(rewards, readLobby(DB_REWARDS, {}))
  /* Clear the NPC left by the previous run of this code, so there is only ever one */
  removeNpc()
  for (const b of readLobby(DB_BOUNTIES, [])) addBounty(b.targetName, b.posterName, b.hearts, b.id)
  Object.assign(playerSales, readLobby(DB_SALES, {}))
  /* Drop sales with item names that are not real */
  for (const ps of Object.values(playerSales))
    for (const o of Object.values(ps.orders))
      if (!officialName(o.item) || !officialName(o.pay)) delete ps.orders[o.id]
  worldLoaded = true
} /* v1 kept saves in the Moonstone Chest. It is read once and never changed, so v1 still works */
function readLegacySave(id) {
  return api.getMoonstoneChestItemSlot(id, SAVE_SLOT)?.attributes?.customDisplayName || null
}
function parseSave(text) {
  const d = JSON.parse(text)
  const num = (v, fallback) => (typeof v === "number" ? v : fallback)
  const list = v => (Array.isArray(v) ? v : [])
  return {
    maxHp: num(d.maxHp, STARTING_MAX_HP),
    kills: num(d.kills, 0),
    deaths: num(d.deaths, 0),
    soulKeys: num(d.soulKeys, 0),
    eliminated: !!d.eliminated,
    milestones: d.milestones && typeof d.milestones === "object" ? d.milestones : {},
    /* v3 saves held a UTC day number. Read it as midday on that day */
    lastClaimAt: num(d.lastClaimAt, d.lastClaimDay ? num(d.lastClaimDay, 0) * DAY_MS + DAY_MS / 2 : 0),
    /* Saves from before the tutorial existed belong to veterans */
    tutorialDone: typeof d.tutorialDone === "boolean" ? d.tutorialDone : true,
    bounties: list(d.bounties),
    sales: list(d.sales),
    nextSaleId: num(d.nextSaleId, 1)
  }
}
function importLegacyMarket(name, saved) {
  for (const b of saved.bounties)
    if (!bountyByTarget[b.targetName]) addBounty(b.targetName, name, b.hearts, b.id)
  const ps = ensureSales(name)
  ps.nextId = Math.max(ps.nextId, saved.nextSaleId)
  for (const s of saved.sales)
    if (officialName(s.item) && officialName(s.pay)) ps.orders[s.id] = { ...s, sellerName: name }
  saveWorld()
}
function applyStats(n, saved) {
  nameLastClaim[n] = saved?.lastClaimAt ?? 0
  nameTutorialDone[n] = saved ? saved.tutorialDone : false
  nameKills[n] = saved?.kills ?? 0
  nameDeaths[n] = saved?.deaths ?? 0
  nameSoulKeys[n] = saved?.soulKeys ?? 0
  nameMilestones[n] = saved?.milestones ?? {}
  nameIsEliminated[n] = saved ? saved.eliminated || saved.maxHp <= 0 : false
  nameStreaks[n] = 0
}
function saveAll() {
  for (const id of activeIds()) savePlayerData(id)
}

/* ═══════════════ BOUNTIES AND SALES ═══════════════ */
function addBounty(targetName, posterName, hearts, wantedId) {
  const id = wantedId && !allBounties[wantedId] ? wantedId : nextBountyId
  nextBountyId = Math.max(nextBountyId, id + 1)
  allBounties[id] = { id, targetName, posterName, hearts }
  bountyByTarget[targetName] = id
  return id
}
function closeBounty(bountyId) {
  const b = allBounties[bountyId]
  if (!b) return
  delete bountyByTarget[b.targetName]
  delete allBounties[bountyId]
  saveWorld()
}
function ensureSales(name) {
  if (!playerSales[name]) playerSales[name] = { nextId: 1, orders: {} }
  return playerSales[name]
}

/* ═══════════════ ELIMINATION ═══════════════ */
function eliminatePlayer(id) {
  const n = getName(id)
  nameIsEliminated[n] = true
  applyPermanentHp(id, 0)
  api.clearInventory(id)
  savePlayerData(id)
  updateLobbyBoard(id)
  say(
    id,
    "YOU HAVE BEEN ELIMINATED! You have 0 hearts. Ask another player to use a Resurrection Jewel on you.",
    "#ff4444",
    "fa-solid fa-skull"
  )
  broadcast(n + " has been eliminated and has 0 hearts!", "#ff6666", "fa-solid fa-skull")
}
function revivePlayer(id, hp) {
  nameIsEliminated[getName(id)] = false
  applyPermanentHp(id, hp)
  savePlayerData(id)
}

/* ═══════════════ LEADERBOARD AND DISPLAY ═══════════════ */
function rebuildBoard() {
  cachedBoard = activeIds()
    .filter(id => !isEliminated(id))
    .map(id => ({
      id,
      name: getName(id),
      kills: getKills(id),
      deaths: getDeaths(id),
      maxHp: getMaxHp(id),
      score: getScore(id)
    }))
    .sort((a, b) => b.score - a.score)
}
function isLastPlace(id) {
  return cachedBoard.length > 1 && cachedBoard[cachedBoard.length - 1].id === id
}
function getLeaderId() {
  return cachedBoard.length > 0 ? cachedBoard[0].id : null
}
function refreshAll() {
  rebuildBoard()
  for (const id of activeIds()) updateDisplay(id)
}
function computeTitleHolders() {
  const result = { mostDeaths: null, mostKills: null, highestStreak: null, lowestScore: null }
  const alive = activeIds().filter(id => !isEliminated(id))
  if (alive.length < 3) return result
  let maxDeaths = 0,
    maxKills = 0,
    maxStreak = 2,
    minScore = Infinity,
    lowest = null
  for (const id of alive) {
    if (id === currentTopPlayerId) continue
    if (getDeaths(id) > maxDeaths) {
      maxDeaths = getDeaths(id)
      result.mostDeaths = id
    }
    if (getKills(id) > maxKills) {
      maxKills = getKills(id)
      result.mostKills = id
    }
    if (getStreak(id) > maxStreak) {
      maxStreak = getStreak(id)
      result.highestStreak = id
    }
    if (getScore(id) < minScore) {
      minScore = getScore(id)
      lowest = id
    }
  }
  if (lowest && (getKills(lowest) > 0 || getDeaths(lowest) > 0)) result.lowestScore = lowest
  return result
}
function makeTag(text, color) {
  return { subtitle: [{ str: text }], subtitleBackgroundColor: color }
}
function updateAllNameTags() {
  const holders = computeTitleHolders()
  for (const id of activeIds()) {
    let tag = null,
      colour = "default"
    if (isAdmin(id)) {
      tag = makeTag("🔑 Server Admin", "#330066")
      colour = "purple"
    } else if (id === currentTopPlayerId && !isEliminated(id)) {
      tag = makeTag("👑 LEADER", "#7a5500")
      colour = "yellow"
    } else if (holders.mostKills === id) {
      tag = makeTag("⚔ Blade Master", "#660022")
      colour = "red"
    } else if (holders.highestStreak === id) {
      tag = makeTag("⚡ Speed Wizard", "#004466")
      colour = "cyan"
    } else if (holders.mostDeaths === id) tag = makeTag("💀 Reincarnate", "#333333")
    else if (holders.lowestScore === id) tag = makeTag("📉 Rock Bottom", "#2a1a00")
    api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", tag)
    api.setTargetedPlayerSettingForEveryone(id, "nameColour", colour)
  }
  Object.assign(currentTitleHolders, holders)
}
function updateCrown() {
  const top = getLeaderId()
  if (top && top !== currentTopPlayerId && currentTopPlayerId !== null)
    broadcast(getName(top) + " has taken the lead!", "#ffee88", "fa-solid fa-crown")
  currentTopPlayerId = top
  updateAllNameTags()
}
function refreshEverything() {
  refreshAll()
  updateCrown()
}
function checkMilestones(id, hp) {
  const n = getName(id)
  if (!nameMilestones[n]) nameMilestones[n] = {}
  const hearts = Math.round(hp / HP_PER_HEART)
  for (const m of HEART_MILESTONES) {
    if (hearts < m || nameMilestones[n][m]) continue
    nameMilestones[n][m] = true
    broadcast(n + " reached " + m + " hearts!", "#ff4444", "Max Health")
    api.playSound(id, m >= 40 ? "trumpetFlare" : "levelup", 0.6, 1.2)
  }
}
function boardRow(r) {
  return (
    padStr(r.name, 11) +
    " " +
    padStr(r.score, 4) +
    " " +
    padStr(Math.round(r.maxHp / HP_PER_HEART) + "h", 4) +
    " " +
    r.kills +
    "k\n"
  )
}
function updateDisplay(id) {
  if (isLocked(id)) return
  const maxHp = getMaxHp(id),
    total = getHearts(id),
    base = BASE_MAX_HP / HP_PER_HEART
  let rows = total === 0 ? "💀 ELIMINATED" : " "
  for (let i = 0; i < total; i++) {
    if (i > 0 && i % HEARTS_PER_ROW === 0) rows += "\n"
    rows += i < base ? "❤" : "💜"
  }
  const n = getName(id),
    bid = bountyByTarget[n],
    events = activeEvent ? EVENTS[activeEvent].banner + "\n" : ""
  let stats = events + "╔═ YOUR STATS ═╗\n" + rows + "\n"
  if (getFloodBonus(id)) stats += "(+1 ❤ flood bonus)\n"
  stats +=
    "Max:" +
    maxHp +
    " HP:" +
    Math.round(api.getHealth(id) || 0) +
    "\nKills:" +
    getKills(id) +
    " D:" +
    getDeaths(id) +
    " Sc:" +
    getScore(id) +
    "\n"
  if (getSoulKeys(id) > 0) stats += "Keys:" + getSoulKeys(id) + "/" + MAX_SOUL_KEYS + "\n"
  if (bid) stats += "💰 BOUNTY #" + bid + ": " + allBounties[bid].hearts + "h\n"
  if (getStreak(id) >= 3) stats += "🔥 Streak:" + getStreak(id) + "\n"
  if (isLastPlace(id) && !isEliminated(id)) stats += "⚔ LAST PLACE — craft Loser's Revenge!\n"
  if (isAdmin(id)) stats += "🔑 Server Admin\n"
  stats += "╚══════════════╝\n"
  const medals = ["🥇", "🥈", "🥉", "④ ", "⑤ "],
    rank = cachedBoard.findIndex(r => r.id === id)
  let board = ""
  cachedBoard.slice(0, LEADERBOARD_SIZE).forEach((r, i) => {
    board += (r.id === id ? ">" : "  ") + medals[i] + " " + boardRow(r)
  })
  if (rank >= LEADERBOARD_SIZE) board += "...\n>#" + (rank + 1) + " " + boardRow(cachedBoard[rank])
  const text = stats + "╔═ LEADERBOARD ══════╗\n" + board + "╚═════════════════════╝"
  if (lastDisplay[id] === text) return /* nothing changed, so nothing is sent */
  lastDisplay[id] = text
  api.setClientOption(id, "RightInfoText", text)
}
function updateLobbyBoard(id) {
  const score = getScore(id)
  api.setTargetedPlayerSettingForEveryone(id, "lobbyLeaderboardValues", {
    score,
    hearts: getHearts(id),
    kills: getKills(id),
    deaths: getDeaths(id)
  })
  api.setTargetedPlayerSettingForEveryone(
    id,
    "colorInLobbyLeaderboard",
    score >= 200 ? "#ffd700" : score >= 100 ? "#ff8800" : score >= 50 ? "#ff4444" : ""
  )
}
const SPECIAL_DETAILS = {
  [CORE_ITEM]: ["Core of the Underworld", "Required to craft a Resurrection Jewel."],
  [HEART_VESSEL_ITEM]: [HEART_VESSEL_NAME, "Place to gain +10 max HP (up to your Soul Key tier cap)."],
  [SOUL_KEY_ITEM]: [
    SOUL_KEY_NAME,
    "Place to unlock the next heart tier (30 or 40 hearts). Max 2 per player."
  ],
  [REVENGE_ITEM]: [
    REVENGE_NAME,
    "LAST PLACE ONLY (5+ players): 2-3 random hearts and 3 Draugr Knights on the leader."
  ],
  [JEWEL_ITEM]: [JEWEL_NAME, "Revive a 0-heart player from the Hearts menu, or place it to get a code."]
}
function itemAttributes(item) {
  return { customDisplayName: SPECIAL_DETAILS[item][0], customDescription: SPECIAL_DETAILS[item][1] }
}
function registerRecipes(id) {
  const scale = activeEvent === "soulsurge" ? 0.5 : 1
  const recipe = (item, needs) =>
    api.editItemCraftingRecipes(id, item, [
      {
        requires: needs.map(([name, amt]) => ({ items: [name], amt: Math.max(1, Math.ceil(amt * scale)) })),
        produces: 1,
        station: "Workbench",
        // Names the crafted item in the inventory. The Workbench list always shows the base item name
        attributes: itemAttributes(item)
      }
    ])
  recipe(HEART_VESSEL_ITEM, [
    ["Knight Heart", 10],
    ["Golem Eye", 5],
    ["Rotten Brain", 10],
    ["Block of Moonstone", 4]
  ])
  recipe(SOUL_KEY_ITEM, [
    ["Faction Protector", 1],
    ["Draugr Knight Spawner Block", 3],
    ["Draugr Huntress Spawner Block", 1],
    ["Moonstone Pickaxe", 2]
  ])
  recipe(REVENGE_ITEM, [
    ["Knight Heart", 5],
    ["Rotten Brain", 5],
    ["Moonstone", 10]
  ])
  recipe(CORE_ITEM, [
    ["Obsidian", 15],
    ["Carved Messy Stone", 10],
    ["Jack o'Lantern", 3]
  ])
  recipe(JEWEL_ITEM, [
    ["Beacon", 1],
    ["Draugr Huntress Spawner Block", 3],
    ["Knight Sword", 3],
    [CORE_ITEM, 1]
  ])
  api.removeItemCraftingRecipes(id, MOONSTONE_CHEST)
}
function spawnRevengeKnights(leaderId) {
  if (!api.playerIsInGame(leaderId)) return
  const p = api.getPosition(leaderId)
  for (const [dx, dz] of [
    [-3, 0],
    [3, 0],
    [0, 3]
  ]) {
    const mob = api.attemptSpawnMob("Draugr Knight", p[0] + dx, p[1], p[2] + dz)
    if (mob) {
      revengeKnightIds.push(mob)
      api.setMobAiState(mob, "chasing", { targetId: leaderId })
    }
  }
  broadcast("3 Draugr Knights hunt the leader! (Loser's Revenge)", "#cc4444", "fa-solid fa-skull")
}
/* ═══════════════ EVENTS ═══════════════ */
let activeEvent = null
const EVENTS = {
  bloodmoon: {
    interval: BLOOD_MOON_INTERVAL,
    tint: BLOOD_MOON_TINT,
    music: BLOOD_MOON_MUSIC,
    sound: ["ominousBellHit", 0.8, 0.9],
    banner: "🌕 BLOOD MOON — steal x2!",
    start: ["🌕 BLOOD MOON! Heart steals DOUBLED for 2 minutes!", "#ff4400", "fa-solid fa-fire"],
    end: ["The Blood Moon fades.", "#8888cc", "fa-solid fa-snowflake"]
  },
  goldenhour: {
    interval: GOLDEN_HOUR_INTERVAL,
    tint: GOLDEN_HOUR_TINT,
    music: GOLDEN_HOUR_MUSIC,
    sound: ["trumpetFlare", 0.6, 0.9],
    banner: "⭐ GOLDEN HOUR — PvP blocked!",
    start: [
      "⭐ GOLDEN HOUR! PvP damage BLOCKED for 2 minutes! Mobs still hurt.",
      "#ffcc00",
      "fa-solid fa-star"
    ],
    end: ["Golden Hour ends. PvP restored.", GREY, "fa-solid fa-moon"]
  },
  soulsurge: {
    interval: SOUL_SURGE_INTERVAL,
    tint: SOUL_SURGE_TINT,
    music: SOUL_SURGE_MUSIC,
    sound: ["magicAccent1", 0.8, 1],
    banner: "✨ SOUL SURGE — crafting halved!",
    start: ["✨ SOUL SURGE! Crafting costs halved for 2 minutes!", "#44ddff", "fa-solid fa-bolt"],
    end: ["Soul Surge fades. Costs restored.", GREY, "fa-solid fa-moon"]
  },
  heartflood: {
    interval: HEART_FLOOD_INTERVAL,
    tint: HEART_FLOOD_TINT,
    music: HEART_FLOOD_MUSIC,
    sound: ["exp_levelup", 0.7, 0.9],
    banner: "💚 HEART FLOOD — +1 free heart!",
    start: ["💚 HEART FLOOD! Everyone gains +1 free heart for 2 minutes!", "#66ff88", "Max Health"],
    end: ["Heart Flood recedes. Bonus heart removed.", GREY, "fa-solid fa-moon"]
  },
  plague: {
    interval: PLAGUE_INTERVAL,
    tint: PLAGUE_TINT,
    music: PLAGUE_MUSIC,
    sound: ["horrorMaleDrone", 0.6, 0.8],
    banner: "☠ PLAGUE — losing hearts!",
    start: ["☠ THE PLAGUE SPREADS! Lose 1 heart every 30s for 2 minutes!", "#88cc44", "fa-solid fa-skull"],
    end: ["The Plague subsides.", "#88cc88", "fa-solid fa-snowflake"]
  }
}
const eventTimers = { bloodmoon: 0, goldenhour: 0, soulsurge: 0, heartflood: 0, plague: 0 }
function applyEventLook(id) {
  const e = activeEvent ? EVENTS[activeEvent] : null
  api.setClientOption(id, "cameraTint", e ? e.tint : null)
  api.setClientOption(id, "music", e ? e.music : null)
}
function startEvent(key) {
  endEvent()
  activeEvent = key
  const e = EVENTS[key]
  broadcast(...e.start)
  for (const id of activeIds()) {
    applyEventLook(id)
    if (key === "soulsurge") registerRecipes(id)
    if (key === "heartflood" && !isEliminated(id)) applyPermanentHp(id, getMaxHp(id))
  }
  soundAll(...e.sound)
  /* The extra 100ms lets the last plague tick land before the event ends */
  eventEndTimer = setTimeout(endEvent, EVENT_DURATION_MS + 100)
  if (key === "plague") plagueTimer = setInterval(plagueTick, PLAGUE_TICK_MS)
  refreshEverything()
}
function endEvent() {
  const key = activeEvent
  if (!key) return
  activeEvent = null
  clearTimeout(eventEndTimer)
  clearInterval(plagueTimer)
  eventTimers[key] = 0
  broadcast(...EVENTS[key].end)
  for (const id of activeIds()) {
    applyEventLook(id)
    if (key === "soulsurge") registerRecipes(id)
    if (key === "heartflood" && getFloodBonus(id)) {
      const hp = getPermanentHp(id)
      delete heartFloodBonus[getName(id)]
      if (hp <= 0) eliminatePlayer(id)
      else {
        setMaxHp(id, hp)
        savePlayerData(id)
      }
      updateLobbyBoard(id)
    }
  }
  refreshEverything()
}
function plagueTick() {
  for (const id of activeIds()) {
    if (isEliminated(id) || getMaxHp(id) <= 0) continue
    const hp = Math.max(0, getMaxHp(id) - HP_PER_HEART)
    if (hp === 0) eliminatePlayer(id)
    else {
      setMaxHp(id, hp)
      api.sendFlyingMiddleMessage(id, parts("☠ -1 heart (Plague)", "#88cc44", "fa-solid fa-skull"), 60)
      savePlayerData(id)
    }
    updateLobbyBoard(id)
  }
}

/* ═══════════════ JOIN / LEAVE ═══════════════ */
function setupPlayer(id) {
  const name = api.getEntityName(id)
  idToName[id] = name
  nameToId[name] = id
  let saved = null,
    legacy = false
  try {
    loadWorld()
    let text = api.getPlayerDbValue(id, DB_SAVE)
    if (!text) {
      text = readLegacySave(id)
      legacy = !!text
    }
    if (text) saved = parseSave(text)
  } catch (e) {
    /* Never overwrite a save that could not be read */
    loadFailed[id] = true
    api.log("[HeartTheft] load failed for " + name + ": " + String(e))
    api.kickPlayer(id, "Your save could not be loaded. Please rejoin.")
    return
  }
  applyStats(name, saved)
  if (legacy) importLegacyMarket(name, saved)
  applyPermanentHp(id, nameIsEliminated[name] ? 0 : (saved?.maxHp ?? STARTING_MAX_HP))
  const ps = ensureSales(name)
  if (nameIsEliminated[name]) api.clearInventory(id)
  api.setClientOption(id, "customButtons", [MENU_BUTTON])
  api.setClientOption(id, "lobbyLeaderboardInfo", {
    name: { displayName: "Name", sortPriority: 0 },
    score: { displayName: "Score", sortPriority: 1 },
    hearts: { displayName: "❤", sortPriority: 2 },
    kills: { displayName: "⚔", sortPriority: 3 },
    deaths: { displayName: "💀", sortPriority: 4 }
  })
  registerRecipes(id)
  applyEventLook(id)
  api.setCantChangeBlockRect(id, SPAWN_CORNER_1, SPAWN_CORNER_2)
  savePlayerData(id)
  updateLobbyBoard(id)
  refreshEverything()

  if (nameIsEliminated[name])
    say(
      id,
      "You are still eliminated (0 hearts). Ask someone to use a Resurrection Jewel on you.",
      "#ff4444",
      "fa-solid fa-skull"
    )
  const bid = bountyByTarget[name]
  if (bid)
    say(
      id,
      "Reminder: Bounty #" + bid + " (" + allBounties[bid].hearts + "h) is on your head!",
      RED,
      "fa-solid fa-skull"
    )
  const saleCount = Object.keys(ps.orders).length
  if (saleCount)
    say(
      id,
      saleCount + " sale(s) of yours are still listed. Press H to view.",
      "#ffcc44",
      "fa-solid fa-cart-shopping"
    )
  const greetings = ["Welcome", "Greetings", "Howdy", "Hey there", "Good to see you", "Ahoy", "Hello"]
  const hello = greetings[Math.floor(Math.random() * greetings.length)] + ", " + name + "! "
  say(
    id,
    hello +
      (saved
        ? "Welcome back. Your " + getHearts(id) + " hearts and stats have been restored."
        : "Welcome to Heart Theft. Kill players to steal their hearts. Press H for the menu, or use /guide for help."),
    "#aaffcc",
    "Max Health"
  )
  const top = getLeaderId()
  if (top && top !== id)
    say(
      id,
      "Current leader: " + getName(top) + " with " + getHearts(top) + " hearts.",
      "#ffee88",
      "fa-solid fa-crown"
    )
  if (activeEvent) say(id, EVENTS[activeEvent].banner, ADMIN_COL, "fa-solid fa-bolt")
  if (isAdmin(id))
    for (const other of activeIds())
      if (other !== id)
        say(other, "🔑 Admin " + name + " has joined the server.", PURPLE, "fa-solid fa-shield")
  if (!nameTutorialDone[name]) {
    nameTutorialDone[name] = true
    savePlayerData(id)
    startTutorial(id)
  } else api.showShopTutorial(id) /* only shown the first time a player sees it */
}

onPlayerJoin = id => {
  api.setCantChangeBlockRect(id, SPAWN_CORNER_1, SPAWN_CORNER_2)
  try {
    joinPos[id] = [...api.getPosition(id)]
  } catch (e) {
    joinPos[id] = [...SPAWN_POS]
  }
  if (!SERVER_PASSWORD || ADMIN_NAMES.includes(api.getEntityName(id))) {
    pendingSetup.add(id)
    return
  }
  if (authenticatedDbIds.has(api.getPlayerDbId(id))) {
    pendingSetup.add(id)
    say(id, "Auto-authenticated. Loading your data...", GREEN, "fa-solid fa-lock-open")
    return
  }
  const joinedAt = api.now()
  pendingAuth[id] = joinedAt
  api.setPosition(id, SPAWN_POS)
  setTimeout(() => {
    if (pendingAuth[id] === joinedAt) api.setPosition(id, SPAWN_POS)
  }, 250)
  setTimeout(() => {
    if (pendingAuth[id] !== joinedAt) return
    delete pendingAuth[id]
    api.kickPlayer(id, "Auth timeout. Reconnect and /pw <password>.")
  }, AUTH_TIMEOUT_MS)
  say(
    id,
    "Password required. /pw <password> within " + AUTH_TIMEOUT_MS / 1000 + "s.",
    RED,
    "fa-solid fa-lock"
  )
}
onPlayerLeave = id => {
  const name = getName(id)
  if (name) {
    savePlayerData(id) /* saves the permanent HP, never the flood heart */
    delete heartFloodBonus[name]
    delete nameToId[name]
    delete nameLastClaim[name]
    nameStreaks[name] = 0
  }
  bonusOnBlock.delete(id)
  pendingSetup.delete(id)
  delete loadFailed[id]
  openMenus.delete(id)
  delete lastDisplay[id]
  delete nameTutorialDone[name]
  delete menuItems[id]
  for (const key in pendingPopups) if (pendingPopups[key].playerId === id) delete pendingPopups[key]
  for (const map of [
    pendingAuth,
    lastNpcUse,
    npcPopup,
    tutorialRun,
    joinPos,
    jewelCodes,
    lastKillTime,
    multiKillCount,
    lastCombat,
    lastTeleport,
    lastGuardianKill,
    lastBlockNotice,
    idToName
  ])
    delete map[id]
  if (currentTopPlayerId === id) currentTopPlayerId = null
  refreshEverything()
}
onClose = () => {
  saveAll()
  if (worldLoaded) saveWorld()
}
onPlayerPickedUpItem = id => {
  if (!isLocked(id) && isEliminated(id)) api.clearInventory(id)
}
doPeriodicSave = () => saveAll()

/* ═══════════════ LOCKDOWN UNTIL SIGNED IN AND LOADED ═══════════════ */
onPlayerChat = id => {
  if (isLocked(id)) {
    say(id, "Sign in before chatting.", RED)
    return false
  }
}
onPlayerDropItem = id => {
  if (isLocked(id)) return "preventDrop"
}
onPlayerAttemptAltAction = id => {
  if (isLocked(id)) return "preventAction"
}
onPlayerAttemptOpenChest = (id, x, y, z, isMoonstoneChest) => {
  if (isLocked(id)) return "preventOpen"
  /* Moonstone Chests hold the save data, so only admins may open them */
  if (isMoonstoneChest && !isAdmin(id)) {
    say(id, "Moonstone Chests are disabled on this server.", RED)
    return "preventOpen"
  }
}
onPlayerMoveItemOutOfInventory = id => {
  if (isLocked(id)) return "preventChange"
}
onPlayerMoveInvenItem = id => {
  if (isLocked(id)) return "preventChange"
}
onPlayerMoveInvenItemWithAmt = id => {
  if (isLocked(id)) return "preventChange"
}
onPlayerMoveItemIntoIdxs = id => {
  if (isLocked(id)) return "preventChange"
}
onPlayerSwapInvenSlots = id => {
  if (isLocked(id)) return "preventChange"
}
onPlayerAttemptCraft = (id, itemName) => {
  if (isLocked(id) || itemName === MOONSTONE_CHEST) return "preventCraft"
}
onPlayerDamagingMob = id => {
  if (isLocked(id)) return "preventDamage"
}
onMobDamagingPlayer = (mob, id) => {
  if (isLocked(id)) return "preventDamage"
}

/* ═══════════════ BONUS BLOCK ═══════════════ */
const WEEKLY = REWARD_PERIOD !== "daily"
const WEEK_OFFSET = (4 - REWARD_WEEK_STARTS_ON + 7) % 7 /* 1 January 1970 was a Thursday */
const RESET_MS = RESET_UTC_HOUR * 3600000,
  DAY_MS = 86400000
const PERIOD_NAME = WEEKLY ? "week" : "day"
/* Which reward period a moment falls in. Each period starts at the reset hour */
function periodOf(ms) {
  const days = Math.floor((ms - RESET_MS) / DAY_MS)
  return WEEKLY ? Math.floor((days + WEEK_OFFSET) / 7) : days
}
function nextResetAt(ms) {
  const next = periodOf(ms) + 1
  const firstDay = WEEKLY ? next * 7 - WEEK_OFFSET : next
  return firstDay * DAY_MS + RESET_MS
}
function formatDuration(ms) {
  const mins = Math.max(1, Math.ceil(ms / 60000)),
    d = Math.floor(mins / 1440),
    h = Math.floor((mins % 1440) / 60),
    m = mins % 60
  return d > 0 ? d + "d " + h + "h" : h > 0 ? h + "h " + m + "m" : m + "m"
}
function resetsIn() {
  return formatDuration(nextResetAt(api.now()) - api.now())
}
function describe(entry) {
  return entry.amt + "x " + entry.item
}
function claimedThisPeriod(id) {
  const last = nameLastClaim[getName(id)] || 0
  return last > 0 && periodOf(last) === periodOf(api.now())
}
function claimBonus(id) {
  if (claimedThisPeriod(id))
    return say(
      id,
      "You already claimed this " + PERIOD_NAME + "'s reward. Resets in " + resetsIn() + ".",
      GREY
    )
  const { required, prizes } = rewards
  const payment = planTake(id, required.item, required.amt)
  if (!payment)
    return say(
      id,
      "This " + PERIOD_NAME + "'s reward needs " + describe(required) + ".",
      RED,
      "fa-solid fa-box"
    )
  const prize = prizes[Math.floor(Math.random() * prizes.length)]
  /* The prize is handed over first, so a full inventory never costs the player their payment */
  const given = api.giveItem(
    id,
    prize.item,
    prize.amt,
    SPECIAL_DETAILS[prize.item] ? itemAttributes(prize.item) : undefined
  )
  if (!given) return say(id, "Free up an inventory slot first.", RED)
  removePlanned(id, required.item, payment)
  nameLastClaim[getName(id)] = api.now()
  savePlayerData(id)
  say(
    id,
    "Reward claimed! " + describe(required) + " → " + describe({ amt: given, item: prize.item }) + "!",
    GREEN,
    "fa-solid fa-gift"
  )
  if (given < prize.amt) say(id, "Your inventory was too full for the whole reward. Tell an admin.", RED)
  api.playSound(id, "levelup", 1, 1)
}
onBlockStand = (id, x, y, z, blockName) => {
  if (isLocked(id)) return
  if (rewards.npc) return
  if (blockName !== BONUS_TRIGGER_BLOCK) {
    bonusOnBlock.delete(id)
    return
  }
  if (bonusOnBlock.has(id)) return
  bonusOnBlock.add(id)
  if (claimedThisPeriod(id))
    return say(
      id,
      "You already claimed this " + PERIOD_NAME + "'s reward. Resets in " + resetsIn() + ".",
      GREY
    )
  askConfirm(id, "Trade " + describe(rewards.required) + " for this " + PERIOD_NAME + "'s reward?", () =>
    claimBonus(id)
  )
}
function teleportToRewards(id) {
  const now = api.now()
  if (!rewards.spot) return say(id, "No redeem spot has been set yet.", RED)
  if (isEliminated(id)) return say(id, "You can't teleport while eliminated.", RED)
  if (now - (lastCombat[id] || 0) < COMBAT_TAG_MS) return say(id, "You can't teleport during combat.", RED)
  if (now - (lastTeleport[id] || 0) < TELEPORT_COOLDOWN_MS)
    return say(id, "Wait before teleporting again.", RED)
  lastTeleport[id] = now
  api.setPosition(id, rewards.spot)
}
function withdrawVessels(id, amount) {
  if (!Number.isInteger(amount) || amount < 1) return say(id, "Usage: /withdraw <number of hearts>", RED)
  if (isEliminated(id)) return say(id, "You can't withdraw while eliminated.", RED)
  if (api.now() - (lastCombat[id] || 0) < COMBAT_TAG_MS)
    return say(id, "You can't withdraw during combat.", RED)
  if (getPermanentHp(id) - amount * HP_PER_HEART < HP_PER_HEART)
    return say(id, "You must keep at least 1 heart.", RED)
  if (api.getInventoryFreeSlotCount(id) < 1) return say(id, "Free up an inventory slot first.", RED)
  const added = api.giveItem(id, HEART_VESSEL_ITEM, amount, itemAttributes(HEART_VESSEL_ITEM))
  if (!added) return say(id, "No room in your inventory.", RED)
  setMaxHp(id, getMaxHp(id) - added * HP_PER_HEART)
  savePlayerData(id)
  updateLobbyBoard(id)
  refreshEverything()
  say(id, "Withdrew " + added + " Heart Vessel(s).", GREEN, "Health")
}
/* "5 Diamond" → { amt: 5, item: "Diamond" }, or null */
function parseEntry(text) {
  const m = String(text)
      .trim()
      .match(/^(\d+)\s+(.+)$/),
    item = m && officialName(m[2])
  return item && Number(m[1]) > 0 ? { amt: Number(m[1]), item } : null
}
function saveRewards() {
  api.setLobbyDbValue(DB_REWARDS, JSON.stringify(rewards))
}

/* ═══════════════ TRADING ═══════════════ */
/* Which slots to take from, keeping each stack's custom attributes. Null if not enough. */
function planTake(id, itemName, amount) {
  const plan = []
  let left = amount
  for (let i = 0; i < INVENTORY_SLOTS && left > 0; i++) {
    const item = api.getItemSlot(id, i)
    if (!item || item.name !== itemName) continue
    const have = item.amount ?? 1,
      take = Math.min(have, left)
    plan.push({ slot: i, take, rest: have - take, attributes: item.attributes })
    left -= take
  }
  return left > 0 ? null : plan
}
function removePlanned(id, itemName, plan) {
  for (const p of plan) {
    if (p.rest > 0) api.setItemSlot(id, p.slot, itemName, p.rest, p.attributes)
    else api.setItemSlot(id, p.slot, "Air")
  }
}
function givePlanned(id, itemName, plan) {
  for (const p of plan) api.giveItem(id, itemName, p.take, p.attributes)
}
function acceptSale(id, sellerName, saleId) {
  const ps = playerSales[sellerName],
    o = ps?.orders[saleId],
    myName = getName(id)
  if (!o) return say(id, "Sale not found. Use /sales to list.", RED)
  if (sellerName === myName) return say(id, "Cannot accept your own sale.", RED)
  const sellerId = nameToId[sellerName]
  if (!sellerId || !api.playerIsInGame(sellerId))
    return say(id, sellerName + " is offline. You can only buy while the seller is online.", RED)
  const goods = planTake(sellerId, o.item, o.amt)
  if (!goods) {
    delete ps.orders[saleId]
    saveWorld()
    return say(id, "Seller no longer has the items. Sale cancelled.", RED)
  }
  const payment = planTake(id, o.pay, o.payAmt)
  if (!payment) return say(id, "You need " + o.payAmt + "x " + o.pay + " to accept this sale.", RED)
  if (api.getInventoryFreeSlotCount(id) < goods.length)
    return say(id, "Free up " + goods.length + " inventory slot(s) first.", RED)
  if (api.getInventoryFreeSlotCount(sellerId) < payment.length)
    return say(id, sellerName + "'s inventory is too full to be paid.", RED)
  delete ps.orders[saleId]
  saveWorld()
  removePlanned(sellerId, o.item, goods)
  removePlanned(id, o.pay, payment)
  givePlanned(id, o.item, goods)
  givePlanned(sellerId, o.pay, payment)
  savePlayerData(sellerId)
  savePlayerData(id)
  broadcast(
    "Trade complete! " + myName + " bought " + o.amt + "x " + o.item + " from " + sellerName + ".",
    GREEN,
    "fa-solid fa-check"
  )
  say(sellerId, "Sold " + o.amt + "x " + o.item + " for " + o.payAmt + "x " + o.pay + ".", GREEN)
  api.playSound(id, "cashRegister", 0.6, 1)
  api.playSound(sellerId, "cashRegister", 0.6, 1)
}

/* ═══════════════ COMMANDS ═══════════════ */
function showGuide(id, topic) {
  const line = (text, color, icon) => say(id, text, color, icon)
  if (!topic)
    line(
      "Rule: " +
        GUARDIAN.name +
        " kills anyone who enters the forbidden area, and nothing can be built or broken there.",
      GUARDIAN.nameColour,
      "fa-solid fa-ban"
    )
  if (!topic || topic === "items") {
    line("━━ CRAFTING ITEMS (place to activate) ━━", GOLD)
    line(
      "Heart Vessel (Faction Protector): Knight Heart x10, Golem Eye x5, Rotten Brain x10, Block of Moonstone x4 → +10 max HP",
      "#ffffff",
      "Health"
    )
    line(
      "Soul Key (Beacon): Faction Protector x1, Draugr Knight Spawner x3, Draugr Huntress Spawner x1, Moonstone Pickaxe x2 → unlock 30/40h cap",
      "#ffffff",
      "fa-solid fa-key"
    )
    line(
      "Loser's Revenge (Block of Lapis Lazuli): Knight Heart x5, Rotten Brain x5, Moonstone x10 → LAST PLACE (5+ players): 2-3 random hearts + 3 knights on leader",
      "#ffffff",
      "fa-solid fa-skull"
    )
    line(
      "Core of the Underworld (Dim Lamp Off): Obsidian x15, Carved Messy Stone x10, Jack o'Lantern x3 → component for Jewel",
      "#ffffff",
      "fa-solid fa-gem"
    )
    line(
      "Resurrection Jewel (Dim Lamp On): Beacon x1, Draugr Huntress Spawner x3, Knight Sword x3, Core x1 → code to revive 0h player (+5 hearts).",
      "#ffffff",
      "fa-solid fa-gem"
    )
  }
  if (!topic || topic === "events") {
    line("━━ EVENTS ━━", "#ff8800")
    line("Blood Moon (~15min/2min): Steals DOUBLED.", RED, "fa-solid fa-fire")
    line("Golden Hour (~14min/2min): PvP BLOCKED. Mobs still hurt.", "#ffee88", "fa-solid fa-star")
    line("Soul Surge (~20min/2min): Crafting HALVED.", "#44ddff", "fa-solid fa-bolt")
    line("Heart Flood (~10min/2min): +1 free heart (removed when event ends).", "#66ff88", "Max Health")
    line("Plague (~18min/2min): -1 heart every 30s. Can eliminate!", "#88cc44", "fa-solid fa-skull")
  }
  if (!topic || topic === "commands") {
    line("━━ COMMANDS ━━", "#88aaff")
    line(
      "/menu (or press H)  /withdraw [hearts]  /tutorial  /stats  /top  /guide [items|events|commands]",
      "#cccccc"
    )
    line('/bounty "<PlayerName>" <hearts>  /clearbounty <id>  /jewel "<PlayerName>" <code>', "#cccccc")
    line('/sell "item" amt "pay" amt  /sales  /accept "<seller>" <id>  /cancelsale <id>', "#cccccc")
    if (isAdmin(id))
      line(
        '[ADMIN] /grant "<name>" hearts|kills|deaths|soulkeys <amt>  /event <name>|stop  /tp to|here "<name>"  /remove "<name>"  /reset "<name>"  /restore "<name>"  /serverboot',
        ADMIN_COL
      )
  }
  line("Full guide: tinyurl.com/sscs-guide", "#88ffcc")
}

function backupSave(id) {
  const data = api.getPlayerDbValue(id, DB_SAVE)
  if (data) api.setPlayerDbValue(id, DB_BACKUP, data)
}

const ADMIN_COMMANDS = {
  grant(id, args) {
    if (args.length < 3)
      return say(id, 'Usage: /grant "<PlayerName>" hearts|kills|deaths|soulkeys <amount>', ADMIN_COL)
    const tId = findPlayer(args[0]),
      feature = args[1].toLowerCase(),
      amount = parseInt(args[2])
    if (!tId) return say(id, "Player not found.", RED)
    if (isNaN(amount)) return say(id, "Amount must be a number (can be negative to take).", RED)
    const n = getName(tId)
    if (feature === "hearts") {
      if (isEliminated(tId)) return say(id, n + " is eliminated. Use a Resurrection Jewel or /restore.", RED)
      const hp = Math.max(0, Math.min(getMaxCap(tId), getMaxHp(tId) + amount * HP_PER_HEART))
      if (hp === 0) eliminatePlayer(tId)
      else {
        setMaxHp(tId, hp)
        checkMilestones(tId, hp)
      }
      say(
        tId,
        "An admin " +
          (amount >= 0 ? "granted you " : "took ") +
          Math.abs(amount) +
          " heart(s). Max HP: " +
          hp,
        ADMIN_COL
      )
    } else if (feature === "kills") nameKills[n] = Math.max(0, (nameKills[n] || 0) + amount)
    else if (feature === "deaths") nameDeaths[n] = Math.max(0, (nameDeaths[n] || 0) + amount)
    else if (feature === "soulkeys")
      nameSoulKeys[n] = Math.max(0, Math.min(MAX_SOUL_KEYS, (nameSoulKeys[n] || 0) + amount))
    else return say(id, "Unknown feature. Use: hearts kills deaths soulkeys", RED)
    savePlayerData(tId)
    updateLobbyBoard(tId)
    refreshEverything()
    say(id, "Granted " + feature + " (" + amount + ") to " + n + ".", GREEN)
  },
  event(id, args) {
    let key = (args[0] || "").toLowerCase()
    if (key === "p") key = "plague"
    if (key === "stop") endEvent()
    else if (Object.prototype.hasOwnProperty.call(EVENTS, key)) startEvent(key)
    else say(id, "Events: bloodmoon goldenhour soulsurge heartflood plague stop", ADMIN_COL)
  },
  tp(id, args) {
    const mode = (args[0] || "").toLowerCase(),
      tId = args[1] ? findPlayer(args[1]) : null
    if (mode !== "to" && mode !== "here") return say(id, 'Usage: /tp to|here "<PlayerName>"', ADMIN_COL)
    if (!tId) return say(id, "Player not found.", RED)
    if (mode === "to") {
      api.setPosition(id, api.getPosition(tId))
      say(id, "Teleported to " + args[1] + ".", GREEN)
    } else {
      api.setPosition(tId, api.getPosition(id))
      say(id, "Teleported " + args[1] + " to you.", GREEN)
      say(tId, "You were teleported by an admin.", ADMIN_COL)
    }
  },
  reset(id, args) {
    const name = args[0]
    if (!name || !findPlayer(name))
      return say(id, 'Player not found (must be online). Usage: /reset "<PlayerName>"', RED)
    askConfirm(id, "Wipe " + name + "'s stats? A backup is kept.", () => {
      const tId = findPlayer(name)
      if (!tId) return say(id, "Player left.", RED)
      savePlayerData(tId)
      backupSave(tId)
      applyStats(getName(tId), null)
      applyPermanentHp(tId, STARTING_MAX_HP)
      savePlayerData(tId)
      updateLobbyBoard(tId)
      refreshEverything()
      say(tId, "Your data has been reset by an admin.", RED, "fa-solid fa-skull")
      say(id, "Reset complete.", GREEN, "fa-solid fa-check")
    })
  },
  restore(id, args) {
    const name = args[0]
    if (!name || !findPlayer(name))
      return say(id, 'Player not found (must be online). Usage: /restore "<PlayerName>"', RED)
    askConfirm(id, "Overwrite " + name + "'s data with the backup?", () => {
      const tId = findPlayer(name)
      if (!tId) return say(id, "Player left.", RED)
      const data = api.getPlayerDbValue(tId, DB_BACKUP)
      if (!data) return say(id, "No backup found for " + name + ".", RED)
      const saved = parseSave(data)
      applyStats(getName(tId), saved)
      applyPermanentHp(tId, isEliminated(tId) ? 0 : saved.maxHp)
      savePlayerData(tId)
      updateLobbyBoard(tId)
      refreshEverything()
      say(tId, "Your data has been restored by an admin.", "#aaffcc", "fa-solid fa-gem")
      say(id, "Restore complete.", GREEN, "fa-solid fa-check")
    })
  },
  remove(id, args) {
    const name = args[0]
    if (!name || !findPlayer(name))
      return say(id, 'Player not found (must be online). Usage: /remove "<PlayerName>"', RED)
    askConfirm(id, "Eliminate " + name + "? A backup is kept.", () => {
      const tId = findPlayer(name)
      if (!tId || isEliminated(tId)) return say(id, "Player left or is already eliminated.", RED)
      savePlayerData(tId)
      backupSave(tId)
      eliminatePlayer(tId)
      refreshEverything()
      say(id, name + " has been eliminated. Use restore to undo.", GREEN, "fa-solid fa-check")
    })
  },
  setrequired(id, args) {
    const entry = parseEntry(args.join(" "))
    if (!entry) return say(id, "Enter an amount and a real item name, e.g. 3 Diamond", RED)
    rewards.required = entry
    saveRewards()
    say(id, "Reward requirement: " + describe(entry), GREEN)
  },
  setrewards(id, args) {
    const entries = args.join(" ").split(",").map(parseEntry)
    if (entries.some(e => !e))
      return say(id, "Use amount and item, separated by commas, e.g. 1 Ultra Lucky Block, 5 Diamond", RED)
    rewards.prizes = entries
    saveRewards()
    say(id, "Possible rewards: " + entries.map(describe).join(", "), GREEN)
  },
  setspot(id) {
    rewards.spot = [...api.getPosition(id)]
    saveRewards()
    say(id, "Redeem spot set to where you are standing.", GREEN)
  },
  setnpc(id) {
    removeNpc()
    rewards.npc = [...api.getPosition(id)]
    saveRewards()
    spawnNpc()
    say(id, NPC_NAME + " placed here. Step aside to see them.", GREEN)
  },
  removenpc(id) {
    removeNpc()
    delete rewards.npc
    saveRewards()
    say(id, "NPC removed. The Gold Block works again.", GREEN)
  },
  serverboot(id) {
    askConfirm(id, "Kick every non-admin player and reset event timers?", () => {
      saveAll()
      saveWorld()
      endEvent()
      for (const key in eventTimers) eventTimers[key] = 0
      authenticatedDbIds.clear()
      for (const pid of api.getPlayerIds())
        if (!ADMIN_NAMES.includes(api.getEntityName(pid)))
          api.kickPlayer(pid, "Server rebooted! Rejoin to continue.")
    })
  }
}

const PLAYER_COMMANDS = {
  withdraw(id, args) {
    withdrawVessels(id, args[0] === undefined ? 1 : Number(args[0]))
  },
  tutorial(id, args) {
    if ((args[0] || "").toLowerCase() === "skip") {
      tutorialRun[id] = (tutorialRun[id] || 0) + 1
      return say(id, "Tutorial skipped.", GREY)
    }
    startTutorial(id)
  },
  menu(id) {
    openMenu(id)
  },
  guide(id, args) {
    showGuide(id, (args[0] || "").toLowerCase())
  },
  stats(id) {
    say(id, "━ STATS — " + getName(id) + " ━", GOLD)
    say(
      id,
      "HP:" +
        Math.round(api.getHealth(id) || 0) +
        "/" +
        getMaxHp(id) +
        "  Hearts:" +
        getHearts(id) +
        (isEliminated(id) ? " (ELIMINATED)" : "") +
        "  Soul Keys:" +
        getSoulKeys(id) +
        "/" +
        MAX_SOUL_KEYS +
        "  Rank:#" +
        (cachedBoard.findIndex(r => r.id === id) + 1) +
        "/" +
        cachedBoard.length,
      "#ffffff",
      "Health"
    )
    say(
      id,
      "Kills:" +
        getKills(id) +
        "  Deaths:" +
        getDeaths(id) +
        "  Score:" +
        getScore(id) +
        "  Streak:" +
        getStreak(id) +
        (isLastPlace(id) ? "  ⚔ LAST" : ""),
      "#ffffff",
      "fa-solid fa-skull"
    )
  },
  top(id) {
    const medals = ["🥇", "🥈", "🥉", "④", "⑤"]
    say(id, "━ LEADERBOARD ━", "#ffd700")
    cachedBoard
      .slice(0, LEADERBOARD_SIZE)
      .forEach((r, i) =>
        say(
          id,
          medals[i] + " " + r.name + "  Score:" + r.score + "  Kills:" + r.kills + "  Deaths:" + r.deaths,
          r.id === id ? "#ffdd44" : "#cccccc"
        )
      )
  },
  bounty(id, args) {
    const tName = args[0],
      hearts = parseInt(args[1])
    if (!tName || isNaN(hearts) || hearts < 1) return say(id, 'Usage: /bounty "<PlayerName>" <hearts>', RED)
    const tId = findPlayer(tName)
    if (!tId) return say(id, "Player not found.", RED)
    if (tId === id) return say(id, "Cannot bounty yourself.", RED)
    if (isEliminated(tId)) return say(id, getName(tId) + " is already eliminated.", RED)
    if (bountyByTarget[getName(tId)]) return say(id, getName(tId) + " already has a bounty.", RED)
    const cost = hearts * HP_PER_HEART
    if (getPermanentHp(id) - cost <= 0) return say(id, "Not enough hearts — that would eliminate you.", RED)
    setMaxHp(id, getMaxHp(id) - cost)
    const bid = addBounty(getName(tId), getName(id), hearts)
    saveWorld()
    savePlayerData(id)
    updateLobbyBoard(id)
    refreshAll()
    broadcast(
      getName(id) + " placed Bounty #" + bid + " (" + hearts + "h) on " + getName(tId) + "!",
      "#ffaa00",
      "fa-solid fa-coins"
    )
    say(
      tId,
      "Bounty #" + bid + ": " + hearts + "h on your head from " + getName(id) + "!",
      RED,
      "fa-solid fa-skull"
    )
  },
  clearbounty(id, args) {
    const bid = parseInt(args[0]),
      b = allBounties[bid]
    if (!b) return say(id, "Bounty not found. Check ID on your sidebar.", RED)
    if (b.posterName !== getName(id)) return say(id, "That is not your bounty.", RED)
    if (isEliminated(id)) return say(id, "You can't reclaim a bounty while eliminated.", RED)
    closeBounty(bid)
    setMaxHp(id, Math.min(getMaxCap(id), getMaxHp(id) + b.hearts * HP_PER_HEART))
    savePlayerData(id)
    updateLobbyBoard(id)
    refreshAll()
    say(id, "Bounty #" + bid + " cancelled. Refunded " + b.hearts + " hearts.", GREEN, "fa-solid fa-coins")
  },
  jewel(id, args) {
    const tName = args[0],
      code = args[1],
      entry = jewelCodes[id]
    if (!tName || !code) return say(id, 'Usage: /jewel "<PlayerName>" <code>', RED)
    if (!entry || entry.code !== code) return say(id, "Invalid or expired code.", RED)
    if (api.now() > entry.expires) {
      delete jewelCodes[id]
      return say(id, "Code expired. Place another Resurrection Jewel.", RED)
    }
    const tId = findPlayer(tName)
    if (!tId) return say(id, "Player not found.", RED)
    if (!isEliminated(tId))
      return say(
        id,
        "Jewel only works on eliminated players. " +
          getName(tId) +
          " still has " +
          getHearts(tId) +
          " hearts.",
        RED
      )
    delete jewelCodes[id]
    revivePlayer(tId, 50)
    updateLobbyBoard(tId)
    refreshEverything()
    checkMilestones(tId, 50)
    broadcast(
      "✨ " + getName(id) + " RESURRECTED " + getName(tId) + "! Revived with 5 hearts!",
      "#ff88ff",
      "fa-solid fa-gem"
    )
    say(tId, "Resurrected by " + getName(id) + "! You can now respawn.", "#ff88ff", "fa-solid fa-gem")
    api.playSound(tId, "trumpetFlare", 0.7, 0.8)
  },
  sell(id, args) {
    if (args.length < 4) return say(id, 'Usage: /sell "item name" amount "payment item" amount', RED)
    const item = officialName(args[0]),
      amt = parseInt(args[1]),
      pay = officialName(args[2]),
      payAmt = parseInt(args[3])
    if (!item || !pay)
      return say(
        id,
        "Unknown item: " + (item ? args[2] : args[0]) + ". Use its real in-game name, e.g. Diamond.",
        RED
      )
    if (isNaN(amt) || amt < 1 || isNaN(payAmt) || payAmt < 1)
      return say(id, "Amounts must be positive integers.", RED)
    if (!planTake(id, item, amt)) return say(id, "You don't have " + amt + "x " + item + ".", RED)
    const n = getName(id),
      ps = ensureSales(n),
      saleId = ps.nextId++
    ps.orders[saleId] = { id: saleId, sellerName: n, item, amt, pay, payAmt }
    saveWorld()
    savePlayerData(id)
    broadcast(
      n + " sells " + amt + "x " + item + " for " + payAmt + "x " + pay + ' — /accept "' + n + '" ' + saleId,
      "#ffcc44",
      "fa-solid fa-cart-shopping"
    )
  },
  sales(id) {
    const all = Object.values(playerSales).flatMap(ps => Object.values(ps.orders))
    if (!all.length) return say(id, "No open sales. Post one with /sell.", GREY)
    say(id, "━ OPEN SALES ━", GOLD)
    for (const o of all) {
      const online = !!nameToId[o.sellerName],
        mine = o.sellerName === getName(id)
      say(
        id,
        o.sellerName +
          "#" +
          o.id +
          " sells " +
          o.amt +
          "x " +
          o.item +
          " for " +
          o.payAmt +
          "x " +
          o.pay +
          (online ? "" : " [OFFLINE]") +
          (mine ? " [YOURS — /cancelsale " + o.id + "]" : ""),
        mine ? "#ffdd44" : online ? "#cccccc" : "#888888"
      )
    }
  },
  accept(id, args) {
    const saleId = parseInt(args[1])
    if (args.length < 2 || isNaN(saleId)) return say(id, 'Usage: /accept "<SellerName>" <id>', RED)
    acceptSale(id, args[0], saleId)
  },
  cancelsale(id, args) {
    const saleId = parseInt(args[0]),
      ps = playerSales[getName(id)]
    if (!ps?.orders[saleId]) return say(id, "Sale not found. Usage: /cancelsale <id>", RED)
    delete ps.orders[saleId]
    saveWorld()
    say(id, "Sale #" + saleId + " cancelled.", GREY)
  }
}

playerCommand = (id, command) => {
  const all = commandArgs(command.trim().replace(/^\//, ""))
  const cmd = (all.shift() || "").toLowerCase()
  if (cmd === "pw") {
    if (!pendingAuth[id]) {
      say(id, "You are already signed in.", GREY)
      return true
    }
    if (command.trim().replace(/^\/?pw\s*/i, "") !== SERVER_PASSWORD) {
      api.kickPlayer(id, "Wrong password.")
      return true
    }
    authenticatedDbIds.add(api.getPlayerDbId(id))
    delete pendingAuth[id]
    if (joinPos[id]) api.setPosition(id, joinPos[id])
    delete joinPos[id]
    pendingSetup.add(id)
    say(id, "Authenticated! Returning you to your position. Loading data...", GREEN, "fa-solid fa-lock-open")
    return true
  }
  if (isLocked(id)) {
    say(id, "Please sign in and wait for your data to load.", RED)
    return true
  }
  if (Object.prototype.hasOwnProperty.call(PLAYER_COMMANDS, cmd)) {
    PLAYER_COMMANDS[cmd](id, all)
    return true
  }
  if (Object.prototype.hasOwnProperty.call(ADMIN_COMMANDS, cmd)) {
    if (isAdmin(id)) ADMIN_COMMANDS[cmd](id, all)
    else say(id, "Unknown command.", RED)
    return true
  }
  return false
}
/* ═══════════════ COMBAT ═══════════════ */
onPlayerDamagingOtherPlayer = (atk, vic) => {
  if (isLocked(atk) || isLocked(vic)) return "preventDamage"
  if (activeEvent === "goldenhour" && atk !== vic) return "preventDamage"
  if (atk !== vic) lastCombat[atk] = lastCombat[vic] = api.now()
}
onPlayerKilledOtherPlayer = (atk, vic) => {
  if (atk === vic || isLocked(atk) || isLocked(vic)) return
  const aMax = getMaxHp(atk),
    vMax = getMaxHp(vic),
    now = api.now()
  multiKillCount[atk] =
    now - (lastKillTime[atk] || 0) <= MULTI_KILL_WINDOW_MS ? (multiKillCount[atk] || 1) + 1 : 1
  lastKillTime[atk] = now
  const multi = multiKillCount[atk],
    aName = getName(atk),
    vName = getName(vic)
  const multiHp = multi >= 2 ? MULTI_KILL_BONUS_HP[Math.min(multi, 5)] : 0
  const adminKill = isAdmin(atk),
    bloodMoon = activeEvent === "bloodmoon"

  /* Bounties are paid from the poster's deposit, not taken from the victim */
  let bountyHp = 0
  const bid = bountyByTarget[vName],
    bounty = bid ? allBounties[bid] : null
  if (bounty && bounty.posterName === aName) {
    closeBounty(bid)
    say(atk, "You killed your own bounty target. Bounty removed, no bonus.", "#888888")
  } else if (bounty && !adminKill) {
    bountyHp = bounty.hearts * HP_PER_HEART
    broadcast(
      aName + " claimed Bounty #" + bid + " (" + bounty.hearts + "h) on " + vName + "!",
      "#ffaa00",
      "fa-solid fa-coins"
    )
    closeBounty(bid)
    api.playSound(atk, "cashRegister", 0.6, 1)
  }

  const steal = adminKill ? 0 : (STEAL_PER_KILL + multiHp) * (bloodMoon ? BLOOD_MOON_STEAL_MULT : 1)
  const vNew = Math.max(0, vMax - steal),
    stolen = vMax - vNew
  if (!adminKill && vNew === 0) eliminatePlayer(vic)
  else if (stolen > 0) {
    setMaxHp(vic, vNew)
    savePlayerData(vic)
  }
  const aNew = Math.max(aMax, Math.min(getMaxCap(atk), aMax + stolen + bountyHp)),
    gained = aNew - aMax
  if (gained > 0) {
    setMaxHp(atk, aNew)
    api.setHealth(atk, aNew)
  }

  nameKills[aName] = (nameKills[aName] || 0) + 1
  nameStreaks[aName] = (nameStreaks[aName] || 0) + 1
  nameDeaths[vName] = (nameDeaths[vName] || 0) + 1
  nameStreaks[vName] = 0
  const streak = nameStreaks[aName]
  savePlayerData(atk)
  updateLobbyBoard(atk)
  updateLobbyBoard(vic)
  refreshEverything()
  checkMilestones(atk, aNew)

  say(vic, "━ DEATH RECAP ━", "#ff4444")
  say(
    vic,
    "Killed by " + aName + " — Hearts: " + Math.round(aNew / HP_PER_HEART) + "  Kills: " + getKills(atk),
    "#cccccc",
    "fa-solid fa-skull"
  )
  if (stolen > 0)
    say(
      vic,
      "Lost " + stolen / HP_PER_HEART + "h — now " + Math.round(vNew / HP_PER_HEART) + "h",
      RED,
      "Max Health"
    )
  if (multi >= 2) {
    broadcast(
      aName +
        " — " +
        MULTI_KILL_NAMES[Math.min(multi, 5)] +
        "!" +
        (adminKill ? "" : " (+" + multiHp / HP_PER_HEART + "h)"),
      "#ffffff",
      "fa-solid fa-bolt"
    )
    api.playSound(atk, "exp_levelup", 0.6, 1 + multi * 0.1)
  }
  if (STREAK_MILESTONES.includes(streak)) {
    broadcast(aName + " is on a " + streak + "-kill streak!", "#ff8800", "fa-solid fa-fire")
    api.playSound(atk, "trumpetNote1", 0.5, 1.2)
  }
  if (gained > 0) {
    const msg = parts("+" + gained + " max HP", GREEN, "Max Health")
    if (bountyHp) msg.push({ str: " (includes bounty)", style: { color: GOLD } })
    if (bloodMoon) msg.push({ str: " (Moon x2!)", style: { color: "#ff4400" } })
    api.sendFlyingMiddleMessage(atk, msg, 110)
  }
  if (stolen > 0) {
    api.playSound(atk, "levelup", 0.5, 1.3)
    api.playSound(vic, "horrorFright", 0.3, 1)
    const p = api.getPosition(atk)
    api.playParticleEffect({
      presetId: "healthRegenInner",
      pos1: [p[0], p[1], p[2]],
      pos2: [p[0] + 1, p[1] + 1, p[2] + 1]
    })
  }
}

/* ═══════════════ CRAFTING AND PLACING ═══════════════ */
const SPECIAL_ITEMS = {
  [HEART_VESSEL_NAME]: HEART_VESSEL_ITEM,
  [SOUL_KEY_NAME]: SOUL_KEY_ITEM,
  [REVENGE_NAME]: REVENGE_ITEM,
  [JEWEL_NAME]: JEWEL_ITEM
}
function findSpecial(id, special) {
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const item = api.getItemSlot(id, i)
    if (item?.name === SPECIAL_ITEMS[special] && item.attributes?.customDisplayName === special) return i
  }
  return null
}
function useSpecial(id, special, slot) {
  const toBlock = SPECIAL_ITEMS[special],
    held = api.getItemSlot(id, slot)
  const rest = (held.amount ?? 1) - 1
  if (rest > 0) api.setItemSlot(id, slot, toBlock, rest, held.attributes)
  else api.setItemSlot(id, slot, "Air")
  const n = getName(id)
  const refund = why => {
    say(id, why, "#ffdd66")
    api.giveItem(id, toBlock, 1, held.attributes)
  }
  const popup = (text, color, icon) => api.sendFlyingMiddleMessage(id, parts(text, color, icon), 120)

  if (isEliminated(id)) refund("You can't use items while eliminated.")
  else if (special === HEART_VESSEL_NAME) {
    const cur = getMaxHp(id),
      cap = getMaxCap(id)
    if (cur >= cap) refund("Heart Vessel: Already at your tier cap! Use a Soul Key to unlock more.")
    else {
      const hp = Math.min(cur + HP_PER_HEART, cap)
      setMaxHp(id, hp)
      api.setHealth(id, hp)
      savePlayerData(id)
      updateLobbyBoard(id)
      refreshEverything()
      checkMilestones(id, hp)
      popup("+10 max HP — Heart Vessel consumed!", "#ff88ff", "Health")
      api.playSound(id, "trumpetFlare", 0.6, 1)
    }
  } else if (special === SOUL_KEY_NAME) {
    if (getSoulKeys(id) >= MAX_SOUL_KEYS) refund("Soul Key: Already at maximum (" + MAX_SOUL_KEYS + ").")
    else {
      nameSoulKeys[n] = getSoulKeys(id) + 1
      const capHearts = Math.round(getMaxCap(id) / HP_PER_HEART)
      savePlayerData(id)
      broadcast(n + " used a Soul Key! New cap: " + capHearts + "h", "#ccaaff", "fa-solid fa-key")
      popup("Soul Key activated! Cap → " + capHearts + "h!", "#ccaaff", "fa-solid fa-key")
      api.playSound(id, "trumpetFlare", 0.7, 0.9)
      refreshAll()
    }
  } else if (special === REVENGE_NAME) {
    if (activeIds().length <= 4) refund("Loser's Revenge requires more than 4 players online.")
    else if (!isLastPlace(id)) refund("Loser's Revenge: Only the player in LAST PLACE can use this!")
    else {
      const cur = getMaxHp(id),
        rolled = Math.floor(Math.random() * 2 + 2)
      const hp = Math.max(cur, Math.min(cur + rolled * HP_PER_HEART, getMaxCap(id)))
      if (hp > cur) {
        setMaxHp(id, hp)
        api.setHealth(id, hp)
        updateLobbyBoard(id)
      }
      savePlayerData(id)
      const leader = getLeaderId()
      if (leader && leader !== id) spawnRevengeKnights(leader)
      refreshEverything()
      checkMilestones(id, hp)
      popup(
        "Loser's Revenge!" +
          (hp > cur ? " +" + (hp - cur) / HP_PER_HEART + " hearts" : "") +
          " — Knights unleashed!",
        "#cc4444",
        "fa-solid fa-skull"
      )
      api.playSound(id, "horrorAccent1", 0.8, 0.9)
    }
  } else {
    const code = String(Math.floor(Math.random() * 9000) + 1000)
    jewelCodes[id] = { code, expires: api.now() + JEWEL_CODE_TTL_MS }
    say(
      id,
      "Jewel activated! Code: " + code + ' — /jewel "<PlayerName>" ' + code + " (expires 2min)",
      PURPLE,
      "fa-solid fa-gem"
    )
  }
}
onPlayerChangeBlock = (id, x, y, z, fromBlock, toBlock) => {
  if (isLocked(id)) return "preventChange"
  if (toBlock.startsWith(MOONSTONE_CHEST) || toBlock.startsWith(SERVER_CURRENCY) || toBlock === CORE_ITEM)
    return "preventChange"
  if (![HEART_VESSEL_ITEM, SOUL_KEY_ITEM, REVENGE_ITEM, JEWEL_ITEM].includes(toBlock)) return
  const held = getHeldSlot(id),
    special = held?.attributes?.customDisplayName
  if (SPECIAL_ITEMS[special] !== toBlock) return
  useSpecial(id, special, api.getSelectedInventorySlotI(id))
  return "preventChange"
}
onRespawnRequest = id => {
  if (isLocked(id)) return true
  if (isEliminated(id)) {
    say(
      id,
      "You have 0 hearts. Ask another player to use a Resurrection Jewel on you.",
      "#ff4444",
      "fa-solid fa-skull"
    )
    return true
  }
  api.setClientOption(id, "initialHealth", getMaxHp(id))
  updateDisplay(id)
}

/* ═══════════════ GAME LOOP ═══════════════ */
let guardianClock = 0
tick = ms => {
  loadWorld()
  guardianClock += ms
  if (guardianClock >= 100) {
    guardianClock = 0
    guardianPatrol()
  }
  for (const pid of [...pendingSetup]) {
    pendingSetup.delete(pid)
    if (!api.playerIsInGame(pid)) continue
    try {
      setupPlayer(pid)
    } catch (e) {
      api.log("[HeartTheft] setup failed for " + pid + ": " + String(e))
      loadFailed[pid] = true
      api.kickPlayer(pid, "Something went wrong while loading you in. Please rejoin.")
    }
  }
} /* Event schedule: each timer only counts up while no event is running */
setInterval(() => {
  if (!worldLoaded || activeEvent) return
  let due = null
  for (const key in eventTimers) {
    eventTimers[key] += 1000
    if (!due && eventTimers[key] >= EVENTS[key].interval) due = key
  }
  if (due) startEvent(due)
}, 1000)
setInterval(() => {
  const leader = getLeaderId()
  for (let i = revengeKnightIds.length - 1; i >= 0 && leader; i--) {
    try {
      api.setMobAiState(revengeKnightIds[i], "chasing", { targetId: leader })
    } catch (e) {
      revengeKnightIds.splice(i, 1)
    }
  }
}, 5000)
setInterval(() => {
  for (const pid in jewelCodes) if (api.now() > jewelCodes[pid].expires) delete jewelCodes[pid]
  refreshAll()
  spawnNpc()
}, 2000)

/* ═══════════════ WELCOME TUTORIAL ═══════════════ */
const TUTORIAL_LINE_MS = 5500
const TUTORIAL_LINES = [
  "Welcome to Heart Theft, {name}! Every kill steals hearts from your victim.",
  "Your hearts are your health. Reach zero and you're eliminated, until a friend revives you with a [[Dim Lamp On]].",
  "Craft Heart Vessels and Soul Keys at a Workbench to grow stronger. Withdraw hearts any time as vessels.",
  "Press H for your menu: bounties, trades, rewards and more.",
  "Events strike every few minutes. Watch the chat, and stay sharp. Good luck!"
]
function startTutorial(id) {
  const token = (tutorialRun[id] = (tutorialRun[id] || 0) + 1)
  const stillRunning = () => tutorialRun[id] === token && api.playerIsInGame(id) && !isLocked(id)
  TUTORIAL_LINES.forEach((line, i) =>
    setTimeout(() => {
      if (!stillRunning()) return
      sayDialogue(id, line.replace("{name}", getName(id)), {
        speakerName: NPC_NAME,
        voice: "lively",
        durationMs: TUTORIAL_LINE_MS
      })
    }, i * TUTORIAL_LINE_MS)
  )
  /* The built-in shop tutorial follows, and only ever shows once per player */
  setTimeout(() => {
    if (stillRunning()) api.showShopTutorial(id)
  }, TUTORIAL_LINES.length * TUTORIAL_LINE_MS)
}

/* ═══════════════ THE GUARDIAN ═══════════════ */
const guardianArea = {
  minX: Math.min(GUARDIAN.area.minX, GUARDIAN.area.maxX),
  maxX: Math.max(GUARDIAN.area.minX, GUARDIAN.area.maxX),
  minZ: Math.min(GUARDIAN.area.minZ, GUARDIAN.area.maxZ),
  maxZ: Math.max(GUARDIAN.area.minZ, GUARDIAN.area.maxZ)
}
const lastGuardianKill = {}
function xzInGuardianArea(x, z) {
  return (
    x >= guardianArea.minX && x < guardianArea.maxX + 1 && z >= guardianArea.minZ && z < guardianArea.maxZ + 1
  )
}
function inGuardianArea(pos) {
  return xzInGuardianArea(Math.floor(pos[0]), Math.floor(pos[2])) /* height is ignored on purpose */
}
function guardianKill(id) {
  lastGuardianKill[id] = api.now()
  /* Nothing is named as the killer: the Guardian is not an entity, so the killfeed line is added by hand */
  api.killLifeform(id)
  api.addCustomKillfeedMessage(
    { name: GUARDIAN.name, colour: GUARDIAN.nameColour },
    { eId: id },
    GUARDIAN.killfeedIcon
  )
  say(id, GUARDIAN.deathMessage, GUARDIAN.deathMessageColour)
  if (GUARDIAN.heartLoss) guardianTakeHearts(id)
}
function guardianTakeHearts(id) {
  /* Only permanent hearts count, so a Heart Flood bonus heart can't be lost for good */
  const permanent = getPermanentHp(id)
  const lostHp = Math.min(permanent, Math.max(0, Math.floor(GUARDIAN.heartLossCount)) * HP_PER_HEART)
  if (lostHp <= 0) return
  say(id, GUARDIAN.heartLossMessage.replace("{hearts}", lostHp / HP_PER_HEART), GUARDIAN.deathMessageColour)
  if (lostHp === permanent) eliminatePlayer(id)
  else {
    setMaxHp(id, getMaxHp(id) - lostHp)
    savePlayerData(id)
    updateLobbyBoard(id)
    refreshEverything()
  }
}
function guardianPatrol() {
  if (!GUARDIAN.enabled) return
  for (const id of activeIds()) {
    if (!getName(id) || isAdmin(id) || isEliminated(id))
      continue /* skips players who have not finished loading */
    /* isAlive is false on the respawn screen too, so a player waiting to respawn is never hit again */
    if (!api.isAlive(id) || api.now() - (lastGuardianKill[id] || 0) < 3000) continue
    if (inGuardianArea(api.getPosition(id))) guardianKill(id)
  }
}

/* Block protection: the same rectangle, every height */
const NATURAL_CAUSES = ["Sapling", "StemFruit", "MeltingIce", "FluidFlow"]
const lastBlockNotice = {}
function guardianProtects(x, z) {
  return GUARDIAN.enabled && GUARDIAN.protectBlocks && xzInGuardianArea(x, z)
}
function isAdminDbId(dbId) {
  if (!dbId) return false
  return api.getPlayerIds().some(id => isAdmin(id) && api.getPlayerDbId(id) === dbId)
}
onPlayerAttemptChangeBlock = (id, x, y, z) => {
  if (!guardianProtects(x, z) || isAdmin(id)) return
  if (api.now() - (lastBlockNotice[id] || 0) > 2000) {
    lastBlockNotice[id] = api.now()
    say(id, GUARDIAN.blockedMessage, GUARDIAN.deathMessageColour)
  }
  return "preventChange"
}
/* Covers everything the world does: mobs, explosions (even from TNT placed outside), fluids, growth */
onWorldAttemptChangeBlock = (x, y, z, fromBlock, toBlock, initiatorDbId, extraInfo) => {
  if (!guardianProtects(x, z) || isAdminDbId(initiatorDbId)) return
  if (!initiatorDbId && GUARDIAN.allowNaturalChanges && NATURAL_CAUSES.includes(extraInfo?.cause)) return
  return "preventChange"
}

/* ═══════════════ REWARD NPC ═══════════════ */
/* Placed from the Admin menu. Until then the Gold Block still works */
function spawnNpc() {
  if (!worldLoaded || !rewards.npc) return
  if (npcId !== null && api.checkValid(npcId)) return
  if (api.getBlock(rewards.npc.map(Math.floor)) === "Unloaded") return
  npcId = api.attemptCreateMeshEntity(
    "Person",
    { size: 1, pose: "standing", textures: { head: NPC_SKIN } },
    NPC_NAME
  )
  if (npcId === null) return
  api.setPosition(npcId, rewards.npc)
  api.setTargetedPlayerSettingForEveryone(npcId, "canAttack", false, true)
  api.setTargetedPlayerSettingForEveryone(npcId, "interactable", true, true)
  api.setTargetedPlayerSettingForEveryone(
    npcId,
    "interactionPrompt",
    (WEEKLY ? "Weekly" : "Daily") + " reward",
    true
  )
  rewards.npcId = npcId
  saveRewards()
}
function removeNpc() {
  const old = npcId ?? rewards.npcId
  if (old !== null && old !== undefined && api.checkValid(old)) api.deleteMeshEntity(old)
  npcId = null
  delete rewards.npcId
}
function npcSays(id, text) {
  sayDialogue(id, text, { speakerName: NPC_NAME, voice: "lively" })
}
onPlayerAltAction = (id, x, y, z, block, targetEId) => {
  if (npcId === null || targetEId !== npcId || isLocked(id)) return
  /* The input repeats while held, and one popup at a time is enough */
  if (api.now() - (lastNpcUse[id] || 0) < NPC_COOLDOWN_MS) return
  lastNpcUse[id] = api.now()
  if (claimedThisPeriod(id))
    return npcSays(id, "You've had this " + PERIOD_NAME + "'s reward. Come back in " + resetsIn() + "!")
  if (npcPopup[id]) {
    api.deleteUiRequest(id, npcPopup[id])
    delete pendingPopups[npcPopup[id]]
  }
  const { amt, item } = rewards.required
  npcSays(id, "Bring me " + amt + " [[" + item + "]] and I'll make it worth your while.")
  npcPopup[id] = askConfirm(
    id,
    "Trade " + describe(rewards.required) + " for this " + PERIOD_NAME + "'s reward?",
    () => {
      delete npcPopup[id]
      claimBonus(id)
      if (claimedThisPeriod(id)) npcSays(id, "A pleasure doing business!")
    }
  )
}

/* ═══════════════ MENU (shop UI) ═══════════════ */
/* Press H or type /menu. Every click is re-checked on the server */
const CATEGORIES = {
  hearts: "Hearts",
  rewards: "Rewards",
  bounties: "Bounties",
  trades: "Trades",
  admin: "Admin"
}
const openMenus = new Set()

function buildMenu(id) {
  for (const [category, key] of Object.values(menuItems[id] || {}))
    api.resetShopItemForPlayer(id, category, key)
  menuItems[id] = {}
  let order = 1000
  const add = (category, key, image, title, description, button, action, userInput) => {
    const item = {
      image,
      customTitle: title,
      description,
      canBuy: !!action,
      buyButtonText: button,
      sortPriority: order--
    }
    if (userInput) item.userInput = userInput
    api.createShopItemForPlayer(id, category, key, item)
    menuItems[id][category + "/" + key] = [category, key, action]
  }
  const me = getName(id),
    others = activeIds().filter(o => o !== id)
  for (const [key, title] of Object.entries(CATEGORIES))
    if (key !== "admin" || isAdmin(id)) api.configureShopCategoryForPlayer(id, key, { customTitle: title })

  add(
    "hearts",
    "stats",
    "Faction Protector",
    getHearts(id) + " hearts",
    "Cap " +
      getMaxCap(id) / HP_PER_HEART +
      " · Soul Keys " +
      getSoulKeys(id) +
      "/" +
      MAX_SOUL_KEYS +
      " · Kills " +
      getKills(id) +
      " · Deaths " +
      getDeaths(id),
    "Stats",
    null
  )
  for (const [special, block] of Object.entries(SPECIAL_ITEMS)) {
    if (special === JEWEL_NAME) continue
    const owned = findSpecial(id, special) !== null
    add(
      "hearts",
      block,
      block,
      special,
      owned ? "In your inventory." : "Craft one at a Workbench first.",
      "Use",
      owned &&
        (() => {
          const slot = findSpecial(id, special)
          if (slot !== null) useSpecial(id, special, slot)
        })
    )
  }
  add(
    "hearts",
    "withdraw",
    HEART_VESSEL_ITEM,
    "Withdraw Heart Vessels",
    "Turns your hearts into items.",
    "Withdraw",
    value => withdrawVessels(id, Number(value)),
    { type: "number", placeholderText: "Hearts" }
  )

  const done = claimedThisPeriod(id)
  add(
    "rewards",
    "required",
    rewards.required.item,
    "This " + PERIOD_NAME + ": " + describe(rewards.required),
    done
      ? "Claimed. Resets in " + resetsIn() + " (midnight EST)."
      : rewards.npc
        ? "Bring this to the " + NPC_NAME + "."
        : "Bring this to the Gold Block.",
    "Redeem TP",
    !done && rewards.spot && (() => teleportToRewards(id))
  )
  rewards.prizes.forEach((prize, i) =>
    add(
      "rewards",
      "prize" + i,
      prize.item,
      describe(prize),
      rewards.prizes.length > 1
        ? "One possible reward, picked at random."
        : "This " + PERIOD_NAME + "'s reward.",
      "Reward",
      null
    )
  )

  const dead = others.filter(isEliminated).map(getName)
  const hasJewel = findSpecial(id, JEWEL_NAME) !== null
  add(
    "hearts",
    "revive",
    JEWEL_ITEM,
    "Revive a player",
    !dead.length
      ? "Nobody is eliminated."
      : hasJewel
        ? "Uses one Resurrection Jewel."
        : "You need a Resurrection Jewel.",
    "Revive",
    hasJewel &&
      dead.length &&
      (name => {
        const tId = findPlayer(name),
          slot = findSpecial(id, JEWEL_NAME)
        if (!tId || !isEliminated(tId) || slot === null || isEliminated(id))
          return say(id, "That revive is no longer possible.", RED)
        api.setItemSlot(id, slot, "Air")
        revivePlayer(tId, 50)
        updateLobbyBoard(tId)
        refreshEverything()
        checkMilestones(tId, 50)
        broadcast("✨ " + me + " RESURRECTED " + name + "!", "#ff88ff", "fa-solid fa-gem")
      }),
    dead.length ? { type: "dropdown", dropdownOptions: dead, initialValue: dead[0] } : undefined
  )

  for (const b of Object.values(allBounties))
    add(
      "bounties",
      "b" + b.id,
      "Gold Block",
      b.hearts + "h on " + b.targetName,
      "Posted by " + b.posterName,
      b.posterName === me ? "Cancel" : "Open",
      b.posterName === me && (() => PLAYER_COMMANDS.clearbounty(id, [b.id]))
    )
  for (const other of others) {
    const name = getName(other)
    if (isEliminated(other) || bountyByTarget[name]) continue
    add(
      "bounties",
      "new_" + name,
      "Diamond Sword",
      "Bounty on " + name,
      "Paid from your own hearts.",
      "Place",
      value => PLAYER_COMMANDS.bounty(id, [name, value]),
      { type: "number", placeholderText: "Hearts" }
    )
  }

  const held = getHeldSlot(id)
  add(
    "trades",
    "sell",
    held?.name || "Chest",
    held ? "Sell held: " + (held.amount ?? 1) + "x " + held.name : "Hold an item to sell it",
    "Enter the price, e.g. 5 Diamond",
    "List",
    held &&
      (value => {
        const price = String(value)
            .trim()
            .match(/^(\d+)\s+(.+)$/),
          now = getHeldSlot(id)
        if (!price || !now) return say(id, "Enter the price as: amount item, e.g. 5 Diamond", RED)
        PLAYER_COMMANDS.sell(id, [now.name, now.amount ?? 1, price[2], price[1]])
      }),
    { type: "text", placeholderText: "5 Diamond" }
  )
  for (const ps of Object.values(playerSales)) {
    for (const o of Object.values(ps.orders)) {
      const mine = o.sellerName === me,
        text = o.amt + "x " + o.item + " for " + o.payAmt + "x " + o.pay
      add(
        "trades",
        o.sellerName + "_" + o.id,
        o.item,
        text,
        mine ? "Your sale" : "Sold by " + o.sellerName + (nameToId[o.sellerName] ? "" : " (offline)"),
        mine ? "Cancel" : "Buy",
        mine
          ? () => PLAYER_COMMANDS.cancelsale(id, [o.id])
          : nameToId[o.sellerName] &&
              (() =>
                askConfirm(id, "Buy " + text + " from " + o.sellerName + "?", () => {
                  /* The sale must still be the one that was shown */
                  if (playerSales[o.sellerName]?.orders[o.id] !== o)
                    return say(id, "That sale has gone.", RED)
                  acceptSale(id, o.sellerName, o.id)
                  refreshMenus()
                }))
      )
    }
  }

  if (!isAdmin(id)) return
  for (const key of Object.keys(EVENTS))
    add("admin", "ev_" + key, "Beacon", "Start " + key, EVENTS[key].banner, "Start", () =>
      ADMIN_COMMANDS.event(id, [key])
    )
  add("admin", "ev_stop", "Bedrock", "Stop event", activeEvent || "No event running", "Stop", () =>
    ADMIN_COMMANDS.event(id, ["stop"])
  )
  const names = activeIds().map(getName),
    pick = { type: "dropdown", dropdownOptions: names, initialValue: names[0] }
  for (const [cmd, image, title] of [
    ["reset", "Obsidian", "Reset stats"],
    ["restore", "Moonstone", "Restore backup"],
    ["remove", "Knight Sword", "Eliminate"]
  ])
    add(
      "admin",
      cmd,
      image,
      title,
      "Asks for confirmation.",
      "Go",
      name => ADMIN_COMMANDS[cmd](id, [name]),
      pick
    )
  for (const [mode, title] of [
    ["to", "Teleport to"],
    ["here", "Bring here"]
  ])
    add(
      "admin",
      "tp_" + mode,
      "Dirt",
      title,
      "Choose a player.",
      "Teleport",
      name => ADMIN_COMMANDS.tp(id, [mode, name]),
      pick
    )
  for (const name of names)
    add(
      "admin",
      "grant_" + name,
      "Diamond",
      "Grant: " + name,
      "hearts, kills, deaths or soulkeys, then an amount",
      "Grant",
      value => {
        const [feature = "", amount = ""] = String(value).trim().split(/\s+/)
        ADMIN_COMMANDS.grant(id, [name, feature, amount])
      },
      { type: "text", placeholderText: "hearts 2" }
    )
  add(
    "admin",
    "required",
    rewards.required.item,
    "Set reward requirement",
    "Now: " + describe(rewards.required),
    "Set",
    value => ADMIN_COMMANDS.setrequired(id, [String(value)]),
    { type: "text", placeholderText: "1 Diamond" }
  )
  add(
    "admin",
    "prizes",
    rewards.prizes[0].item,
    "Set possible rewards",
    "Now: " + rewards.prizes.map(describe).join(", "),
    "Set",
    value => ADMIN_COMMANDS.setrewards(id, [String(value)]),
    { type: "text", placeholderText: "1 Ultra Lucky Block, 5 Diamond" }
  )
  add(
    "admin",
    "spot",
    "Gold Block",
    "Set redeem spot",
    "Stand where players should arrive.",
    "Set here",
    () => ADMIN_COMMANDS.setspot(id)
  )
  add(
    "admin",
    "setnpc",
    "Gold Block",
    "Place reward NPC",
    "Puts the " + NPC_NAME + " where you stand.",
    "Place",
    () => ADMIN_COMMANDS.setnpc(id)
  )
  add(
    "admin",
    "removenpc",
    "Bedrock",
    "Remove reward NPC",
    "Goes back to the Gold Block.",
    "Remove",
    rewards.npc && (() => ADMIN_COMMANDS.removenpc(id))
  )
  add("admin", "boot", "Gold Block", "Server reboot", "Asks for confirmation.", "Reboot", () =>
    ADMIN_COMMANDS.serverboot(id)
  )
}
function refreshMenus() {
  for (const id of openMenus) if (api.playerIsInGame(id) && !isLocked(id)) buildMenu(id)
}
function openMenu(id) {
  buildMenu(id)
  api.openShop(id, false, "hearts")
}
onPlayerPressedButton = (id, buttonId) => {
  if (buttonId === MENU_BUTTON.id && !isLocked(id)) openMenu(id)
}
onPlayerToggledShopMenu = (id, isOpen) => {
  if (!isOpen) return openMenus.delete(id)
  if (isLocked(id)) return
  openMenus.add(id)
  buildMenu(id)
}
onPlayerBoughtShopItem = (id, categoryKey, itemKey, item, userInput) => {
  if (isLocked(id) || !Object.prototype.hasOwnProperty.call(CATEGORIES, categoryKey)) return
  if (categoryKey === "admin" && !isAdmin(id)) return
  const action = menuItems[id]?.[categoryKey + "/" + itemKey]?.[2]
  if (!action) return
  menuActor = id
  try {
    action(userInput)
  } finally {
    menuActor = null
  }
  refreshMenus()
}
onUiRequestResponded = (id, requestId, response) => {
  const popup = pendingPopups[requestId]
  if (!popup || popup.playerId !== id) return
  delete pendingPopups[requestId]
  if (response && !isLocked(id)) popup.onYes()
  refreshMenus()
}

/* If a protective callback ever throws, fail closed */
for (const [callback, value] of [
  ["playerCommand", true],
  ["onPlayerChangeBlock", "preventChange"],
  ["onPlayerAttemptOpenChest", "preventOpen"],
  ["onPlayerDamagingOtherPlayer", "preventDamage"],
  ["onPlayerAttemptCraft", "preventCraft"],
  ["onPlayerAttemptChangeBlock", "preventChange"],
  ["onWorldAttemptChangeBlock", "preventChange"],
  ["onPlayerDropItem", "preventDrop"]
])
  api.setCallbackValueFallback(callback, value)

/* ═══════════════ OFFICIAL ITEM NAMES (from Bloxdy/code-api) ═══════════════ */
const ITEM_NAME_LIST =
  "ITEM_LIST_PLACEHOLDER"
const ITEM_NAMES = new Map([...ITEM_NAME_LIST.split(";"), ...EXTRA_ITEM_NAMES].map(n => [n.toLowerCase(), n]))
/* The exact in-game spelling of an item or block, or null if there is no such thing */
function officialName(text) {
  return ITEM_NAMES.get(String(text).trim().toLowerCase()) || null
}
