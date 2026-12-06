import { useState } from "preact/hooks";
import { Shell, usePlayer } from "../../player/Shell";
import { ItemIcon } from "../../player/ItemIcon";
import { Head, UpgradeLine, perHour, perHundredM, rateUnit } from "../../player/parts";
import { coins, num, type OtherEntry, type Step, type Upgrades } from "../../../lib/player";

/** Plan steps in runs: consecutive steps buying the same item (one coating on five pieces) read as one row. */
function runs(plan: Step[]): { first: number; steps: Step[] }[] {
  const out: { first: number; steps: Step[] }[] = [];
  plan.forEach((s, i) => {
    const last = out.at(-1);
    if (last && last.steps[0]!.upgrade.item.name === s.upgrade.item.name) last.steps.push(s);
    else out.push({ first: i, steps: [s] });
  });
  return out;
}

/** The mod's Upgrades tab: the step-by-step plan, every upgrade ranked by value, and the Other view (guide stage, bonuses the API can't see, progress to grind). */
export default function UpgradesPage() {
  const state = usePlayer<Upgrades>("upgrades");
  const { data: d, update } = state;
  const [part, setPart] = useState<"buy" | "other">("buy");
  if (!d) return <Shell view="upgrades" state={state} prices cost god />;
  const unit = d.unit;
  const per = rateUnit(unit);
  const model = d.rated
    ? `Gain = change in the ${d.methodLabel} rate (${unit}). Mining Speed counts only when it changes ticks per block; cooldown counts through uptime.`
    : d.rateModel ? "Gain = drop multiplier (Fortune × Spread × Pristine); no rate from these stats." : `Gain = drop multiplier; no rate model for ${d.methodLabel} yet.`;
  const last = d.plan.at(-1);
  return (
    <Shell view="upgrades" state={state} prices cost god>
      <div class="chips" role="group" aria-label="Upgrades to show">
        <button type="button" aria-pressed={part === "buy"} onClick={() => setPart("buy")}>Purchases</button>
        <button type="button" aria-pressed={part === "other"} onClick={() => setPart("other")}>Other</button>
      </div>
      {part === "buy" ? (
        !d.api.inventory ? (
          <p class="muted">Needs Inventory API.</p>
        ) : (
          <div class="grid-2">
            <section class="panel" aria-labelledby="plan-title">
              <Head id="plan-title" info="Best value first, then recompute and repeat. Unpriced and blocked upgrades are skipped. Owned materials are used first; costs don't subtract selling what gets replaced.">Plan</Head>
              {last ? (
                <p>{d.plan.length} steps: <strong class="gain">+{num(last.totalGain)}%</strong> for <strong class="coins">{coins(last.totalCost)}</strong>{last.rate !== null && <> → {perHour(last.rate)} {per}</>}</p>
              ) : <p class="muted">No priced upgrade.</p>}
              {d.bestMethod && d.bestMethod.id !== d.method && (
                <p class="small">
                  <span class="muted">Best method: </span>
                  <button type="button" class="link-button" aria-label={`Switch the method to ${d.bestMethod.label}`} onClick={() => update({ method: d.bestMethod!.id })}>{d.bestMethod.label}</button>
                  {d.bestMethod.coinsPerHour !== null && <span class="muted">, {coins(d.bestMethod.coinsPerHour)} coins/h</span>}
                </p>
              )}
              {last && <p class="muted small">{d.planGainBasis || "Each gain is counted after the steps above it."}</p>}
              {runs(d.plan).map(({ first, steps }) => {
                const end = steps.at(-1)!;
                const before = first === 0 ? 0 : d.plan[first - 1]!.totalGain;
                return (
                  <div key={first}>
                    {steps.length === 1 ? (
                      <UpgradeLine u={end.upgrade} rank={first + 1} unit={unit} />
                    ) : (
                      <Run steps={steps} first={first} gain={end.totalGain - before} unit={unit} />
                    )}
                    {steps.map((s, i) => s.needsNote ? <p key={i} class="step-needs small">{steps.length > 1 ? `Step ${first + i + 1}: ` : ""}{s.needsNote}</p> : null)}
                    <p class="step-total muted small">Σ +{num(end.totalGain)}% · {coins(end.totalCost)}{end.rate !== null ? ` · ${perHour(end.rate)} ${per}` : ""}</p>
                  </div>
                );
              })}
            </section>
            <section class="panel" aria-labelledby="ranked-title">
              <Head id="ranked-title" info={`${model} Each is compared with your current setup: alternatives, not a shopping list.`}>All upgrades <span class="count">{d.ranked.length}</span></Head>
              {d.ranked.length > 0 && <p class="muted small">{d.rankedGainBasis || "Each gain on its own, against your setup now. Best value per coin first."}</p>}
              {d.ranked.map((u, i) => <UpgradeLine key={i} u={u} rank={i + 1} unit={unit} />)}
              {d.ranked.length === 0 && <p class="muted">None found.</p>}
            </section>
          </div>
        )
      ) : (
        <Other d={d} model={model} />
      )}
    </Shell>
  );
}

