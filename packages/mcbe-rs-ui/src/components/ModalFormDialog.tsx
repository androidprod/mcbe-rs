import { useEffect, useMemo, useState } from "react";
import { stripFormatting } from "../lib/mc/chatText";
import { OreButton, OreDialog } from "./ore/OrePrimitives";

export type PendingModalForm = {
  form_id: number;
  form_json: string;
};

type SimpleFormButton = {
  text: string;
  image?: { type?: "path" | "url"; data?: string } | null;
};

type SimpleFormPayload = {
  type: "form";
  title?: string;
  content?: string;
  buttons?: SimpleFormButton[];
};

type ModalFormPayload = {
  type: "modal";
  title?: string;
  content?: string;
  button1?: string;
  button2?: string;
};

type CustomFormElement =
  | { type: "label"; text?: string }
  | { type: "input"; text?: string; placeholder?: string; default?: string }
  | { type: "toggle"; text?: string; default?: boolean }
  | { type: "slider"; text?: string; min?: number; max?: number; step?: number; default?: number }
  | { type: "step_slider"; text?: string; steps?: string[]; default?: number }
  | { type: "dropdown"; text?: string; options?: string[]; default?: number };

type CustomFormPayload = {
  type: "custom_form";
  title?: string;
  content?: CustomFormElement[];
};

export type ParsedModalForm =
  | SimpleFormPayload
  | ModalFormPayload
  | CustomFormPayload
  | { type: "unknown"; raw: string };

export function parseModalFormJson(raw: string): ParsedModalForm {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return { type: "unknown", raw };
    if (parsed.type === "form") {
      return {
        type: "form",
        title: typeof parsed.title === "string" ? parsed.title : "",
        content: typeof parsed.content === "string" ? parsed.content : "",
        buttons: Array.isArray(parsed.buttons) ? (parsed.buttons as SimpleFormButton[]) : [],
      };
    }
    if (parsed.type === "modal") {
      return {
        type: "modal",
        title: typeof parsed.title === "string" ? parsed.title : "",
        content: typeof parsed.content === "string" ? parsed.content : "",
        button1: typeof parsed.button1 === "string" ? parsed.button1 : "OK",
        button2: typeof parsed.button2 === "string" ? parsed.button2 : "キャンセル",
      };
    }
    if (parsed.type === "custom_form") {
      return {
        type: "custom_form",
        title: typeof parsed.title === "string" ? parsed.title : "",
        content: Array.isArray(parsed.content) ? (parsed.content as CustomFormElement[]) : [],
      };
    }
    return { type: "unknown", raw };
  } catch {
    return { type: "unknown", raw };
  }
}

export function initialCustomFormValues(elements: CustomFormElement[]): unknown[] {
  return elements.map((el) => {
    switch (el.type) {
      case "label":
        return null;
      case "input":
        return typeof el.default === "string" ? el.default : "";
      case "toggle":
        return Boolean(el.default);
      case "slider": {
        const min = typeof el.min === "number" ? el.min : 0;
        return typeof el.default === "number" ? el.default : min;
      }
      case "step_slider":
      case "dropdown":
        return typeof el.default === "number" ? el.default : 0;
      default:
        return null;
    }
  });
}

