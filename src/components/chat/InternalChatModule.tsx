/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Hash,
  Users,
} from 'lucide-react';
import { MOCK_CHAT_CHANNELS, MOCK_CHAT_MESSAGES } from '../../data/mockData.ts';
import { ChatChannel, ChatMessage } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const InternalChatModule: React.FC = () => {
  const { currentUser } = useAuth();
  const { t, dir } = useI18n();
  const [channels] = useState<ChatChannel[]>(MOCK_CHAT_CHANNELS);
  const [selectedChannelId, setSelectedChannelId] = useState<string>('ch-kitchen');
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(MOCK_CHAT_MESSAGES);
  const [inputText, setInputText] = useState('');

  const activeChannel = channels.find((c) => c.id === selectedChannelId) || channels[0];
  const currentMessages = messages[selectedChannelId] || [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId: selectedChannelId,
      senderName: currentUser?.fullName || 'Current User',
      senderRole: currentUser?.role.replace('_', ' ').toUpperCase() || 'Staff',
      content: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCurrentUser: true,
    };

    setMessages((prev) => ({
      ...prev,
      [selectedChannelId]: [...(prev[selectedChannelId] || []), newMsg],
    }));

    setInputText('');
  };

  const handleAddReaction = (msgId: string, emoji: string) => {
    setMessages((prev) => {
      const channelMsgs = prev[selectedChannelId] || [];
      return {
        ...prev,
        [selectedChannelId]: channelMsgs.map((m) => {
          if (m.id === msgId) {
            const existing = m.reactions?.find((r) => r.emoji === emoji);
            const reactions = existing
              ? m.reactions?.map((r) =>
                  r.emoji === emoji ? { ...r, count: r.count + 1 } : r
                )
              : [...(m.reactions || []), { emoji, count: 1 }];
            return { ...m, reactions };
          }
          return m;
        }),
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
          {t('chat.title', 'Internal Team Communications')}
        </h1>
        <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
          {t('chat.subtitle', 'Department channels, kitchen calls, shift handovers, and announcements.')}
        </p>
      </div>

      {/* Main Chat Interface */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[600px]">
        {/* Sidebar: Channels List */}
        <div className="md:col-span-4 border-e border-[#E4D8C5] dark:border-[#203B70] flex flex-col justify-between bg-[#F6EFE3]/60 dark:bg-[#071A3D]/60">
          <div>
            <div className="p-3.5 border-b border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between">
              <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {t('chat.staffChannels', 'Staff Channels')}
              </span>
              <span className="text-[11px] font-bold text-[#FF7A00]">
                {t('chat.realtime', 'Live')}
              </span>
            </div>

            <div className="p-2.5 space-y-1.5">
              {channels.map((ch) => {
                const isSelected = selectedChannelId === ch.id;
                return (
                  <div
                    key={ch.id}
                    onClick={() => setSelectedChannelId(ch.id)}
                    className={`p-3 rounded-xl cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                        : 'hover:bg-[#FFFDF8] dark:hover:bg-[#12264E] text-[#2E2A26] dark:text-[#C9D2E8]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Hash className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#FF7A00]' : 'text-[#0A2A6B] dark:text-[#F6EFE3]'}`} />
                        <span className="text-xs font-bold">{ch.name}</span>
                      </div>
                      {ch.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-[#FF7A00] text-[#FFFDF8] text-[10px] font-bold flex items-center justify-center" dir="ltr">
                          {ch.unreadCount}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] mt-1 truncate ps-6 ${
                        isSelected ? 'opacity-85' : 'text-[#6B665E] dark:text-[#8A9AB8]'
                      }`}
                    >
                      {ch.lastMessageSnippet}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70] text-[11px] text-[#6B665E] dark:text-[#8A9AB8] flex items-center justify-between">
            <span>
              {t('chat.signedInAs', 'User:')} <strong className="text-[#0A2A6B] dark:text-[#F6EFE3]">{currentUser?.fullName}</strong>
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{t('chat.online', 'Online')}</span>
          </div>
        </div>

        {/* Main Chat View */}
        <div className="md:col-span-8 flex flex-col justify-between h-full bg-[#FFFDF8] dark:bg-[#12264E]">
          {/* Channel Header */}
          <div className="p-3.5 border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-[#FF7A00]" />
              <div>
                <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {activeChannel.name}
                </h3>
                <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">{activeChannel.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#6B665E] dark:text-[#8A9AB8]">
              <Users className="w-3.5 h-3.5" />
              <span>{t('chat.allStaffNotice', 'Team Channel')}</span>
            </div>
          </div>

          {/* Message Stream */}
          <div className="p-4 space-y-3 overflow-y-auto flex-1">
            {currentMessages.length === 0 ? (
              <div className="py-20 text-center text-xs text-[#6B665E] dark:text-[#8A9AB8]">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>{t('chat.noMessages', 'No messages yet in this channel.')}</p>
                <p className="text-[11px]">
                  {t('chat.noMessagesDesc', 'Send a message to your team below.')}
                </p>
              </div>
            ) : (
              currentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.isCurrentUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-baseline gap-2 mb-1 text-[11px]">
                    <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {msg.senderName}
                    </span>
                    <span className="text-[10px] text-[#FF7A00] font-semibold">
                      {msg.senderRole}
                    </span>
                    <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                      {msg.timestamp}
                    </span>
                  </div>

                  <div
                    className={`p-3 rounded-2xl max-w-md text-xs relative group ${
                      msg.isCurrentUser
                        ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                        : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8] border border-[#E4D8C5] dark:border-[#203B70]'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>

                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex items-center gap-1 mt-1.5">
                        {msg.reactions.map((r, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/15 dark:bg-white/10 flex items-center gap-1"
                            dir="ltr"
                          >
                            <span>{r.emoji}</span>
                            <span>{r.count}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="absolute top-1 end-2 hidden group-hover:flex items-center gap-1 bg-[#0A2A6B] text-[#FFFDF8] px-2 py-0.5 rounded-full text-xs shadow-md">
                      <button
                        onClick={() => handleAddReaction(msg.id, '👍')}
                        className="hover:scale-125 transition-transform cursor-pointer"
                      >
                        👍
                      </button>
                      <button
                        onClick={() => handleAddReaction(msg.id, '🔥')}
                        className="hover:scale-125 transition-transform cursor-pointer"
                      >
                        🔥
                      </button>
                      <button
                        onClick={() => handleAddReaction(msg.id, '✅')}
                        className="hover:scale-125 transition-transform cursor-pointer"
                      >
                        ✅
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Input Box */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={`${t('chat.sendPlaceholder', 'Type a message...')} (${activeChannel.name})`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-3.5 py-2.5 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#0A2A6B]"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                inputText.trim()
                  ? 'bg-[#FF7A00] text-[#FFFDF8] hover:bg-[#E66E00]'
                  : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] cursor-not-allowed'
              }`}
            >
              <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
