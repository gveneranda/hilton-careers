"use client";

import { MouseEvent, useState } from "react";
import { Check, Link as LinkIcon, MessageCircle } from "lucide-react";

type Props = {
  title: string;
  fallbackUrl: string;
};

export function NewsShareActions({ title, fallbackUrl }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function shareOnWhatsApp(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${window.location.href}`)}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  }

  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${fallbackUrl}`)}`;
  const buttonClass = "focus-ring inline-flex size-12 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-[var(--shadow-button)] transition-transform hover:scale-[1.03]";

  return (
    <div className="flex items-center gap-3">
      <a
        href={shareUrl}
        className={buttonClass}
        target="_blank"
        rel="noreferrer"
        onClick={shareOnWhatsApp}
        aria-label="Compartir por WhatsApp"
        title="Compartir por WhatsApp"
      >
        <MessageCircle size={20} />
      </a>
      <button
        type="button"
        className={buttonClass}
        onClick={copyLink}
        aria-label={copied ? "Link copiado" : "Copiar link"}
        title={copied ? "Link copiado" : "Copiar link"}
      >
        {copied ? <Check size={20} /> : <LinkIcon size={20} />}
      </button>
    </div>
  );
}
