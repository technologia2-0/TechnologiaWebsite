"use client";

import * as React from "react";
import QRCode from "qrcode";

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
}

export function QrCodeDisplay({ value, size = 180, label, className }: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = React.useState<string>("");

  React.useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: {
        dark: "#050806",
        light: "#F5F7F5",
      },
    })
      .then((url) => {
        if (mounted) setDataUrl(url);
      })
      .catch((err) => console.error("QR generation error:", err));

    return () => {
      mounted = false;
    };
  }, [value, size]);

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className ?? ""}`}>
      <div className="rounded-xl border border-[#00C853]/50 bg-[#F5F7F5] p-2.5 shadow-[0_0_24px_rgba(0,200,83,0.2)]">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt={label ?? "Registration QR Code"}
            width={size}
            height={size}
            className="rounded-md"
          />
        ) : (
          <div
            style={{ width: size, height: size }}
            className="animate-pulse rounded-md bg-zinc-200"
          />
        )}
      </div>
      {label && (
        <span className="font-mono text-xs tracking-wider text-[#A3ADA5]">{label}</span>
      )}
    </div>
  );
}