/** A run of the same item in the plan: one row with the combined gain and cost, the single steps inside. */
function Run({ steps, first, gain, unit }: { steps: Step[]; first: number; gain: number; unit: string }) {
  const u = steps[0]!.upgrade;
  const cost = steps.every((s) => s.upgrade.cost !== null) ? steps.reduce((sum, s) => sum + s.upgrade.cost!, 0) : null;
  const value = perHundredM(gain, cost);
  return (
    <details class="upgrade run">
      <summary>
        <ItemIcon id={u.item.icon || (u.current ? u.current.id : u.item.id)} />
        <span class="upgrade-name">
          <span><span class="muted">{first + 1}–{first + steps.length}. </span>{u.item.name} ×{steps.length}</span>
          <span class="muted small">{u.item.modification ? `On ${steps.length} pieces` : `${steps.length} times`}</span>
        </span>
        <span class="upgrade-gain">+{num(gain)}%</span>
        <span class={cost === null ? "upgrade-cost muted" : "upgrade-cost"}>
          {cost === null ? "Price unknown" : `${coins(cost)} coins`}
          {value && <span class="per-coin muted small">{value}</span>}
        </span>
      </summary>
      <div class="run-steps">
        {steps.map((s, i) => <UpgradeLine key={i} u={s.upgrade} rank={first + i + 1} unit={unit} />)}
      </div>
    </details>
  );
}

function Other({ d, model }: { d: Upgrades; model: string }) {
  const o = d.other;
  return (
    <div class="grid-2">
      <section class="panel span-2" aria-labelledby="stage-title">
        <Head id="stage-title" info="Placed on the community early/mid/end mining checklist by its stage headings only (HOTM tier, Divan armor, drill, Pendant). For orientation, not a fixed order.">Stage: {o.stage.name}</Head>
        <p>From {o.stage.because.join(", ")}. {o.stage.next}</p>
        <details class="hidden-sources">
          <summary class="small">Checklist items ({o.stage.nextItems.length})</summary>
          <ul class="small notes">{o.stage.nextItems.map((n, i) => <li key={i} class={n.endsWith("(you own one)") ? "owned" : ""}>{n}</li>)}</ul>
        </details>
      </section>
      <section class="panel" aria-labelledby="unchecked-title">
        <Head id="unchecked-title" info={`Permanent bonuses the API never shows; skip what you have. Price: buy quote for the whole amount. ${o.rated ? "" : model}`}>Not in the API</Head>
        {o.unchecked.length === 0 && <p class="muted">None for {d.methodLabel}.</p>}
        {o.hidden > 0 && <p class="muted small">+{o.hidden} not affecting {d.methodLabel}</p>}
        {o.unchecked.map((e) => <OtherLine key={e.id} e={e} right={e.cost === null ? "Price unknown" : `${coins(e.cost)} coins`} d={d} />)}
      </section>
      <section class="panel" aria-labelledby="grind-title">
        <Head id="grind-title" info="HOTM perks, tokens and tiers, Mining skill, collections, pet levels, Compact and forge-only items, ranked by gain alone.">Grind</Head>
        {!d.api.inventory && <p class="warn small">Inventory API off: Compact and forge items skipped.</p>}
        {o.grinding.length === 0 && <p class="muted">Nothing for {d.methodLabel}.</p>}
        {o.grinding.map((e, i) => <OtherLine key={e.id} e={e} rank={i + 1} right={e.distance} d={d} />)}
      </section>
    </div>
  );
}

function OtherLine({ e, right, rank, d }: { e: OtherEntry; right: string; rank?: number; d: Upgrades }) {
  const forge = e.id.startsWith("forge:");
  return (
    <details class="upgrade">
      <summary>
        <ItemIcon id={d.otherIcons?.[e.id] || e.id} />
        <span class="upgrade-name">
          <span>{rank !== undefined && <span class="muted">{rank}. </span>}{e.name}</span>
          <span class="muted small">{e.effect}</span>
        </span>
        <span class="upgrade-gain">{e.gain === null ? <span class="muted">not modelled</span> : `+${num(e.gain)}%`}</span>
        <span class={right === "Ready" ? "upgrade-cost gain" : "upgrade-cost"}>{right}</span>
      </summary>
      <dl class="facts">
        <dt>Gain</dt><dd>{e.gain === null ? "not modelled" : `+${num(e.gain)}% in ${d.methodLabel}`}</dd>
        {e.requirement && <><dt>Needs</dt><dd>{e.requirement}</dd></>}
        {e.distance && <><dt>Now</dt><dd>{e.distance}</dd></>}
        {e.how && <><dt>How</dt><dd>{e.how}</dd></>}
        {(e.cost !== null || forge) && <><dt>{forge ? "Missing materials" : "Price"}</dt><dd>{e.cost === null ? "price unknown" : `${coins(e.cost)} coins`}</dd></>}
        {e.note && <><dt>Note</dt><dd>{e.note}</dd></>}
      </dl>
    </details>
  );
}
