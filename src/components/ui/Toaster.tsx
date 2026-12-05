"use client";

import Link from "next/link";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useToasts } from "@/features/toast/store";
import styles from "./Toaster.module.css";

const ICONS = { success: CheckCircle2, error: XCircle, info: Info };

export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div className={styles.region} role="region" aria-live="polite" aria-label="Notifications">
      {toasts.map((t) => {
        const Icon = ICONS[t.tone ?? "success"];
        return (
          <div key={t.id} className={`${styles.toast} ${styles[t.tone ?? "success"]}`}>
            <Icon size={20} aria-hidden />
            <div className={styles.body}>
              <strong>{t.title}</strong>
              {t.description && <span>{t.description}</span>}
            </div>
            {t.action && (
              <Link href={t.action.href} className={styles.action} onClick={() => dismiss(t.id)}>
                {t.action.label}
              </Link>
            )}
            <button type="button" className={styles.close} aria-label="Dismiss" onClick={() => dismiss(t.id)}>
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
