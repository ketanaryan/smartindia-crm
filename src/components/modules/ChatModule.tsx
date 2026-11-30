import React, { useState } from 'react';
import { 
  MessageSquare, 
  Lock, 
  Globe, 
  Send, 
  Paperclip, 
  ShieldCheck, 
  FileText, 
  CheckCheck,
  Briefcase
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { Avatar } from '../ui/Avatar';

export const ChatModule: React.FC = () => {
  const { 
    chatMessages, 
    sendMessage, 
    projects, 
    selectedProjectId, 
    setSelectedProjectId, 
    currentUser, 
    currentRole 
  } = useCrm();

  const [activeChannel, setActiveChannel] = useState<'internal' | 'client'>('internal');
  const [inputText, setInputText] = useState('');
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<{
    name: string;
    size: string;
    type: 'pdf' | 'image' | 'code';
    url: string;
  } | null>(null);

  const sampleAttachments = [
    { name: 'Architecture_System_Design_v2.pdf', size: '2.4 MB', type: 'pdf' as const, url: '#' },
    { name: 'API_Contract_OpenAPI_v3.json', size: '480 KB', type: 'code' as const, url: '#' },
    { name: 'Deployment_Coolify_Cluster_Screenshot.png', size: '1.2 MB', type: 'image' as const, url: '#' }
  ];

  const isClient = currentRole === 'Client';
  const effectiveChannel: 'internal' | 'client' = isClient ? 'client' : activeChannel;

  const visibleProjects = isClient 
    ? projects.filter((p) => p.clientCompany.toLowerCase().includes('singhania') || p.clientName.toLowerCase().includes('singhania'))
    : projects;

  const selectedProject = visibleProjects.find((p) => p.id === selectedProjectId) || visibleProjects[0] || projects[0];

  const projectMessages = chatMessages.filter(
    (m) => m.channel === effectiveChannel && (!m.projectId || m.projectId === selectedProject?.id)
  );
  const filteredMessages = projectMessages.length > 0
    ? projectMessages
    : chatMessages.filter((m) => m.channel === effectiveChannel);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(effectiveChannel, inputText.trim(), selectedProject?.id, selectedAttachment || undefined);
    setInputText('');
    setSelectedAttachment(null);
    setShowAttachmentMenu(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Channel Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dual-Channel In-App Communication</h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
              Socket.io Encrypted
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Strict isolation between internal engineering deliberations and client-facing deliverable threads.
          </p>
        </div>

        {/* Project Context Dropdown */}
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-slate-500" />
          {isClient ? (
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800">
              {selectedProject?.title}
            </span>
          ) : (
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 shadow-xs focus:outline-none focus:border-slate-400"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.clientCompany})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Main Chat Interface Container */}
      <div className="ent-card overflow-hidden flex flex-col h-[640px]">
        
        {/* Channel Switcher Tabs */}
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          <div className="flex items-center gap-2">
            {!isClient && (
              <button
                onClick={() => setActiveChannel('internal')}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  effectiveChannel === 'internal'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Internal Team Room (Confidential)</span>
              </button>
            )}

            <button
              onClick={() => setActiveChannel('client')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                effectiveChannel === 'client'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{isClient ? 'Dedicated Project Support Channel' : 'Client Project Channel (Shared)'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 pr-2">
            {effectiveChannel === 'internal' ? (
              <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-600" />
                Zero Client Visibility • Internal Staff Only
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                <Globe className="h-3.5 w-3.5 text-blue-600" />
                Direct Communication with {selectedProject?.clientName} ({selectedProject?.clientCompany})
              </span>
            )}
          </div>

        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
          
          {/* Security Notice Banner */}
          <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-2.5 text-center text-[11px] text-slate-600 shadow-xs">
            {effectiveChannel === 'internal'
              ? '🔒 Encrypted room: Messages in this channel are never exposed to external clients.'
              : isClient
              ? `🌐 Secure Channel: Direct communication line with your dedicated project team.`
              : `🌐 Client Channel: Messages and deliverables are visible to ${selectedProject?.clientName}.`}
          </div>

          {filteredMessages.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              No messages in this room yet. Start the conversation!
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isMe = msg.senderName === currentUser.name;

              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isMe ? 'flex-row-reverse' : ''}`}
                >
                  <Avatar
                    src={msg.senderAvatar}
                    name={msg.senderName}
                    className="h-8 w-8 text-[11px] mt-0.5"
                  />

                  <div className={`space-y-1 max-w-md ${isMe ? 'items-end text-right' : ''}`}>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-bold text-slate-900">{msg.senderName}</span>
                      <span className="text-[10px] text-slate-500 font-mono">({msg.senderRole})</span>
                      <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`p-3.5 rounded-xl text-xs leading-relaxed shadow-xs ${
                        isMe
                          ? 'bg-slate-900 text-white rounded-tr-none'
                          : 'bg-white text-slate-800 rounded-tl-none border border-slate-200'
                      }`}
                    >
                      <p>{msg.content}</p>

                      {msg.attachment && (
                        <div className={`mt-2.5 flex items-center gap-2 rounded-lg p-2 border text-left ${
                          isMe ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}>
                          <FileText className={`h-4 w-4 ${isMe ? 'text-slate-300' : 'text-slate-600'}`} />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate text-[11px]">{msg.attachment.name}</p>
                            <p className={`text-[9px] ${isMe ? 'text-slate-400' : 'text-slate-500'}`}>
                              {msg.attachment.size} • MinIO S3 Verified
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

        </div>

        {/* Attachment preview pill if selected */}
        {selectedAttachment && (
          <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-800">
              <FileText className="h-4 w-4 text-slate-600" />
              <span className="font-semibold">{selectedAttachment.name}</span>
              <span className="text-slate-500 font-mono text-[10px]">({selectedAttachment.size})</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedAttachment(null)}
              className="text-slate-400 hover:text-rose-600 text-[11px] font-bold"
            >
              Remove
            </button>
          </div>
        )}

        {/* Message Input Box */}
        <form onSubmit={handleSend} className="relative p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center gap-2.5">
          
          {/* Attachment Selector Popover */}
          {showAttachmentMenu && (
            <div className="absolute bottom-16 left-4 z-30 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl space-y-1">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Attach Deliverable (MinIO S3)</p>
              {sampleAttachments.map((att, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedAttachment(att);
                    setShowAttachmentMenu(false);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-xs transition-colors"
                >
                  <FileText className="h-4 w-4 text-slate-500" />
                  <div className="truncate flex-1">
                    <p className="font-semibold text-slate-900 truncate text-[11px]">{att.name}</p>
                    <p className="text-[9px] text-slate-400">{att.size}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
            className={`rounded-lg p-2 transition-colors ${
              showAttachmentMenu || selectedAttachment
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            }`}
            title="Attach Deliverable File"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <input
            type="text"
            placeholder={
              effectiveChannel === 'internal'
                ? 'Message internal engineering & sales team...'
                : isClient
                ? 'Message your dedicated project manager & engineering team...'
                : `Send update or deliverable to ${selectedProject?.clientName}...`
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors"
          >
            <span>Send</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>

      </div>

    </div>
  );
};
