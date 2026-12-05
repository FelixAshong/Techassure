"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createUser, setUserAccess } from "@/app/admin/actions";
import type { Role } from "@/lib/types";
import s from "./admin.module.css";

export function RoleSelect({ userId, role, disabled }: { userId: string; role: Role; disabled?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <span style={{ display: "inline-grid", gap: 4 }}>
      <select
        className={s.select}
        defaultValue={role}
        disabled={pending || disabled}
        aria-label="Role"
        onChange={(e) =>
          start(async () => {
            const r = await setUserAccess(userId, { role: e.target.value as Role });
            setError(r.ok ? "" : (r.message ?? "Failed"));
            router.refresh();
          })
        }
        style={{ width: 130 }}
      >
        <option value="customer">Customer</option>
        <option value="staff">Staff</option>
        <option value="admin">Admin</option>
      </select>
      {error && <span className={s.error}>{error}</span>}
    </span>
  );
}

export function NewUserForm() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  return (
    <form method="post"
      className={s.grid}
      onSubmit={(e) => {
        e.preventDefault();
        const el = e.currentTarget;
        const fd = new FormData(el);
        start(async () => {
          const r = await createUser({ name: fd.get("name"), email: fd.get("email"), role: fd.get("role"), password: fd.get("password") });
          setErrors(r.errors ?? {});
          setMsg(r.message ?? "");
          if (r.ok) {
            el.reset();
            router.refresh();
          }
        });
      }}
    >
      <div className={s.formGrid}>
        <label className={s.field}>
          <span className={s.label}>Name</span>
          <input className={s.input} name="name" required />
          {errors.name && <span className={s.error}>{errors.name}</span>}
        </label>
        <label className={s.field}>
          <span className={s.label}>Email</span>
          <input className={s.input} name="email" type="email" required />
          {errors.email && <span className={s.error}>{errors.email}</span>}
        </label>
        <label className={s.field}>
          <span className={s.label}>Role</span>
          <select className={s.select} name="role" defaultValue="staff">
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label className={s.field}>
          <span className={s.label}>Temporary password</span>
          <input className={s.input} name="password" type="password" required minLength={8} autoComplete="new-password" />
          {errors.password && <span className={s.error}>{errors.password}</span>}
        </label>
      </div>
      <div className={s.actions}>
        <button className={`${s.btn} ${s.btnPrimary}`} disabled={pending}>Add team member</button>
        <span className={s.small}>{msg}</span>
      </div>
    </form>
  );
}
