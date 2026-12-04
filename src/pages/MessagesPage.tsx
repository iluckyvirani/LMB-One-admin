import { useState, useEffect } from "react";
import { Mail, Trash2, Send, RefreshCw } from "lucide-react";
import { useMessagesStore } from "@/store/messages";
import { formatDate } from "@/lib/format";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { api } from "@/lib/api";

type Subscriber = {
  id: number;
  email: string;
  created_at: string;
};

export function MessagesPage() {
  const [activeTab, setActiveTab] = useState<"inquiries" | "subscribers">("inquiries");
  const messages = useMessagesStore((s) => s.messages);
  const removeMessage = useMessagesStore((s) => s.removeMessage);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  useEffect(() => {
    if (activeTab === "subscribers") {
      loadSubscribers();
    }
  }, [activeTab]);

  async function loadSubscribers() {
    setLoadingSubs(true);
    try {
      const data = await api.get<Subscriber[]>("/admin/newsletter");
      setSubscribers(data ?? []);
    } catch {
      // ignore or fallback
    } finally {
      setLoadingSubs(false);
    }
  }

  const messageToDelete = messages.find((m) => m.id === deleteId) ?? null;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Mail className="h-6 w-6 text-gold" />
            <h1 className="font-heading text-2xl text-foreground sm:text-3xl">Communications</h1>
          </div>
          <p className="mt-1 text-sm text-muted">
            Manage storefront contact inquiries and VIP newsletter subscribers
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] p-1">
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
              activeTab === "inquiries"
                ? "bg-gold text-background font-semibold"
                : "text-muted hover:text-white"
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Contact Inquiries ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("subscribers")}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
              activeTab === "subscribers"
                ? "bg-gold text-background font-semibold"
                : "text-muted hover:text-white"
            }`}
          >
            <Send className="h-3.5 w-3.5" />
            Subscribers ({subscribers.length})
          </button>
        </div>
      </div>

      {activeTab === "inquiries" ? (
        messages.length === 0 ? (
          <div className="mt-10 flex flex-col items-center gap-3 py-16 text-center">
            <Mail className="h-8 w-8 text-muted" />
            <p className="text-muted">No messages yet.</p>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {messages.map((m) => (
              <li key={m.id} className="border border-white/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-foreground">
                      {m.name} <span className="text-muted">· {m.email}</span>
                    </p>
                    <p className="mt-1 text-xs text-muted">{formatDate(m.createdAt)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteId(m.id)}
                    className="text-muted hover:text-red-400"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 text-sm text-muted">{m.message}</p>
              </li>
            ))}
          </ul>
        )
      ) : (
        <div className="mt-6">
          <div className="flex items-center justify-between pb-3">
            <p className="text-xs text-muted">
              Subscribers who opted in for drops, private vault access, and collections
            </p>
            <button
              type="button"
              onClick={loadSubscribers}
              disabled={loadingSubs}
              className="flex items-center gap-1.5 text-xs text-gold hover:underline"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingSubs ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {subscribers.length === 0 ? (
            <div className="flex flex-col items-center gap-3 border border-white/10 bg-white/[0.02] py-16 text-center">
              <Send className="h-8 w-8 text-muted" />
              <p className="text-muted">No newsletter subscribers yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-white/10">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.02] text-xs text-muted">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Subscribed Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {subscribers.map((sub, idx) => (
                    <tr key={sub.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-xs text-muted">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-foreground">{sub.email}</td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {new Date(sub.created_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!messageToDelete}
        title="Delete message"
        description={`Delete the message from "${messageToDelete?.name}"? This can't be undone.`}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) removeMessage(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
}
