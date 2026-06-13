"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { ROUTES } from "@/common/constants/routes";

const DIETARY_OPTIONS = [
  "vegan", "vegetarian", "gluten-free", "dairy-free",
  "spicy", "nuts", "halal", "popular",
];

interface ParsedItem {
  name: string;
  description: string;
  price: number;
  dietaryTags: string[];
  include: boolean;
}

interface ParsedCategory {
  name: string;
  items: ParsedItem[];
}

type Step = "upload" | "parsing" | "review" | "saving" | "done";
type InputTab = "file" | "text";

export default function MenuImportPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("upload");
  const [inputTab, setInputTab] = useState<InputTab>("file");
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<ParsedCategory[]>([]);
  const [saveResult, setSaveResult] = useState<{ totalCategories: number; totalItems: number } | null>(null);

  const totalIncluded = categories.reduce(
    (s, c) => s + c.items.filter((i) => i.include).length,
    0
  );

  // ── Parse helpers ──────────────────────────────────────────────────────
  function applyParsed(data: { categories: { name: string; items: Omit<ParsedItem, "include">[] }[] }) {
    setCategories(
      data.categories.map((cat) => ({
        name: cat.name,
        items: cat.items.map((item) => ({ ...item, include: true })),
      }))
    );
    setStep("review");
  }

  async function parseFile(file: File) {
    setFileName(file.name);
    setError("");
    setStep("parsing");

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/menu/ai-import", { method: "POST", body: form });
      const data = await res.json();

      if (!res.ok) {
        // Image not supported — switch to text tab with helpful message
        if (data.error === "IMAGE_NOT_SUPPORTED") {
          setError(data.message);
          setInputTab("text");
          setStep("upload");
          return;
        }
        setError(data.error || "AI parsing failed");
        setStep("upload");
        return;
      }

      applyParsed(data);
    } catch {
      setError("Network error — please try again");
      setStep("upload");
    }
  }

  async function parseText() {
    if (!pasteText.trim()) return;
    setFileName("pasted text");
    setError("");
    setStep("parsing");

    try {
      const res = await fetch("/api/menu/ai-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pasteText }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "AI parsing failed");
        setStep("upload");
        return;
      }

      applyParsed(data);
    } catch {
      setError("Network error — please try again");
      setStep("upload");
    }
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) parseFile(file);
    e.target.value = "";
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) parseFile(file);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Review helpers ─────────────────────────────────────────────────────
  function toggleItem(catIdx: number, itemIdx: number) {
    setCategories((prev) =>
      prev.map((c, ci) =>
        ci !== catIdx ? c : {
          ...c,
          items: c.items.map((item, ii) =>
            ii !== itemIdx ? item : { ...item, include: !item.include }
          ),
        }
      )
    );
  }

  function toggleCategory(catIdx: number, value: boolean) {
    setCategories((prev) =>
      prev.map((c, ci) =>
        ci !== catIdx ? c : { ...c, items: c.items.map((item) => ({ ...item, include: value })) }
      )
    );
  }

  function updateItem(catIdx: number, itemIdx: number, patch: Partial<ParsedItem>) {
    setCategories((prev) =>
      prev.map((c, ci) =>
        ci !== catIdx ? c : {
          ...c,
          items: c.items.map((item, ii) => (ii !== itemIdx ? item : { ...item, ...patch })),
        }
      )
    );
  }

  function updateCatName(catIdx: number, name: string) {
    setCategories((prev) =>
      prev.map((c, ci) => (ci !== catIdx ? c : { ...c, name }))
    );
  }

  // ── Save ───────────────────────────────────────────────────────────────
  async function handleImport() {
    setStep("saving");
    setError("");
    try {
      const res = await fetch("/api/menu/ai-import", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Save failed");
        setStep("review");
        return;
      }
      setSaveResult(data);
      qc.invalidateQueries({ queryKey: QUERY_KEYS.MENU.CATEGORIES });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.MENU.ITEMS });
      setStep("done");
    } catch {
      setError("Network error during save");
      setStep("review");
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
      {/* Topbar */}
      <div
        className="page-topbar"
        style={{
          padding: "16px 28px",
          borderBottom: "1px solid var(--hairline)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => router.push(ROUTES.ADMIN.MENU)}
          style={{ background: "transparent", border: "none", cursor: "pointer", padding: 6, color: "var(--fg-3)" }}
        >
          <Icon name="arrow-left" size={18} />
        </button>
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 26, margin: 0, lineHeight: 1 }}>
            AI menu import
          </h1>
          <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 3, fontFamily: "var(--font-mono)" }}>
            UPLOAD OR PASTE · AI PARSES · REVIEW · IMPORT
          </div>
        </div>

        {/* Step indicator */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          {(["Upload", "Review", "Done"] as const).map((label, i) => {
            const stepIdx = step === "parsing" ? 1 : step === "saving" ? 2 : step === "done" ? 2 : ["upload", "review", "done"].indexOf(step);
            const done = i < stepIdx;
            const active = i === stepIdx;
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {i > 0 && <div style={{ width: 24, height: 1, background: "var(--hairline-2)" }} />}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: 999,
                    background: done ? "var(--fg)" : active ? "var(--accent)" : "var(--bg-3)",
                    color: done || active ? "var(--bg)" : "var(--fg-4)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 600,
                  }}>
                    {done ? <Icon name="check" size={11} stroke={3} /> : i + 1}
                  </div>
                  <span style={{ fontSize: 12, color: active ? "var(--fg)" : "var(--fg-3)", fontWeight: active ? 500 : 400 }} className="hide-mobile">
                    {label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="scroll" style={{ flex: 1, padding: "32px 28px" }}>

        {/* ── Upload / Parsing step ── */}
        {(step === "upload" || step === "parsing") && (
          <div style={{ maxWidth: 580, margin: "0 auto" }}>

            {/* Tab switcher */}
            {step === "upload" && (
              <div style={{
                display: "flex", gap: 2, marginBottom: 20, padding: 4,
                background: "var(--bg-2)", borderRadius: "var(--r-md)",
                border: "1px solid var(--hairline)", width: "fit-content",
              }}>
                {([
                  { key: "file" as const, label: "📎 Upload file" },
                  { key: "text" as const, label: "📋 Paste text" },
                ]).map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => { setInputTab(tab.key); setError(""); }}
                    style={{
                      padding: "7px 16px", borderRadius: "var(--r-sm)", fontSize: 13,
                      border: "none", cursor: "pointer",
                      background: inputTab === tab.key ? "var(--surface)" : "transparent",
                      color: inputTab === tab.key ? "var(--fg)" : "var(--fg-3)",
                      fontWeight: inputTab === tab.key ? 500 : 400,
                      boxShadow: inputTab === tab.key ? "var(--shadow-sm)" : "none",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* ── File upload tab ── */}
            {(inputTab === "file" || step === "parsing") && (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => step === "upload" && inputTab === "file" && fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${dragOver ? "var(--accent)" : "var(--hairline-2)"}`,
                  borderRadius: "var(--r-xl)",
                  padding: "56px 40px",
                  textAlign: "center",
                  cursor: step === "parsing" ? "default" : "pointer",
                  background: dragOver ? "var(--accent-soft)" : "var(--bg-2)",
                  transition: "all 0.15s",
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  style={{ display: "none" }}
                  onChange={handleFileInput}
                  disabled={step === "parsing"}
                />

                {step === "parsing" ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                    <div style={{ position: "relative", width: 56, height: 56 }}>
                      <div style={{
                        position: "absolute", inset: 0, borderRadius: 999,
                        background: "var(--accent-soft)",
                      }} />
                      <div style={{ position: "absolute", inset: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Spinner />
                      </div>
                    </div>
                    <div>
                      <div style={{ fontFamily: "var(--font-serif)", fontSize: 20, marginBottom: 6 }}>
                        AI is reading your menu…
                      </div>
                      <div style={{ fontSize: 13, color: "var(--fg-3)" }}>
                        Parsing <strong>{fileName}</strong>
                      </div>
                      <div style={{ fontSize: 12, color: "var(--fg-4)", marginTop: 4, fontFamily: "var(--font-mono)" }}>
                        This may take 10–30 seconds
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: 40, marginBottom: 14 }}>🤖</div>
                    <div style={{ fontFamily: "var(--font-serif)", fontSize: 20, marginBottom: 8 }}>
                      Drop your menu here
                    </div>
                    <div style={{ fontSize: 13, color: "var(--fg-3)", marginBottom: 18, lineHeight: 1.5 }}>
                      Upload a PDF of your menu for best results.<br />
                      <span style={{ color: "var(--fg-4)", fontSize: 12 }}>Image support depends on your AI model.</span>
                    </div>
                    <div style={{
                      display: "inline-flex", alignItems: "center", gap: 8,
                      padding: "10px 20px", background: "var(--fg)", color: "var(--bg)",
                      borderRadius: "var(--r-md)", fontSize: 14, fontWeight: 500,
                    }}>
                      <Icon name="upload" size={15} /> Choose file
                    </div>
                    <div style={{ marginTop: 12, fontSize: 12, color: "var(--fg-4)", fontFamily: "var(--font-mono)" }}>
                      PDF (recommended) · JPG · PNG · WEBP
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ── Paste text tab ── */}
            {inputTab === "text" && step === "upload" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <textarea
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={`Paste your menu text here…\n\nExample:\nStarters\nBruschetta - $8.50\nTomato and basil on toasted bread\n\nMains\nGrilled Salmon - $24\nWith seasonal vegetables`}
                  rows={14}
                  style={{
                    width: "100%",
                    padding: "16px",
                    fontSize: 13,
                    lineHeight: 1.6,
                    border: "1px solid var(--hairline-2)",
                    borderRadius: "var(--r-lg)",
                    background: "var(--surface)",
                    color: "var(--fg)",
                    resize: "vertical",
                    outline: "none",
                    fontFamily: "var(--font-mono)",
                    boxSizing: "border-box",
                  }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <div style={{ fontSize: 12, color: "var(--fg-4)" }}>
                    Copy text from a website, Google Docs, or type it manually.
                  </div>
                  <button
                    onClick={parseText}
                    disabled={!pasteText.trim()}
                    style={{
                      padding: "10px 22px", flexShrink: 0,
                      background: pasteText.trim() ? "var(--accent)" : "var(--fg-3)",
                      color: "#fff", border: "none",
                      borderRadius: "var(--r-md)", fontSize: 14, fontWeight: 500,
                      cursor: pasteText.trim() ? "pointer" : "not-allowed",
                      display: "flex", alignItems: "center", gap: 8,
                    }}
                  >
                    🤖 Parse with AI
                  </button>
                </div>
              </div>
            )}

            {/* Error banner */}
            {error && (
              <div style={{
                marginTop: 16, padding: "12px 16px",
                background: "oklch(0.55 0.18 25 / 0.08)",
                border: "1px solid oklch(0.55 0.18 25 / 0.2)",
                borderRadius: "var(--r-md)", fontSize: 13, color: "var(--danger)",
                display: "flex", alignItems: "flex-start", gap: 8,
              }}>
                <Icon name="x" size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Tips — only in file tab */}
            {inputTab === "file" && step === "upload" && (
              <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { icon: "📄", title: "PDF menu", desc: "Export from Word, Google Docs or your POS — works best" },
                  { icon: "📋", title: "Paste text", desc: "Copy from your website or type it in the Paste text tab" },
                  { icon: "🌐", title: "From your website", desc: "Select all text on your menu page, copy and paste it" },
                  { icon: "✏️", title: "Review before saving", desc: "Edit every item's name, price and tags before importing" },
                ].map((tip) => (
                  <div key={tip.title} style={{
                    padding: "14px 16px", background: "var(--bg-2)",
                    borderRadius: "var(--r-md)", border: "1px solid var(--hairline)",
                  }}>
                    <div style={{ fontSize: 20, marginBottom: 6 }}>{tip.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 3 }}>{tip.title}</div>
                    <div style={{ fontSize: 12, color: "var(--fg-3)", lineHeight: 1.4 }}>{tip.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Review step ── */}
        {(step === "review" || step === "saving") && (
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginBottom: 20, flexWrap: "wrap", gap: 12,
            }}>
              <div>
                <div style={{ fontFamily: "var(--font-serif)", fontSize: 22 }}>
                  Review parsed items
                </div>
                <div style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 3 }}>
                  from <span style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{fileName}</span>
                  {" · "}
                  <strong>{totalIncluded}</strong> item{totalIncluded !== 1 ? "s" : ""} selected
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => { setStep("upload"); setCategories([]); }}
                  style={{
                    padding: "8px 14px", border: "1px solid var(--hairline)",
                    borderRadius: "var(--r-md)", background: "transparent",
                    fontSize: 13, cursor: "pointer", color: "var(--fg-2)",
                    display: "flex", alignItems: "center", gap: 6,
                  }}
                >
                  <Icon name="refresh" size={14} /> Re-upload
                </button>
                <button
                  onClick={handleImport}
                  disabled={step === "saving" || totalIncluded === 0}
                  style={{
                    padding: "8px 18px",
                    background: totalIncluded === 0 ? "var(--fg-3)" : "var(--accent)",
                    color: "#fff", border: "none",
                    borderRadius: "var(--r-md)", fontSize: 13, fontWeight: 500,
                    cursor: totalIncluded === 0 || step === "saving" ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", gap: 8,
                  }}
                >
                  {step === "saving"
                    ? <><Spinner /> Importing…</>
                    : <><Icon name="download" size={14} /> Import {totalIncluded} item{totalIncluded !== 1 ? "s" : ""}</>}
                </button>
              </div>
            </div>

            {error && (
              <div style={{
                marginBottom: 16, padding: "12px 16px",
                background: "oklch(0.55 0.18 25 / 0.08)",
                border: "1px solid oklch(0.55 0.18 25 / 0.2)",
                borderRadius: "var(--r-md)", fontSize: 13, color: "var(--danger)",
              }}>
                {error}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {categories.map((cat, catIdx) => {
                const allSelected = cat.items.every((i) => i.include);
                const noneSelected = cat.items.every((i) => !i.include);

                return (
                  <div key={catIdx} style={{
                    border: "1px solid var(--hairline)", borderRadius: "var(--r-lg)", overflow: "hidden",
                  }}>
                    {/* Category header */}
                    <div style={{
                      padding: "12px 16px", background: "var(--bg-2)",
                      borderBottom: "1px solid var(--hairline)",
                      display: "flex", alignItems: "center", gap: 10,
                    }}>
                      <button
                        onClick={() => toggleCategory(catIdx, noneSelected ? true : !allSelected)}
                        style={{
                          width: 18, height: 18, borderRadius: 4,
                          border: `1.5px solid ${allSelected ? "var(--fg)" : "var(--hairline-2)"}`,
                          background: allSelected ? "var(--fg)" : noneSelected ? "transparent" : "var(--fg-4)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "var(--bg)", flexShrink: 0, cursor: "pointer",
                        }}
                      >
                        {allSelected && <Icon name="check" size={11} stroke={3} />}
                      </button>
                      <input
                        value={cat.name}
                        onChange={(e) => updateCatName(catIdx, e.target.value)}
                        style={{
                          flex: 1, background: "transparent", border: "none", outline: "none",
                          fontFamily: "var(--font-serif)", fontSize: 18, color: "var(--fg)",
                        }}
                      />
                      <span style={{ fontSize: 11, color: "var(--fg-4)", fontFamily: "var(--font-mono)" }}>
                        {cat.items.filter((i) => i.include).length}/{cat.items.length}
                      </span>
                    </div>

                    {/* Items */}
                    {cat.items.map((item, itemIdx) => (
                      <div key={itemIdx} style={{
                        padding: "14px 16px",
                        borderBottom: itemIdx < cat.items.length - 1 ? "1px solid var(--hairline)" : "none",
                        opacity: item.include ? 1 : 0.45,
                        background: item.include ? "var(--surface)" : "var(--bg-2)",
                        transition: "all 0.1s",
                      }}>
                        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                          <button
                            onClick={() => toggleItem(catIdx, itemIdx)}
                            style={{
                              marginTop: 2, width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                              border: `1.5px solid ${item.include ? "var(--fg)" : "var(--hairline-2)"}`,
                              background: item.include ? "var(--fg)" : "transparent",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              color: "var(--bg)", cursor: "pointer",
                            }}
                          >
                            {item.include && <Icon name="check" size={11} stroke={3} />}
                          </button>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                              <input
                                value={item.name}
                                onChange={(e) => updateItem(catIdx, itemIdx, { name: e.target.value })}
                                disabled={!item.include}
                                style={{
                                  flex: 1, minWidth: 120, background: "transparent", border: "none",
                                  borderBottom: "1px dashed var(--hairline-2)", outline: "none",
                                  fontSize: 15, fontWeight: 500, color: "var(--fg)", padding: "2px 0",
                                }}
                              />
                              <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-3)" }}>$</span>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.price}
                                  onChange={(e) => updateItem(catIdx, itemIdx, { price: parseFloat(e.target.value) || 0 })}
                                  disabled={!item.include}
                                  style={{
                                    width: 70, background: "transparent",
                                    border: "none", borderBottom: "1px dashed var(--hairline-2)",
                                    outline: "none", fontFamily: "var(--font-mono)", fontSize: 13,
                                    color: "var(--fg)", padding: "2px 0",
                                  }}
                                />
                              </div>
                            </div>

                            <input
                              value={item.description}
                              onChange={(e) => updateItem(catIdx, itemIdx, { description: e.target.value })}
                              disabled={!item.include}
                              placeholder="Add description…"
                              style={{
                                width: "100%", marginTop: 6, background: "transparent",
                                border: "none", borderBottom: item.description ? "1px dashed var(--hairline-2)" : "none",
                                outline: "none", fontSize: 13, color: "var(--fg-2)", padding: "2px 0",
                              }}
                            />

                            {item.dietaryTags.length > 0 && (
                              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                                {DIETARY_OPTIONS.map((tag) => {
                                  const active = item.dietaryTags.includes(tag);
                                  if (!active && !item.include) return null;
                                  return (
                                    <button
                                      key={tag}
                                      onClick={() => {
                                        const tags = active
                                          ? item.dietaryTags.filter((t) => t !== tag)
                                          : [...item.dietaryTags, tag];
                                        updateItem(catIdx, itemIdx, { dietaryTags: tags });
                                      }}
                                      disabled={!item.include}
                                      style={{
                                        padding: "2px 8px", borderRadius: 999, fontSize: 11, cursor: "pointer",
                                        border: `1px solid ${active ? "var(--fg)" : "var(--hairline)"}`,
                                        background: active ? "var(--fg)" : "transparent",
                                        color: active ? "var(--bg)" : "var(--fg-3)",
                                      }}
                                    >
                                      {tag}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Sticky import bar */}
            <div style={{
              position: "sticky", bottom: 0, marginTop: 24,
              padding: "14px 0",
              background: "linear-gradient(transparent, var(--bg) 30%)",
            }}>
              <button
                onClick={handleImport}
                disabled={step === "saving" || totalIncluded === 0}
                style={{
                  width: "100%", padding: "14px 20px",
                  background: totalIncluded === 0 ? "var(--fg-3)" : "var(--accent)",
                  color: "#fff", border: "none", borderRadius: "var(--r-lg)",
                  fontSize: 15, fontWeight: 500,
                  cursor: totalIncluded === 0 || step === "saving" ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                }}
              >
                {step === "saving"
                  ? <><Spinner /> Importing…</>
                  : <><Icon name="download" size={16} /> Import {totalIncluded} item{totalIncluded !== 1 ? "s" : ""} as draft</>}
              </button>
            </div>
          </div>
        )}

        {/* ── Done step ── */}
        {step === "done" && saveResult && (
          <div style={{ maxWidth: 480, margin: "60px auto 0", textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>🎉</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 32, margin: "0 0 12px" }}>
              Menu imported!
            </h2>
            <p style={{ color: "var(--fg-2)", fontSize: 15, lineHeight: 1.6, marginBottom: 32 }}>
              Added <strong>{saveResult.totalCategories}</strong> categor{saveResult.totalCategories !== 1 ? "ies" : "y"} and{" "}
              <strong>{saveResult.totalItems}</strong> item{saveResult.totalItems !== 1 ? "s" : ""} as drafts.
              Set them to <em>live</em> in the menu editor when ready.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => router.push(ROUTES.ADMIN.MENU)}
                style={{
                  padding: "12px 24px", background: "var(--accent)", color: "#fff",
                  border: "none", borderRadius: "var(--r-lg)", fontSize: 15, fontWeight: 500,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
                }}
              >
                <Icon name="utensils" size={16} /> Go to menu editor
              </button>
              <button
                onClick={() => { setStep("upload"); setCategories([]); setFileName(""); setSaveResult(null); setPasteText(""); }}
                style={{
                  padding: "12px 20px", background: "transparent",
                  border: "1px solid var(--hairline)", borderRadius: "var(--r-lg)",
                  fontSize: 15, cursor: "pointer", color: "var(--fg-2)",
                }}
              >
                Import another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
