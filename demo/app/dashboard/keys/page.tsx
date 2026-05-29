"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { Dialog, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { useLocale } from "@/components/locale-provider";
import { Plus, Copy, Check, Trash2, KeyRound } from "lucide-react";

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  fullKey?: string;
  createdAt: string;
  lastUsedAt: string | null;
  status: "active" | "revoked";
}

export default function KeysPage() {
  const { dict, locale } = useLocale();
  const d = dict.keys;
  const router = useRouter();

  const [keys, setKeys] = React.useState<ApiKey[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openReveal, setOpenReveal] = React.useState(false);
  const [created, setCreated] = React.useState<ApiKey | null>(null);
  const [revokeId, setRevokeId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [limitWarn, setLimitWarn] = React.useState<{ max: number } | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    const me = await fetch("/api/me").then((r) => r.json());
    const planMax = me.plan?.maxKeys ?? 3;
    const res = await fetch("/api/keys").then((r) => r.json());
    setKeys(res.keys as ApiKey[]);
    const active = (res.keys as ApiKey[]).filter((k) => k.status === "active").length;
    setLimitWarn(planMax !== -1 && active >= planMax ? { max: planMax } : null);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  async function onCreate() {
    setPending(true);
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setPending(false);
    if (res.status === 402) {
      const j = await res.json();
      setLimitWarn({ max: j.max });
      setOpenCreate(false);
      return;
    }
    const j = await res.json();
    setCreated(j.key as ApiKey);
    setOpenCreate(false);
    setOpenReveal(true);
    setName("");
    refresh();
  }

  async function copyText(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setToast(dict.keys.copied);
      setTimeout(() => setToast(null), 1500);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  }

  async function doRevoke() {
    if (!revokeId) return;
    setPending(true);
    await fetch(`/api/keys/${revokeId}`, { method: "DELETE" });
    setPending(false);
    setRevokeId(null);
    refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{d.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{d.sub}</p>
        </div>
        <Button onClick={() => setOpenCreate(true)}>
          <Plus className="h-4 w-4" />
          {d.create}
        </Button>
      </div>

      {limitWarn && (
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
          {d.limitWarn.replace("{max}", String(limitWarn.max))}{" "}
          <a className="font-semibold underline" href="/pricing">
            {dict.dashboard.links.upgrade} →
          </a>
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading…</div>
        ) : keys.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <KeyRound className="h-6 w-6" />
            </div>
            <p className="text-sm text-slate-600">{d.empty}</p>
            <Button onClick={() => setOpenCreate(true)}>
              <Plus className="h-4 w-4" />
              {d.create}
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">{d.name}</th>
                  <th className="px-4 py-3">Key</th>
                  <th className="px-4 py-3">{d.created}</th>
                  <th className="px-4 py-3">{d.lastUsed}</th>
                  <th className="px-4 py-3">{d.status}</th>
                  <th className="px-4 py-3 text-right">{d.actions}</th>
                </tr>
              </thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.id} className="border-b border-slate-50 text-slate-700">
                    <td className="px-4 py-3 font-medium text-slate-900">{k.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{k.prefix}…</td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(k.createdAt).toLocaleString(locale === "zh" ? "zh-CN" : "en-GB")}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {k.lastUsedAt
                        ? new Date(k.lastUsedAt).toLocaleString(locale === "zh" ? "zh-CN" : "en-GB")
                        : <span className="text-slate-400">{d.never}</span>}
                    </td>
                    <td className="px-4 py-3">
                      {k.status === "active" ? (
                        <Badge tone="success">{d.active}</Badge>
                      ) : (
                        <Badge tone="default">{d.revoked}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {k.status === "active" && (
                        <button
                          onClick={() => setRevokeId(k.id)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {d.revoke}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* 创建对话 */}
      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogTitle>{d.createDialog.title}</DialogTitle>
        <DialogBody>
          <div className="mt-2 grid gap-1.5">
            <Label htmlFor="key-name">{d.createDialog.nameLabel}</Label>
            <Input
              id="key-name"
              autoFocus
              placeholder={d.createDialog.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpenCreate(false)} disabled={pending}>
            {d.createDialog.cancel}
          </Button>
          <Button onClick={onCreate} disabled={pending}>
            {d.createDialog.submit}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* 显示 Key（仅一次）*/}
      <Dialog open={openReveal} onOpenChange={() => { /* 强制点 acknowledge */ }}>
        <DialogTitle>🔑 {d.revealDialog.title}</DialogTitle>
        <DialogBody>
          <p>{d.revealDialog.body}</p>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-950 px-3 py-3 font-mono text-xs text-emerald-200">
            <code className="flex-1 break-all">{created?.fullKey ?? ""}</code>
            <button
              type="button"
              onClick={() => created?.fullKey && copyText(created.fullKey, "reveal")}
              className="rounded-md bg-slate-800 px-2 py-1 text-emerald-200 hover:bg-slate-700"
            >
              {copiedId === "reveal" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
          <p className="mt-3 text-xs text-amber-700">
            ⚠️ {locale === "zh"
              ? "关闭后该 Key 将无法再次查看。"
              : "After closing, the full key cannot be viewed again."}
          </p>
        </DialogBody>
        <DialogFooter>
          <Button
            onClick={() => {
              setOpenReveal(false);
              setCreated(null);
            }}
          >
            {d.revealDialog.acknowledge}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* 撤销确认 */}
      <Dialog open={Boolean(revokeId)} onOpenChange={(v) => !v && setRevokeId(null)}>
        <DialogTitle>{d.revokeDialog.title}</DialogTitle>
        <DialogBody>{d.revokeDialog.body}</DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setRevokeId(null)} disabled={pending}>
            {d.revokeDialog.cancel}
          </Button>
          <Button variant="danger" onClick={doRevoke} disabled={pending}>
            {d.revokeDialog.confirm}
          </Button>
        </DialogFooter>
      </Dialog>

      {toast && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
