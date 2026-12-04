import { useCallback, useRef, useState } from "react";

export type TouchControlsProps = {
  visible: boolean;
  scale?: number;
  lookSensitivity?: number;
  sneaking: boolean;
  sprinting: boolean;
  canMine: boolean;
  onMoveChange: (forward: number, strafe: number) => void;
  onJumpChange: (held: boolean) => void;
  onSneakToggle: () => void;
  onSprintToggle: () => void;
  onLookDelta: (dx: number, dy: number) => void;
  onAttackStart: () => void;
  onAttackEnd: () => void;
  onUse: () => void;
  onPickBlock: () => void;
  onDropItem: () => void;
};

export function TouchControls({
  visible,
  scale = 1,
  lookSensitivity = 1,
  sneaking,
  sprinting,
  canMine,
  onMoveChange,
  onJumpChange,
  onSneakToggle,
  onSprintToggle,
  onLookDelta,
  onAttackStart,
  onAttackEnd,
  onUse,
  onPickBlock,
  onDropItem,
}: TouchControlsProps) {
  const dpadRef = useRef<HTMLDivElement>(null);
  const dpadPointerId = useRef<number | null>(null);
  const lookPointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const jumpPointerId = useRef<number | null>(null);
  const attackPointerId = useRef<number | null>(null);

  const [thumb, setThumb] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [jumpActive, setJumpActive] = useState(false);
  const [attackActive, setAttackActive] = useState(false);

  const updateDpadFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = dpadRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const radius = Math.max(24, rect.width / 2);
      const rawX = (clientX - cx) / radius;
      const rawY = (clientY - cy) / radius;
      const mag = Math.hypot(rawX, rawY);
      const dead = 0.16;
      if (mag <= dead) {
        setThumb({ x: 0, y: 0 });
        onMoveChange(0, 0);
        return;
      }
      const clampedMag = Math.min(1, mag);
      const nx = (rawX / mag) * clampedMag;
      const ny = (rawY / mag) * clampedMag;
      setThumb({ x: nx, y: ny });
      // Screen up (-Y) is forward (+1); screen right (+X) is strafe (+1)
      onMoveChange(-ny, nx);
    },
    [onMoveChange],
  );

  if (!visible) return null;

  return (
    <div
      className="ore-touch-root"
      style={{ ["--ore-touch-scale" as string]: String(scale) }}
      aria-label="タッチ操作コントローラー"
    >
      {/* Full-viewport swipe look capture layer behind HUD/buttons */}
      <div
        className="ore-touch-look-zone"
        onPointerDown={(e) => {
          if (lookPointer.current !== null) return;
          lookPointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const ptr = lookPointer.current;
          if (!ptr || ptr.id !== e.pointerId) return;
          const dx = (e.clientX - ptr.x) * 1.45 * lookSensitivity;
          const dy = (e.clientY - ptr.y) * 1.45 * lookSensitivity;
          ptr.x = e.clientX;
          ptr.y = e.clientY;
          onLookDelta(dx, dy);
        }}
        onPointerUp={(e) => {
          if (lookPointer.current?.id === e.pointerId) {
            lookPointer.current = null;
          }
        }}
        onPointerCancel={(e) => {
          if (lookPointer.current?.id === e.pointerId) {
            lookPointer.current = null;
          }
        }}
      />

      {/* Left cluster: Bedrock D-pad / Thumbpad + Sneak & Sprint toggles */}
      <div className="ore-touch-left">
        <div className="ore-touch-toggles">
          <button
            type="button"
            className="ore-touch-icon-btn"
            data-active={sneaking}
            title="しゃがみ切替 (Sneak)"
            aria-label="しゃがみ切替"
            aria-pressed={sneaking}
            onPointerDown={(e) => {
              e.stopPropagation();
              onSneakToggle();
            }}
          >
            <img
              alt="Sneak"
              width={26}
              height={26}
              src={sneaking ? "/mc-textures/ui/sneak_pressed.png" : "/mc-textures/ui/sneak.png"}
            />
          </button>
          <button
            type="button"
            className="ore-touch-icon-btn"
            data-active={sprinting}
            title="ダッシュ切替 (Sprint)"
            aria-label="ダッシュ切替"
            aria-pressed={sprinting}
            onPointerDown={(e) => {
              e.stopPropagation();
              onSprintToggle();
            }}
          >
            <img
              alt="Sprint"
              width={26}
              height={26}
              src={sprinting ? "/mc-textures/ui/sprint_pressed.png" : "/mc-textures/ui/sprint.png"}
            />
          </button>
        </div>

        <div
          ref={dpadRef}
          className="ore-touch-dpad"
          onPointerDown={(e) => {
            e.stopPropagation();
            if (dpadPointerId.current !== null) return;
            dpadPointerId.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateDpadFromClient(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (dpadPointerId.current !== e.pointerId) return;
            updateDpadFromClient(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (dpadPointerId.current !== e.pointerId) return;
            dpadPointerId.current = null;
            setThumb({ x: 0, y: 0 });
            onMoveChange(0, 0);
          }}
          onPointerCancel={(e) => {
            if (dpadPointerId.current !== e.pointerId) return;
            dpadPointerId.current = null;
            setThumb({ x: 0, y: 0 });
            onMoveChange(0, 0);
          }}
        >
          <span className="ore-touch-arrow ore-touch-arrow--up">▲</span>
          <span className="ore-touch-arrow ore-touch-arrow--down">▼</span>
          <span className="ore-touch-arrow ore-touch-arrow--left">◀</span>
          <span className="ore-touch-arrow ore-touch-arrow--right">▶</span>
          <div
            className="ore-touch-thumb"
            style={{
              transform: `translate(${thumb.x * 34}px, ${thumb.y * 34}px)`,
            }}
          />
        </div>
      </div>

      {/* Right cluster: Secondary Pick/Drop + Attack/Use + Jump */}
      <div className="ore-touch-right">
        <div className="ore-touch-secondary-row">
          <button
            type="button"
            className="ore-touch-pill-btn"
            aria-label="ブロック選択 (Pick)"
            onPointerDown={(e) => {
              e.stopPropagation();
              onPickBlock();
            }}
          >
            スポイト
          </button>
          <button
            type="button"
            className="ore-touch-pill-btn"
            aria-label="アイテムを捨てる (Drop)"
            onPointerDown={(e) => {
              e.stopPropagation();
              onDropItem();
            }}
          >
            捨てる
          </button>
        </div>

        <div className="ore-touch-action-grid">
          <button
            type="button"
            className="ore-touch-action-btn"
            data-active={attackActive}
            aria-label={canMine ? "採掘 / 攻撃" : "攻撃"}
            onPointerDown={(e) => {
              e.stopPropagation();
              if (attackPointerId.current !== null) return;
              attackPointerId.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              setAttackActive(true);
              onAttackStart();
            }}
            onPointerUp={(e) => {
              if (attackPointerId.current !== e.pointerId) return;
              attackPointerId.current = null;
              setAttackActive(false);
              onAttackEnd();
            }}
            onPointerCancel={(e) => {
              if (attackPointerId.current !== e.pointerId) return;
              attackPointerId.current = null;
              setAttackActive(false);
              onAttackEnd();
            }}
          >
            {canMine ? "掘る/攻撃" : "攻撃"}
          </button>

          <button
            type="button"
            className="ore-touch-action-btn ore-touch-action-btn--use"
            aria-label="設置 / 使用"
            onPointerDown={(e) => {
              e.stopPropagation();
              onUse();
            }}
          >
            設置/使用
          </button>

          <button
            type="button"
            className="ore-touch-icon-btn ore-touch-jump-btn"
            data-active={jumpActive}
            aria-label="ジャンプ / 上昇"
            onPointerDown={(e) => {
              e.stopPropagation();
              if (jumpPointerId.current !== null) return;
              jumpPointerId.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              setJumpActive(true);
              onJumpChange(true);
            }}
            onPointerUp={(e) => {
              if (jumpPointerId.current !== e.pointerId) return;
              jumpPointerId.current = null;
              setJumpActive(false);
              onJumpChange(false);
            }}
            onPointerCancel={(e) => {
              if (jumpPointerId.current !== e.pointerId) return;
              jumpPointerId.current = null;
              setJumpActive(false);
              onJumpChange(false);
            }}
          >
            <img
              alt="Jump"
              width={28}
              height={28}
              src={jumpActive ? "/mc-textures/ui/jump_pressed.png" : "/mc-textures/ui/jump.png"}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
