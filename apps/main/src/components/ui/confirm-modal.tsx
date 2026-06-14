"use client";

import { useEffect } from "react";
import { Button } from "./button";
import { Spinner } from "./spinner";
import { Icon } from "./icon";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = true,
  isLoading = false,
}: ConfirmModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="panel-backdrop open"
        onClick={!isLoading ? onClose : undefined}
        style={{ zIndex: 100 }}
      />
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "min(400px, calc(100vw - 32px))",
          background: "var(--surface)",
          border: "1px solid var(--hairline-2)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
          borderRadius: "var(--r-xl)",
          padding: 24,
          zIndex: 101,
          animation: "modalFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <style>{`
          @keyframes modalFadeIn {
            from { opacity: 0; transform: translate(-50%, -45%) scale(0.96); }
            to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          }
        `}</style>
        
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: isDestructive ? "oklch(0.55 0.18 25 / 0.1)" : "var(--bg-2)",
              color: isDestructive ? "var(--danger)" : "var(--fg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Icon name={isDestructive ? "alert-triangle" : "info"} size={20} />
          </div>
          
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, color: "var(--fg)", margin: "0 0 6px" }}>
              {title}
            </h2>
            <p style={{ fontSize: 13, color: "var(--fg-3)", margin: 0, lineHeight: 1.5 }}>
              {description}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "flex-end" }}>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelText}
          </Button>
          <Button
            variant={isDestructive ? "danger" : "primary"}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading && <Spinner size={14} />}
            {confirmText}
          </Button>
        </div>
      </div>
    </>
  );
}
