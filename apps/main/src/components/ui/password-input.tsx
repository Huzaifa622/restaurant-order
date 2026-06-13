"use client";

import { useState, useCallback } from "react";
import { Input, type InputProps } from "./input";
import { Icon } from "./icon";

const EMOJI_RE = /\p{Extended_Pictographic}/gu;

function stripEmoji(v: string) {
  return v.replace(EMOJI_RE, "");
}

export function PasswordInput({ onChange, ...props }: Omit<InputProps, "type">) {
  const [show, setShow] = useState(false);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const cleaned = stripEmoji(e.target.value);
      if (cleaned !== e.target.value) {
        e.target.value = cleaned;
      }
      onChange?.(e);
    },
    [onChange],
  );

  return (
    <div style={{ position: "relative" }}>
      <Input
        {...props}
        type={show ? "text" : "password"}
        onChange={handleChange}
        style={{ paddingRight: 40, ...props.style }}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute",
          right: 10,
          top: "50%",
          transform: "translateY(-50%)",
          background: "none",
          border: "none",
          padding: 4,
          cursor: "pointer",
          color: "var(--fg-4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={show ? "eye-off" : "eye"} size={15} />
      </button>
    </div>
  );
}
