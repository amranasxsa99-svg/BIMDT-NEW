import React, { useState } from 'react';
import {
  Send,
  MessageSquare,
  Bell,
  Mail,
  Smartphone,
  Users,
  Paperclip,
  CheckCheck,
  Pin,
  Sparkles,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NOTICES } from '../../data/mockData';
import { ChatMessage } from '../../types';

export const CommunicationCenter: React.FC = () => {
  const { chatMessages, sendChatMessage, currentUser, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'broadcast' | 'chat' | 'notices'>('broadcast');

  // Broadcast state
  const [targetAudience, setTargetAudience] = useState('All Students');
  const [broadcastChannel, setBroadcastChannel] = useState<'SMS' | 'Email' | 'Push'>('Push');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastContent, setBroadcastContent] = useState('');

  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [selectedThread, setSelectedThread] = useState('Prof. Elena Rostova');

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastContent) return;
    showToast(
      'বার্তা প্রেরিত হয়েছে',
      `${targetAudience} এর জন্য ${broadcastChannel} মাধ্যমে নোটিফিকেশন পাঠানো হয়েছে।`,
      'success'
    );
    setBroadcastTitle('');
    setBroadcastContent('');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    sendChatMessage('usr-teach-1', chatInput);
    setChatInput('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              ক্যাম্পাস যোগাযোগ কেন্দ্র
            </span>
            <span className="text-xs text-slate-400">মাল্টি-চ্যানেল হাব</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            ব্রডকাস্ট অ্যালার্ট, সরাসরি চ্যাট ও ডিজিটাল নোটিশ বোর্ড
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            SMS গেটওয়ে, তাত্ক্ষণিক পুশ নোটিফিকেশন, শিক্ষক-অভিভাবক মেসেজিং এবং প্রাতিষ্ঠানিক সার্কুলার।
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('broadcast')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'broadcast'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            মাল্টি-চ্যানেল ব্রডকাস্ট
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'chat'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            লাইভ মেসেঞ্জার
          </button>
          <button
            onClick={() => setActiveTab('notices')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'notices'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            সার্কুলার ও নোটিশ
          </button>
        </div>
      </div>

      {/* Tab 1: Broadcast Sender */}
      {activeTab === 'broadcast' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">নতুন ব্রডকাস্ট বার্তা তৈরি</h3>

            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">প্রাপক নির্বাচন</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  >
                    <option value="All Campus (Everyone)">সমগ্র ক্যাম্পাস (শিক্ষার্থী, শিক্ষক, কর্মকর্তা)</option>
                    <option value="All Students">সকল শিক্ষার্থী (৪,৮২০ জন)</option>
                    <option value="All Faculty">সকল শিক্ষক ও বিভাগীয় প্রধান</option>
                    <option value="Parents & Guardians">নিবন্ধিত অভিভাবকবৃন্দ</option>
                    <option value="Hostel Residents">হোস্টেল আবাসিক শিক্ষার্থী</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">ডেলিভারি মাধ্যম</label>
                  <div className="flex gap-1.5 mt-1">
                    {(['Push', 'SMS', 'Email'] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setBroadcastChannel(ch)}
                        className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition ${
                          broadcastChannel === ch
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {ch === 'Push' ? 'পুশ' : ch === 'SMS' ? 'এসএমএস' : 'ইমেইল'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">নোটিফিকেশনের শিরোনাম</label>
                <input
                  type="text"
                  required
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="উদাঃ গ্রীষ্মকালীন ছুটির ঘোষণা..."
                  className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">বার্তার বিবরণ</label>
                <textarea
                  required
                  rows={4}
                  value={broadcastContent}
                  onChange={(e) => setBroadcastContent(e.target.value)}
                  placeholder="সুস্পষ্ট এবং বিস্তারিত বার্তা লিখুন..."
                  className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  <span>তাত্ক্ষণিক পুশ ও এসএমএস অ্যালার্ট পাঠানো হবে।</span>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>বার্তা প্রেরণ করুন</span>
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5 p-6 bg-[#0F172A] text-white rounded-xl border border-slate-800 shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <Smartphone className="w-4 h-4" />
                <span>লাইভ ডিভাইস লক-স্ক্রিন প্রিভিউ</span>
              </div>
              <h4 className="text-base font-bold text-white mt-1">পুশ নোটিফিকেশন রেন্ডার</h4>
            </div>

            {/* Simulated Phone Notification Banner */}
            <div className="p-4 rounded-lg bg-white/10 backdrop-blur-md border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span className="font-bold">EDUSPHERE ERP • এইমাত্র</span>
                <span>{targetAudience}</span>
              </div>
              <div className="font-bold text-sm text-white">
                {broadcastTitle || 'ক্যাম্পাস রক্ষণাবেক্ষণ ও নোটিশ'}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {broadcastContent ||
                  'কেন্দ্রীয় সার্ভার রক্ষণাবেক্ষণের জন্য আজ রাত ১১:০০ টায় সিস্টেম সাময়িক বন্ধ থাকবে।'}
              </p>
            </div>

            <div className="text-xs text-slate-400">
              গেটওয়ে ডেলিভারি স্ট্যাটাস: <span className="text-emerald-400 font-bold">AWS SNS ও Firebase FCM সচল</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Live Messenger */}
      {activeTab === 'chat' && (
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[500px]">
          {/* Threads List */}
          <div className="md:col-span-4 border-r border-slate-100 dark:border-slate-800 p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase text-slate-400 px-2">সক্রিয় কথোপকথন</h4>

            {['প্রফেসর ড. রাশেদুল হাসান', 'ড. মারিয়া হক (উপদেষ্টা)', 'হিসাব ও ফি বিভাগ'].map((name) => (
              <div
                key={name}
                onClick={() => setSelectedThread(name)}
                className={`p-3 rounded-lg cursor-pointer transition ${
                  selectedThread === name
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="font-bold text-xs text-slate-900 dark:text-white">{name}</div>
                <div className="text-[11px] text-slate-400 truncate">সিলেবাস ও পরীক্ষা সংক্রান্ত জিজ্ঞাসা...</div>
              </div>
            ))}
          </div>

          {/* Active Chat Window */}
          <div className="md:col-span-8 flex flex-col justify-between p-4 sm:p-6 space-y-4">
            {/* Thread Header */}
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{selectedThread}</h4>
                <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> অনলাইনে আছেন
                </span>
              </div>
            </div>

            {/* Messages Stream */}
            <div className="space-y-3 flex-1 overflow-y-auto max-h-80 pr-2">
              {chatMessages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-md p-3.5 rounded-xl text-xs ${
                        isMe
                          ? 'bg-emerald-500 text-white rounded-br-none'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none'
                      }`}
                    >
                      <div className="font-bold text-[10px] opacity-80 mb-0.5">{msg.senderName}</div>
                      <p>{msg.message}</p>
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 flex items-center gap-1">
                      {msg.timestamp} {isMe && <CheckCheck className="w-3 h-3 text-emerald-400" />}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="একটি নিরাপদ বার্তা টাইপ করুন..."
                className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>পাঠান</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 3: Circulars & Notices */}
      {activeTab === 'notices' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {NOTICES.map((n) => (
            <div
              key={n.id}
              className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 relative hover:border-slate-300 dark:hover:border-slate-700 transition"
            >
              {n.isPinned && (
                <div className="absolute top-4 right-4 text-amber-500 flex items-center gap-1 text-[10px] font-bold">
                  <Pin className="w-3.5 h-3.5 fill-amber-500" />
                  <span>পিন করা</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {n.category}
                </span>
                <span className="text-xs text-slate-400">{n.publishedAt.split('T')[0]}</span>
              </div>

              <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{n.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.content}</p>

              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                প্রকাশনায়: <span className="font-semibold text-slate-700 dark:text-slate-300">{n.author}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
