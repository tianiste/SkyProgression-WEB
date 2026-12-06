import { useState } from "preact/hooks";
import { Shell, usePlayer } from "../../player/Shell";
import { ItemIcon } from "../../player/ItemIcon";
import { Head, Meter, UpgradeLine, MethodChart, perHour, rateUnit } from "../../player/parts";
import { PlayerModel } from "../../player/PlayerModel";
import { coins, num, pageUrl, type Overview } from "../../../lib/player";

/** The mod's Home tab: the method's stats against what this gear can reach, the rate now, the best next upgrade and coins / hour by method. */
export default function OverviewPage() {
  const state = usePlayer<Overview>("overview");
  const { data: d, q, update } = state;
  // The model wears what the player has on now; the stats use the best owned loadout, which can be other armor. Services
  // that send that armor (model.usedArmor) let the model show it; older ones only get the caption pointing to Gear used.
  const [shown, setShown] = useState<"worn" | "used">("worn");
  const used = new Set(d?.loadout.map((p) => p.id) ?? []);
  const sameArmor = !d || (d.model.usedArmor ? d.model.usedArmorWorn !== false : d.model.armor.every((a) => used.has(a.id)));
  const choose = !!d?.model.usedArmor && d.model.usedArmorWorn === false;
  const usedShown = choose && shown === "used";
  return (
    <Shell view="overview" state={state} prices cost god>
      {d && q && (
        <div class="grid-2">
          <section class="panel" aria-labelledby="stats-title">
            <Head id="stats-title" info="Now vs. the most this gear, tool, pet and HOTM tree can reach.">{d.methodLabel} stats</Head>
            <p class="muted small">{d.tool ?? "No mining tool"}</p>
            {d.stats.map((s) => <Meter key={s.stat} ledger={s} sources={s.top} more={pageUrl({ ...q, view: "gear" })} />)}
          </section>

          <div class="stack">
            <section class="panel" aria-labelledby="model-title">
              <h2 id="model-title" class="visually-hidden">{d.player} in their armor</h2>
              <PlayerModel data={d} armor={usedShown ? d.model.usedArmor : d.model.armor} note={
                <>
                  {choose && (
                    <div class="chips" role="group" aria-label="Armor on the model">
                      <button type="button" aria-pressed={!usedShown} onClick={() => setShown("worn")}>Worn now</button>
                      <button type="button" aria-pressed={usedShown} onClick={() => setShown("used")}>Used for stats</button>
                    </div>
                  )}
                  <p class="model-caption small">
                    {usedShown ? (
                      <><strong>Used for stats.</strong> Your best owned armor; the rest is in <a href="#loadout-title">Gear used</a>.</>
                    ) : (
                      <>
                        <strong>Wearing now.</strong>{" "}
                        {sameArmor ? "The stats use this armor." : choose ? "The stats use other armor." : <>The stats use your best owned gear: see <a href="#loadout-title">Gear used</a>.</>}
                      </>
                    )}
                  </p>
                </>
              } />
            </section>
            <section class="panel" aria-labelledby="rate-title">
              <Head id="rate-title" info={<>{num(d.efficiency)}% efficiency, {d.rate.model}. {d.rate.window[0]?.toUpperCase()}{d.rate.window.slice(1)}.</>}>Rate</Head>
              {d.rate.perHour === null ? (
                <p class="muted">{d.rate.error ?? (d.rate.supported ? "Can't compute from these stats." : "No rate model yet.")}</p>
              ) : (
                <>
                  <p class="big-number">
                    <strong>{d.rate.lowerBound ? "≥ " : ""}{perHour(d.rate.perHour)}</strong> {rateUnit(d.rate.unit)}
                  </p>
                  <p>{d.rate.coinsPerHour === null ? <span class="muted">No price for {d.rate.unit}</span> : <><strong class="coins">{coins(d.rate.coinsPerHour)}</strong> coins/h <span class="muted small">at {num(d.rate.coinsEach, (d.rate.coinsEach ?? 0) >= 100 ? 0 : 2)} each</span></>}</p>
                  <p class="small"><a href={pageUrl({ ...q, view: "methods" })}>Details</a></p>
                </>
              )}
            </section>

            <section class="panel" aria-labelledby="next-title">
              <Head id="next-title">Next upgrade</Head>
              {!d.api.inventory ? (
                <p class="muted">Needs Inventory API.</p>
              ) : d.next === null ? (
                <p class="muted">No priced upgrade. Unpriced ones are skipped.</p>
              ) : (
                <>
                  <UpgradeLine u={d.next.upgrade} />
                  <p class="small"><a href={pageUrl({ ...q, view: "upgrades" })}>Full plan</a></p>
                </>
              )}
            </section>
          </div>

          <section class="panel span-2" aria-labelledby="methods-title">
            <Head id="methods-title" info={<>Each method with its best owned gear and tool in its usual zone{d.comparison.godPotion ? ", with a God Potion" : ""}. Pick a row to switch. ≥ means some stat sources are unknown.</>}>Coins/h by method</Head>
            <MethodChart rows={d.comparison.rows} selected={d.method} onPick={(method) => update({ method })} />
          </section>

          {d.loadout.length > 0 && (
            <section class="panel span-2" aria-labelledby="loadout-title">
              <h2 id="loadout-title">Gear used</h2>
              <ul class="loadout">
                {d.loadout.map((p) => (
                  <li key={p.key}><ItemIcon id={p.id} /><span>{p.name}<span class="muted small"> {p.location}</span></span></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </Shell>
  );
}
