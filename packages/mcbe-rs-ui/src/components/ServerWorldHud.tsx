import type { StatusPayload } from "@mcbe-rs/api-types";
import { stripFormatting } from "../lib/mc/chatText";

export function ServerWorldHud({ status }: { status: StatusPayload }) {
  const sidebar = status.scoreboard_sidebar;
  return (
    <>
      {!!status.boss_bars?.length && (
        <div className="ore-boss-bars">
          {status.boss_bars.map(bar => (
            <label key={bar.unique_id}>
              {stripFormatting(bar.name)}
              <progress max={1} value={Math.min(1, Math.max(0, bar.health_percent))} />
            </label>
          ))}
        </div>
      )}
      {sidebar && (
        <section className="ore-scoreboard" aria-label="スコアボード">
          <strong>{stripFormatting(sidebar.label || sidebar.objective)}</strong>
          <ol>
            {sidebar.entries.map((entry, index) => (
              <li key={index}><span>{stripFormatting(entry.name)}</span> <b>{entry.score}</b></li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
