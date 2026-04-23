import { useState, useEffect, useRef } from "react";
import { Bell, X, CheckCheck, Trash2, DollarSign, UserPlus, TrendingUp, AlertTriangle, MessageCircle, RefreshCw } from "lucide-react";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  saveNotifications,
  getUnreadNotificationCount,
  getUnreadBadgeLabel,
  formatNotificationTime,
  type AppNotification,
} from "../../utils/notifications";
import { useNavigate } from "react-router-dom";

const TYPE_META: Record<
  string,
  { icon: React.ReactNode; color: string; bg: string }
> = {
  expense_added:       { icon: <DollarSign size={14} />,   color: "text-indigo-600",  bg: "bg-indigo-50" },
  expense_updated:     { icon: <RefreshCw size={14} />,    color: "text-blue-600",    bg: "bg-blue-50" },
  expense_deleted:     { icon: <Trash2 size={14} />,       color: "text-rose-600",    bg: "bg-rose-50" },
  balance_changed:     { icon: <TrendingUp size={14} />,   color: "text-green-600",   bg: "bg-green-50" },
  settlement_suggested:{ icon: <CheckCheck size={14} />,   color: "text-teal-600",    bg: "bg-teal-50" },
  budget_warning:      { icon: <AlertTriangle size={14} />,color: "text-amber-600",   bg: "bg-amber-50" },
  budget_exceeded:     { icon: <AlertTriangle size={14} />,color: "text-red-600",     bg: "bg-red-50" },
  member_joined:       { icon: <UserPlus size={14} />,     color: "text-violet-600",  bg: "bg-violet-50" },
  group_invite:        { icon: <UserPlus size={14} />,     color: "text-purple-600",  bg: "bg-purple-50" },
  chat_message:        { icon: <MessageCircle size={14} />,color: "text-sky-600",     bg: "bg-sky-50" },
};

const PRIORITY_DOT: Record<string, string> = {
  high:   "bg-red-500",
  medium: "bg-amber-400",
  low:    "bg-gray-300",
};

interface Props {
  currentUser: string;
}

