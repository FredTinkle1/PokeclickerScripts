/**
 * TINKLE AUTOMATION: foreground Battle Frontier optimizer.
 * Native combat and reward functions remain authoritative.
 */
class AutomationBattleFrontier
{
    static Settings = { FeatureEnabled: "BattleFrontier-FightEnabled", Mode: "BattleFrontier-Mode",
        Fallback: "BattleFrontier-Fallback", Oak: "BattleFrontier-Oak" };
    static modes = { bp: "Battle Points", eggs: "Egg Steps", gems: "Gems", max: "Maximum Stage" };
    static owner = null;
    static mode = "bp";
    static gemType = null;
    static plan = null;
    static session = null;
    static timer = null;
    static retries = 0;
    static retryStage = 0;
    static intentional = false;
    static cache = new Map();
    static panel = null;
    static tracker = null;
    static rows = {};
    static ready = false;
    static lastOak = 0;
    static lastTracker = 0;
    static yielding = false;
    static temporaryQueue = new Set();
    static yieldStage = 0;
    static lastQueueFill = 0;

    static initialize(step)
    {
        const S = this.Settings, storage = Automation.Utils.LocalStorage;
        if (step === Automation.InitSteps.BuildMenu)
        {
            storage.setDefaultValue(S.Mode, "bp");
            storage.setDefaultValue(S.Fallback, "bp");
            storage.setDefaultValue(S.Oak, false);
            const box = Automation.Menu.addCategory("battleFrontierFightButtons", "Battle Frontier");
            this.panel = box.parentElement;
            this.panel.hidden = true;
            const button = Automation.Menu.addAutomationButton("Auto Fight", S.FeatureEnabled,
                "Automatically runs the selected Frontier strategy.", box, true);
            button.addEventListener("click", () => {
                if (storage.getValue(S.FeatureEnabled) === "true") this.activate("manual", storage.getValue(S.Mode));
                else this.stop(false);
            });
            const select = (label, key, keys) => {
                const wrapper = document.createElement("div");
                const title = document.createElement("label");
                title.textContent = label;
                wrapper.appendChild(title);
                const elem = Automation.Menu.createDropDownListElement(key);
                for (const k of keys) elem.add(new Option(this.modes[k], k));
                elem.value = keys.includes(storage.getValue(key)) ? storage.getValue(key) : keys[0];
                elem.onchange = () => {
                    storage.setValue(key, elem.value);
                    if (key === S.Mode && this.owner === "manual") this.activate("manual", elem.value);
                };
                wrapper.appendChild(elem);
                box.appendChild(wrapper);
                return elem;
            };
            this.modeSelect = select("Mode", S.Mode, Object.keys(this.modes));
            this.fallbackSelect = select("Maximum Stage fallback", S.Fallback, ["bp", "eggs", "gems"]);
            const oak = Automation.Menu.addAutomationButton("Auto Oak Items", S.Oak,
                "Equip mode-specific Oak Items while Frontier automation is active.", box);
            oak.addEventListener("click", () => { if (this.owner) this.applyOak(); });
            Automation.Menu.forceAutomationState(S.FeatureEnabled, false);

            const details = document.createElement("details");
            details.id = "automationBattleFrontierTracker";
            details.open = true;
            details.hidden = true;
            Object.assign(details.style, { width: "240px", maxWidth: "100%", background: "#444", color: "#eee",
                border: "1px solid #aaa", borderRadius: "5px", fontSize: "12px", boxSizing: "border-box" });
            const summary = document.createElement("summary");
            summary.textContent = "Battle Frontier Tracker";
            Object.assign(summary.style, { padding: "8px 10px", cursor: "pointer", fontWeight: "bold" });
            details.appendChild(summary);
            const body = document.createElement("div");
            Object.assign(body.style, { padding: "6px 10px", maxHeight: "40vh", overflowY: "auto" });
            details.appendChild(body);
            for (const name of ["Mode","Current stage","Target stage","Highest stage","Completed runs","Retries","Phase","Temporary queued",
                "Session time","BP earned","BP/hour","Egg steps","Egg steps/hour","Gems earned","Gems/hour","Money earned","Money/hour"])
            {
                const row = document.createElement("div");
                Object.assign(row.style, { display: "flex", justifyContent: "space-between", gap: "6px" });
                const label = document.createElement("span"), value = document.createElement("b");
                label.textContent = name; value.textContent = "-";
                row.append(label, value); body.appendChild(row); this.rows[name] = value;
            }
            (document.getElementById("automationLeftSidebar") || document.body).appendChild(details);
            this.tracker = details;
        }
        else if (step === Automation.InitSteps.Finalize && !this.ready)
        {
            this.ready = true;
            this.installHooks();
            this.timer = setInterval(() => {
                try { this.tick(); }
                catch (error) { console.error("[TINKLE AUTOMATION] Frontier stopped:", error); this.stop(false); }
            }, 250);
        }
    }