export function ModalFormDialog({
  form,
  disabled,
  onSubmit,
  onCancel,
}: {
  form: PendingModalForm | null;
  disabled: boolean;
  onSubmit: (formId: number, responseJson: string) => Promise<boolean>;
  onCancel: (formId: number) => Promise<boolean>;
}) {
  const parsed = useMemo(
    () => (form ? parseModalFormJson(form.form_json) : null),
    [form],
  );
  const [values, setValues] = useState<unknown[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (parsed?.type === "custom_form") {
      setValues(initialCustomFormValues(parsed.content ?? []));
    } else {
      setValues([]);
    }
    setBusy(false);
  }, [form?.form_id, parsed]);

  if (!form || !parsed) return null;

  const title =
    parsed.type !== "unknown" && parsed.title
      ? stripFormatting(parsed.title)
      : "サーバーフォーム";

  const handleSubmit = async (responseJson: string) => {
    if (disabled || busy) return;
    setBusy(true);
    try {
      await onSubmit(form.form_id, responseJson);
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    if (busy) return;
    void onCancel(form.form_id);
  };

  return (
    <OreDialog open={true} title={title} onClose={handleClose}>
      <div className="ore-modal-form">
        {parsed.type === "form" && (
          <>
            {parsed.content && (
              <p className="ore-modal-form-content">{stripFormatting(parsed.content)}</p>
            )}
            <div className="ore-modal-form-buttons">
              {(parsed.buttons ?? []).map((button, index) => (
                <OreButton
                  key={index}
                  disabled={disabled || busy}
                  onClick={() => void handleSubmit(JSON.stringify(index))}
                >
                  <span className="ore-modal-form-btn-inner">
                    {button.image?.data && button.image.type === "url" && (
                      <img
                        className="ore-modal-form-btn-icon"
                        src={button.image.data}
                        alt=""
                        width={24}
                        height={24}
                      />
                    )}
                    <span>{stripFormatting(button.text ?? `選択 ${index + 1}`)}</span>
                  </span>
                </OreButton>
              ))}
            </div>
          </>
        )}

        {parsed.type === "modal" && (
          <>
            {parsed.content && (
              <p className="ore-modal-form-content">{stripFormatting(parsed.content)}</p>
            )}
            <div className="ore-modal-form-actions">
              <OreButton
                variant="primary"
                disabled={disabled || busy}
                onClick={() => void handleSubmit("true")}
              >
                {stripFormatting(parsed.button1 || "OK")}
              </OreButton>
              <OreButton
                disabled={disabled || busy}
                onClick={() => void handleSubmit("false")}
              >
                {stripFormatting(parsed.button2 || "キャンセル")}
              </OreButton>
            </div>
          </>
        )}

        {parsed.type === "custom_form" && (
          <form
            className="ore-modal-form-fields"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmit(JSON.stringify(values));
            }}
          >
            {(parsed.content ?? []).map((el, index) => {
              const setAt = (nextVal: unknown) =>
                setValues((prev) => prev.map((v, i) => (i === index ? nextVal : v)));

              if (el.type === "label") {
                return (
                  <p key={index} className="ore-modal-form-label">
                    {stripFormatting(el.text ?? "")}
                  </p>
                );
              }
              if (el.type === "input") {
                return (
                  <label key={index} className="ore-modal-form-field">
                    <span>{stripFormatting(el.text ?? "")}</span>
                    <input
                      type="text"
                      value={typeof values[index] === "string" ? (values[index] as string) : ""}
                      placeholder={el.placeholder ? stripFormatting(el.placeholder) : ""}
                      disabled={disabled || busy}
                      onChange={(e) => setAt(e.target.value)}
                    />
                  </label>
                );
              }
              if (el.type === "toggle") {
                return (
                  <label key={index} className="ore-modal-form-toggle">
                    <span>{stripFormatting(el.text ?? "")}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(values[index])}
                      disabled={disabled || busy}
                      onChange={(e) => setAt(e.target.checked)}
                    />
                  </label>
                );
              }
              if (el.type === "slider") {
                const min = typeof el.min === "number" ? el.min : 0;
                const max = typeof el.max === "number" ? el.max : 100;
                const step = typeof el.step === "number" && el.step > 0 ? el.step : 1;
                const val = typeof values[index] === "number" ? (values[index] as number) : min;
                return (
                  <label key={index} className="ore-modal-form-field">
                    <span>
                      {stripFormatting(el.text ?? "")}: <strong>{val}</strong>
                    </span>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={val}
                      disabled={disabled || busy}
                      onChange={(e) => setAt(Number(e.target.value))}
                    />
                  </label>
                );
              }
              if (el.type === "step_slider") {
                const steps = el.steps ?? [];
                const idx = typeof values[index] === "number" ? (values[index] as number) : 0;
                const currentLabel = steps[idx] ? stripFormatting(steps[idx]) : String(idx);
                return (
                  <label key={index} className="ore-modal-form-field">
                    <span>
                      {stripFormatting(el.text ?? "")}: <strong>{currentLabel}</strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, steps.length - 1)}
                      step={1}
                      value={idx}
                      disabled={disabled || busy}
                      onChange={(e) => setAt(Number(e.target.value))}
                    />
                  </label>
                );
              }
              if (el.type === "dropdown") {
                const options = el.options ?? [];
                const idx = typeof values[index] === "number" ? (values[index] as number) : 0;
                return (
                  <label key={index} className="ore-modal-form-field">
                    <span>{stripFormatting(el.text ?? "")}</span>
                    <select
                      value={idx}
                      disabled={disabled || busy}
                      onChange={(e) => setAt(Number(e.target.value))}
                    >
                      {options.map((opt, optIdx) => (
                        <option key={optIdx} value={optIdx}>
                          {stripFormatting(opt)}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }
              return null;
            })}
            <div className="ore-modal-form-actions">
              <OreButton type="submit" variant="primary" disabled={disabled || busy}>
                送信
              </OreButton>
              <OreButton type="button" disabled={busy} onClick={handleClose}>
                キャンセル
              </OreButton>
            </div>
          </form>
        )}

        {parsed.type === "unknown" && (
          <div className="ore-modal-form-unknown">
            <pre>{parsed.raw}</pre>
            <OreButton disabled={busy} onClick={handleClose}>
              閉じる
            </OreButton>
          </div>
        )}
      </div>
    </OreDialog>
  );
}
