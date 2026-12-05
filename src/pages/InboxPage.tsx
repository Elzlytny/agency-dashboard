import { useMemo, useState } from 'react';
import {
  ArrowRight,
  MessageSquare,
  Search,
  Volume2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import {
  Badge,
  getConversationStatusLabel,
  getConversationStatusTone,
} from '../components/ui/StatusBadge';
import { AGENCY_BRAND } from '../config/brand';
import { usePortal } from '../context/PortalContext';
import type { ConversationStatus } from '../types/domain';
import { formatRelativeTime, formatTime } from '../utils/formatters';

const STATUS_TABS: Array<{ value: 'All' | ConversationStatus; label: string }> =
  [
    { value: 'All', label: 'All' },
    { value: 'Awaiting Client', label: 'Waiting for Your Reply' },
    { value: 'Active', label: 'Active' },
    { value: 'Resolved', label: 'Completed' },
  ];

export function InboxPage() {
  const { state, markConversationRead } = usePortal();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ConversationStatus>(
    'All',
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    state.conversations[0]?.projectId ?? '',
  );

  const filteredConversations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...state.conversations]
      .sort(
        (a, b) =>
          new Date(b.lastUpdatedAt).getTime() -
          new Date(a.lastUpdatedAt).getTime(),
      )
      .filter((conv) => {
        const matchesStatus =
          statusFilter === 'All' || conv.status === statusFilter;
        const matchesQuery =
          !q ||
          conv.projectName.toLowerCase().includes(q) ||
          conv.lastMessagePreview.toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      });
  }, [state.conversations, query, statusFilter]);

  const selectedConversation =
    filteredConversations.find((c) => c.projectId === selectedProjectId) ??
    filteredConversations[0] ??
    null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
          Messages
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          All conversations with {AGENCY_BRAND.businessAnalystName}, organized
          by project.
        </p>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search messages or projects…"
              aria-label="Search messages"
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]'
                      : 'bg-[var(--bg-base)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {filteredConversations.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-5 w-5" />}
          title="No conversations found"
          description="Clear your search or filter to see all your project messages."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
              }}
            >
              Show All Messages
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Conversation List */}
          <Card className="lg:col-span-5 divide-y divide-[var(--border-subtle)] overflow-hidden">
            {filteredConversations.map((conv) => {
              const isSelected =
                selectedConversation?.projectId === conv.projectId;
              return (
                <button
                  key={conv.projectId}
                  type="button"
                  onClick={() => {
                    setSelectedProjectId(conv.projectId);
                    if (conv.unreadCount > 0) {
                      markConversationRead(conv.projectId);
                    }
                  }}
                  className={`w-full p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--bg-surface-elevated)] border-l-2 border-l-[var(--accent-primary)]'
                      : 'hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {conv.unreadCount > 0 && (
                        <span
                          className="h-2 w-2 rounded-full bg-[var(--accent-primary)] shrink-0"
                          title={`${conv.unreadCount} unread`}
                        />
                      )}
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {conv.projectName}
                      </span>
                    </div>
                    <span className="font-mono-num text-[11px] text-[var(--text-subtle)] shrink-0">
                      {formatRelativeTime(conv.lastUpdatedAt)}
                    </span>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-muted)]">
                    {conv.lastMessagePreview}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <Badge
                      label={getConversationStatusLabel(conv.status)}
                      tone={getConversationStatusTone(conv.status)}
                    />
                    {conv.unreadCount > 0 && (
                      <span className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold bg-[var(--accent-primary-muted)] text-[var(--accent-primary-text)] border border-[var(--border-accent)]">
                        {conv.unreadCount} new
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </Card>

          {/* Conversation Preview & Direct Open */}
          {selectedConversation && (
            <Card className="lg:col-span-7 flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-[var(--text-primary)]">
                        {selectedConversation.projectName}
                      </h2>
                      <Badge
                        label={getConversationStatusLabel(
                          selectedConversation.status,
                        )}
                        tone={getConversationStatusTone(
                          selectedConversation.status,
                        )}
                      />
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Talking with {AGENCY_BRAND.businessAnalystName}
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    icon={<MessageSquare className="h-3.5 w-3.5" />}
                    onClick={() =>
                      navigate(
                        `/projects/${selectedConversation.projectId}/conversation`,
                      )
                    }
                  >
                    Open Conversation
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="mt-4 space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {selectedConversation.messages.map((msg) => {
                    const isClient = msg.sender === 'client';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isClient ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-[var(--radius-lg)] border px-3.5 py-2.5 text-xs leading-relaxed ${
                            isClient
                              ? 'border-[var(--border-accent)] bg-[var(--accent-primary-muted)] text-[var(--text-primary)]'
                              : 'border-[var(--border-default)] bg-[var(--bg-base)] text-[var(--text-secondary)]'
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-3 text-[10px] text-[var(--text-muted)]">
                            <span className="font-semibold">
                              {msg.senderName}
                            </span>
                            <span className="font-mono-num">
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                          {msg.kind === 'voice' ? (
                            <div className="flex items-center gap-2 text-[var(--accent-secondary)]">
                              <Volume2 className="h-3.5 w-3.5 shrink-0" />
                              <span>{msg.content}</span>
                            </div>
                          ) : (
                            <p>{msg.content}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                <p className="text-xs text-[var(--text-muted)]">
                  Open the full chat to reply, send a voice note, or start a
                  voice call.
                </p>
                <Button
                  variant="cyan"
                  size="sm"
                  onClick={() =>
                    navigate(
                      `/projects/${selectedConversation.projectId}/conversation`,
                    )
                  }
                >
                  Reply Now
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