export default function NotificationBell({ currentUser }: Props) {
  const [open, setOpen]           = useState(false);
  const [notifs, setNotifs]       = useState<AppNotification[]>([]);
  const [filter, setFilter]       = useState<"all" | "unread">("all");
  const panelRef                  = useRef<HTMLDivElement>(null);
  const navigate                  = useNavigate();

  const reload = () => setNotifs(getNotifications(currentUser));

  useEffect(() => {
    reload();
    const id = setInterval(reload, 5000);
    return () => clearInterval(id);
  }, [currentUser]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const unread      = getUnreadNotificationCount(currentUser);
  const badge       = getUnreadBadgeLabel(unread);
  const displayed   = filter === "unread" ? notifs.filter(n => !n.isRead) : notifs;

  const handleRead = (n: AppNotification) => {
    const updated = markNotificationRead(currentUser, n.id);
    setNotifs(updated);
    if (n.actionRoute) { setOpen(false); navigate(n.actionRoute); }
  };

  const handleMarkAll = () => setNotifs(markAllNotificationsRead(currentUser));

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notifs.filter(n => n.id !== id);
    saveNotifications(currentUser, updated);
    setNotifs(updated);
  };

  const handleClearAll = () => {
    saveNotifications(currentUser, []);
    setNotifs([]);
  };

  const meta = (type: string) =>
    TYPE_META[type] ?? { icon: <Bell size={14} />, color: "text-gray-500", bg: "bg-gray-50" };

  return (
    <div className="relative" ref={panelRef}>
      {/* ── Bell Button ─────────────────────────────────── */}
      <button
        onClick={() => { setOpen(v => !v); reload(); }}
        className={`
          relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200
          ${open
            ? "bg-indigo-100 text-indigo-600 shadow-inner"
            : "text-gray-400 hover:text-indigo-500 hover:bg-indigo-50"
          }
        `}
        aria-label="Notifications"
      >
        <Bell size={20} />

        {/* Badge */}
        {badge && (
          <span className="
            absolute -top-1 -right-1
            min-w-[18px] h-[18px] px-[3px]
            flex items-center justify-center
            rounded-full text-[10px] font-bold
            bg-rose-500 text-white
            ring-2 ring-white
            animate-pulse
          ">
            {badge}
          </span>
        )}
      </button>

      {/* ── Dropdown Panel ──────────────────────────────── */}
      {open && (
        <div className="
          absolute right-0 top-12 z-50
          w-[360px] max-h-[520px]
          bg-white rounded-2xl
          shadow-2xl shadow-indigo-100/60
          border border-gray-100
          flex flex-col overflow-hidden
          animate-in
        "
          style={{ animation: "notifSlideIn 0.18s cubic-bezier(.16,1,.3,1) both" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Bell size={15} className="text-indigo-500" />
              <span className="font-semibold text-gray-800 text-sm">Notifications</span>
              {unread > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-600 text-[10px] font-bold">
                  {unread} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unread > 0 && (
                <button
                  onClick={handleMarkAll}
                  className="flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-700 px-2 py-1 rounded-lg hover:bg-indigo-50 transition-colors"
                >
                  <CheckCheck size={12} />
                  Đọc tất cả
                </button>
              )}
              {notifs.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-rose-500 px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  <Trash2 size={12} />
                  Xoá tất cả
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-1 px-4 pt-2.5 pb-1">
            {(["all", "unread"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`
                  text-xs px-3 py-1 rounded-full font-medium transition-all
                  ${filter === tab
                    ? "bg-indigo-500 text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-100"
                  }
                `}
              >
                {tab === "all" ? "All" : "Unread"}
                {tab === "unread" && unread > 0 && (
                  <span className="ml-1 opacity-80">({unread})</span>
                )}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="overflow-y-auto flex-1 px-2 py-2 space-y-1">
            {displayed.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <Bell size={32} className="mb-2 opacity-30" />
                <p className="text-sm">
                  {filter === "unread" ? "Không có thông báo mới" : "Chưa có thông báo"}
                </p>
              </div>
            ) : (
              displayed.map(n => {
                const m = meta(n.type);
                return (
                  <div
                    key={n.id}
                    onClick={() => handleRead(n)}
                    className={`
                      relative flex gap-3 px-3 py-3 rounded-xl cursor-pointer
                      transition-all duration-150 group
                      ${n.isRead
                        ? "hover:bg-gray-50"
                        : "bg-indigo-50/60 hover:bg-indigo-50 border border-indigo-100/60"
                      }
                    `}
                  >
                    {/* Icon */}
                    <div className={`
                      flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center
                      ${m.bg} ${m.color}
                    `}>
                      {m.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-xs font-semibold leading-tight ${n.isRead ? "text-gray-700" : "text-gray-900"}`}>
                          {n.title}
                        </p>
                        {/* Priority dot */}
                        <span className={`flex-shrink-0 w-1.5 h-1.5 rounded-full mt-1 ${PRIORITY_DOT[n.priority] ?? "bg-gray-300"}`} />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5 leading-snug line-clamp-2">
                        {n.message}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-[10px] text-gray-400">
                          {formatNotificationTime(n.createdAt)}
                        </span>
                        {n.groupName && (
                          <span className="text-[10px] text-indigo-400 bg-indigo-50 px-1.5 py-0.5 rounded-full truncate max-w-[100px]">
                            {n.groupName}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Unread dot */}
                    {!n.isRead && (
                      <span className="absolute right-3 top-3.5 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-white" />
                    )}

                    {/* Delete btn */}
                    <button
                      onClick={e => handleDelete(n.id, e)}
                      className="
                        absolute right-2 bottom-2
                        opacity-0 group-hover:opacity-100
                        text-gray-300 hover:text-rose-400
                        transition-all p-1 rounded-lg hover:bg-rose-50
                      "
                    >
                      <X size={11} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Animation keyframe */}
      <style>{`
        @keyframes notifSlideIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
      `}</style>
    </div>
  );
}