import type { PlayerVitals } from "@mcbe-rs/api-types";

type Stat = "health" | "hunger" | "armor" | "air" | "absorption";
const statLabels: Record<Stat, string> = {
  health: "体力",
  hunger: "空腹度",
  armor: "防御力",
  air: "酸素",
  absorption: "衝撃吸収",
};

function StatRow({ kind, value, max }: { kind: Stat; value: number; max: number }) {
  const icons =
    kind === "air"
      ? 10
      : Math.min(40, Math.ceil(max / 2));

  return (
    <div
      className={`ore-survival-stat ore-survival-stat--${kind}`}
      role="img"
      aria-label={`${statLabels[kind]}: ${value} / ${max}`}
    >
      {Array.from({ length: icons }, (_, index) => {
        if (kind === "air") {
          const step = max / 10;
          const fill = value >= (index + 1) * step ? "full" : value > index * step ? "half" : "empty";
          return <span key={index} data-fill={fill} />;
        }
        const units = Math.ceil(value) - index * 2;
        return <span key={index} data-fill={units >= 2 ? "full" : units === 1 ? "half" : "empty"} />;
      })}
    </div>
  );
}

export function SurvivalHud({
  vitals,
  submergedAir,
}: {
  vitals?: PlayerVitals | null;
  submergedAir?: number | null;
}) {
  if (!vitals && submergedAir == null) return null;
  const health = vitals?.health;
  const maxHealth = vitals?.max_health;
  const hunger = vitals?.hunger;
  const experience = vitals?.experience == null ? null : Math.min(1, Math.max(0, vitals.experience));
  const level = vitals?.level;
  const armor = vitals?.armor ?? 0;
  const absorption = vitals?.absorption ?? 0;
  const air = vitals?.air ?? submergedAir ?? null;
  const maxAir = vitals?.max_air ?? 300;
  const showAir = air != null && (air < maxAir || submergedAir != null);

  if (
    health == null &&
    hunger == null &&
    experience == null &&
    level == null &&
    armor <= 0 &&
    absorption <= 0 &&
    !showAir
  ) {
    return null;
  }

  return (
    <div className="ore-survival-hud">
      {(armor > 0 || showAir) && (
        <div className="ore-survival-stats ore-survival-stats--secondary">
          {armor > 0 && <StatRow kind="armor" value={armor} max={20} />}
          {showAir && air != null && <StatRow kind="air" value={air} max={maxAir} />}
        </div>
      )}
      {absorption > 0 && (
        <div className="ore-survival-stats ore-survival-stats--secondary">
          <StatRow kind="absorption" value={absorption} max={Math.max(2, Math.ceil(absorption))} />
        </div>
      )}
      <div className="ore-survival-stats">
        {health != null && <StatRow kind="health" value={health} max={maxHealth ?? 20} />}
        {hunger != null && <StatRow kind="hunger" value={hunger} max={20} />}
      </div>
      {level != null && level > 0 && <span className="ore-survival-level">{level}</span>}
      {experience != null && (
        <div
          className="ore-survival-xp"
          role="progressbar"
          aria-label="経験値"
          aria-valuenow={Math.round(experience * 100)}
        >
          <div style={{ clipPath: `inset(0 ${(1 - experience) * 100}% 0 0)` }} />
        </div>
      )}
    </div>
  );
}