    static findTown()
    {
        return Object.values(TownList).find(town => Automation.Utils.Route.canMoveToTown(town)
            && town.content?.some(content => Automation.Utils.isInstanceOf(content, "BattleFrontierTownContent")
                && content.isUnlocked()));
    }

    static estimate(mode, gemType = null)
    {
        const town = this.findTown();
        if (!town || !App.game.battleFrontier?.canAccess()) return null;
        if (mode === "gems" && !App.game.gems.canAccess()) return null;
        const key = mode + ":" + gemType;
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.at < 30000) return cached.plan;
        // Native type-pair attack calculation, weighted by base-species encounter distribution.
        const groups = new Map();
        for (const p of pokemonMap.filter(p => p.id > 0))
        {
            if (!(p.id > 0) || p.nativeRegion < 0 || p.nativeRegion > player.highestRegion()) continue;
            const id = Math.floor(p.id);
            if (!groups.has(id)) groups.set(id, []);
            groups.get(id).push(p);
        }
        const pairs = new Map();
        for (const forms of groups.values())
            for (const p of forms)
            {
                const t1 = p.type[0], t2 = p.type[1] ?? PokemonType.None;
                const k = t1 + ":" + t2;
                const pair = pairs.get(k) || { t1, t2, weight: 0 };
                pair.weight += 1 / forms.length;
                pairs.set(k, pair);
            }
        const distribution = [...pairs.values()].map(p => ({
            ...p, weight: p.weight / Math.max(1, groups.size),
            attack: App.game.party.calculatePokemonAttack(p.t1, p.t2, true,
                GameConstants.Region.none, false, false, WeatherType.Clear),
            gems: gemType === null ? 2 : (p.t1 === gemType ? (p.t2 === PokemonType.None ? 2 : 1) : 0)
                + (p.t2 === gemType ? 1 : 0)
        }));
        const highest = App.game.statistics.battleFrontierHighestStageCompleted();
        const multiplier = App.game.breeding.multiplier.getBonus("eggStep");
        let elapsed = 0, eggs = 0, gems = 0, best = null;
        for (let stage = 1; stage <= 10000; stage++)
        {
            const hp = PokemonFactory.routeHealth(stage + 10, GameConstants.Region.none);
            const tick = GameConstants.BATTLE_FRONTIER_TICK / 1000 * (stage <= highest ? 1 : 2);
            let averageHits = 0, unsafeWeight = 0, gemWeight = 0;
            for (const p of distribution)
            {
                const hits = p.attack > 0 ? Math.ceil(hp / p.attack) : Infinity;
                if (!Number.isFinite(hits) || hits * tick * 3 >= GameConstants.GYM_TIME / 1000)
                    unsafeWeight += p.weight;
                averageHits += p.weight * hits;
                gemWeight += p.weight * p.gems;
            }
            const duration = 3 * averageHits * tick;
            if (!Number.isFinite(duration) || duration >= GameConstants.GYM_TIME / 1000 || unsafeWeight > .02) break;
            elapsed += duration;
            eggs += 3 * Math.round(Number(Math.sqrt(MapHelper.normalizeRoute(stage, GameConstants.Region.none)).toFixed(2)) * multiplier);
            gems += 3 * Math.ceil(stage / 80) * gemWeight;
            const bp = Math.round(stage * Math.max(1, stage / 100));
            const reward = mode === "eggs" ? eggs : mode === "gems" ? gems : bp;
            const resetTime = GameConstants.GYM_TIME / 1000 + .5;
            const rate = reward / (elapsed + resetTime);
            if (!best || rate > best.rate) best = { town: town.name, stage, rate, bp, eggs, gems, seconds: elapsed + resetTime };
        }
        this.cache.set(key, { at: Date.now(), plan: best });
        return best;
    }

    static applyOak()
    {
        const enabled = Automation.Utils.LocalStorage.getValue(this.Settings.Oak) === "true";
        if (!enabled) return;
        const items = this.mode === "eggs"
            ? [OakItemType.Magma_Stone, OakItemType.Exp_Share, OakItemType.Shiny_Charm]
            : [OakItemType.Exp_Share, OakItemType.Magma_Stone, OakItemType.Shiny_Charm];
        Automation.Utils.OakItem.equipLoadout(items);
    }

    static activate(owner, mode, gemType = null)
    {
        mode = this.modes[mode] ? mode : "bp";
        if (this.owner === owner && this.mode === mode && this.gemType === gemType) return;
        this.restoreQueue();
        this.owner = owner;
        this.mode = mode;
        this.gemType = gemType;
        this.plan = null;
        this.retries = 0;
        this.retryStage = 0;
        this.cache.clear();
        this.session = { start: Date.now(), bp: 0, money: 0, eggs: 0, gems: 0, runs: 0 };
        this.applyOak();
        this.syncButton(true);
    }

    static syncButton(on)
    {
        const id = this.Settings.FeatureEnabled;
        const button = document.getElementById(id);
        Automation.Utils.LocalStorage.setValue(id, on);
        if (button)
        {
            button.textContent = on ? "On" : "Off";
            button.classList.toggle("btn-success", on);
            button.classList.toggle("btn-danger", !on);
        }
    }

    static startFocus(mode, gemType = null)
    {
        const town = this.findTown();
        if (!town) return false;
        if (App.game.gameState !== GameConstants.GameState.battleFrontier)
        {
            Automation.Utils.Route.moveToTown(town.name);
            if (!Automation.Utils.Route.isPlayerInTown(town.name)) return false;
            App.game.battleFrontier.enter();
        }
        this.activate("focus", mode, gemType);
        return true;
    }

    static stopFocus()
    {
        if (this.owner === "focus") this.stop(true);
    }

    static stop(leave)
    {
        this.restoreQueue();
        if (this.owner && this.session) this.session.end = Date.now();
        this.owner = null;
        this.plan = null;
        this.syncButton(false);
        if (leave && App.game.gameState === GameConstants.GameState.battleFrontier)
        {
            this.intentional = true;
            try { BattleFrontierRunner.end(); App.game.battleFrontier.leave(); }
            finally { this.intentional = false; }
        }
    }

    static ForceStop() { this.stop(true); }

    static restoreQueue()
    {
        const breeding = App.game.breeding;
        if (this.temporaryQueue.size && breeding?.queueList)
        {
            // Remove only entries we inserted, leaving the player's own queue intact.
            for (let i = breeding.queueList().length - 1; i >= 0; i--)
            {
                const entry = breeding.queueList()[i];
                if (entry[0] === EggType.Pokemon && this.temporaryQueue.has(entry[1])) breeding.removeFromQueue(i);
            }
        }
        this.temporaryQueue.clear();
        this.yielding = false;
        this.yieldStage = 0;
        this.lastQueueFill = 0;
    }

    static fillYieldQueue()
    {
        const breeding = App.game.breeding;
        if (!breeding.canAccess() || !breeding.hasFreeQueueSlot()) return;
        const enemy = BattleFrontierBattle.enemyPokemon();
        const party = App.game.party;
        // Rank by actual contribution against the current Frontier opponent.
        // Queue-only: do not intentionally put Pokémon into active egg slots.
        const candidates = party.partyPokemonActiveInSubRegion(GameConstants.Region.none, player.subregion)
            .filter(p => !p.breeding && p.level === 100)
            .map(p => ({ p, damage: party.calculateOnePokemonAttack(p,
                enemy?.type1 ?? PokemonType.None, enemy?.type2 ?? PokemonType.None,
                GameConstants.Region.none, true, false, false, WeatherType.Clear) }))
            .sort((a, b) => b.damage - a.damage);
        for (const { p } of candidates)
        {
            if (!breeding.hasFreeQueueSlot()) break;
            // TypeScript private method is a normal runtime method in v0.10.26.
            // It uses native queue insertion and sets breeding=true; no attack values are edited.
            if (typeof breeding.addPokemonToQueue !== "function") break;
            if (breeding.addPokemonToQueue(p)) this.temporaryQueue.add(p.id);
        }
    }

    static installHooks()
    {
        const module = this;
        const defeat = BattleFrontierBattle.defeatPokemon;
        BattleFrontierBattle.defeatPokemon = function (...args)
        {
            const session = module.owner && module.session;
            if (!session) return defeat.apply(this, args);
            const stage = BattleFrontierRunner.stage();
            const before = App.game.statistics.totalGemsGained();
            const steps = Math.round(Number(Math.sqrt(MapHelper.normalizeRoute(stage, GameConstants.Region.none)).toFixed(2)) * App.game.breeding.multiplier.getBonus("eggStep"));
            const result = defeat.apply(this, args);
            if (session)
            {
                session.eggs += steps;
                session.gems += App.game.statistics.totalGemsGained() - before;
            }
            return result;
        };
        const lost = BattleFrontierRunner.battleLost;
        BattleFrontierRunner.battleLost = function (...args)
        {
            if (!module.owner || !this.started()) return lost.apply(this, args);
            const stage = this.stage();
            // The native timeout always runs to completion and pays its own rewards.
            if (module.mode === "max") module.retries++;
            const session = module.session;
            const bp = App.game.statistics.totalBattlePoints(), money = App.game.statistics.totalMoney();
            module.intentional = true;
            try { return lost.apply(this, args); }
            finally
            {
                module.intentional = false;
                if (session)
                {
                    session.runs++;
                    session.bp += App.game.statistics.totalBattlePoints() - bp;
                    session.money += App.game.statistics.totalMoney() - money;
                }
                module.restoreQueue();
                if (module.mode === "max" && module.retries >= 3)
                {
                    const fallback = Automation.Utils.LocalStorage.getValue(module.Settings.Fallback);
                    module.mode = ["bp","eggs","gems"].includes(fallback) ? fallback : "bp";
                }
                module.plan = null;
                module.applyOak();
            }
        };
        const end = BattleFrontierRunner.end;
        BattleFrontierRunner.end = function (...args)
        {
            const result = end.apply(this, args);
            if (module.owner && !module.intentional) module.stop(false);
            return result;
        };
    }

    static tick()
    {
        const inside = App.game.gameState === GameConstants.GameState.battleFrontier;
        this.panel.hidden = !inside;
        if (this.tracker) this.tracker.hidden = !inside && !this.owner;
        if (!inside)
        {
            if (this.owner) this.stop(false);
            return;
        }
        if (this.owner)
        {
            if (Date.now() - this.lastOak >= 5000) { this.lastOak = Date.now(); this.applyOak(); }
            if (this.mode !== "max" && !this.plan)
                this.plan = this.estimate(this.mode, this.gemType);
            if (BattleFrontierRunner.started())
            {
                if (this.mode !== "max" && this.plan && BattleFrontierRunner.stage() > this.plan.stage)
                {
                    if (!this.yielding) { this.yielding = true; this.yieldStage = BattleFrontierRunner.stage(); }
                    if (Date.now() - this.lastQueueFill >= 1000)
                    {
                        this.lastQueueFill = Date.now();
                        this.fillYieldQueue();
                    }
                }
            }
            else
            {
                this.restoreQueue();
                // Native loss resets the checkpoint. A pre-existing manual checkpoint is resumed.
                BattleFrontierRunner.start(true);
            }
        }
        if (Date.now() - this.lastTracker >= 1000) { this.lastTracker = Date.now(); this.updateTracker(); }
    }

    static updateTracker()
    {
        if (!this.session) return;
        const s = this.session, seconds = Math.max(1, ((s.end ?? Date.now()) - s.start) / 1000);
        const fmt = n => Math.round(n).toLocaleString();
        const rate = n => fmt(n * 3600 / seconds);
        const values = { "Mode": (this.owner ? this.modes[this.mode] : "Stopped"),
            "Current stage": fmt(BattleFrontierRunner.stage()), "Target stage": this.mode === "max" ? "Highest possible" : this.plan?.stage ?? "-",
            "Highest stage": fmt(App.game.statistics.battleFrontierHighestStageCompleted()),
            "Completed runs": fmt(s.runs), "Retries": Math.min(this.retries, 2) + "/2",
            "Phase": this.yielding ? "Waiting for natural defeat" : this.owner ? "Fighting" : "Stopped",
            "Temporary queued": fmt(this.temporaryQueue.size),
            "Session time": [Math.floor(seconds/3600), Math.floor(seconds/60)%60, Math.floor(seconds)%60].map(n => String(n).padStart(2,"0")).join(":"),
            "BP earned": fmt(s.bp), "BP/hour": rate(s.bp), "Egg steps": fmt(s.eggs), "Egg steps/hour": rate(s.eggs),
            "Gems earned": fmt(s.gems), "Gems/hour": rate(s.gems), "Money earned": fmt(s.money), "Money/hour": rate(s.money) };
        for (const [name, value] of Object.entries(values))
            if (this.rows[name].textContent !== String(value)) this.rows[name].textContent = value;
    }
}
