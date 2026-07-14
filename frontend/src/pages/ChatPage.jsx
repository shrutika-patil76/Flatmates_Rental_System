import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

export default function ChatPage() {
  const { interestId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get(`/chat/${interestId}/messages`)
      .then(r => setMessages(r.data.messages))
      .catch(() => navigate(-1));

    const token = localStorage.getItem('token');
    const socket = io('/', { auth: { token }, transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => { setConnected(true); socket.emit('join_room', { interestId }); });
    socket.on('new_message', msg => setMessages(prev => [...prev, msg]));
    socket.on('error', () => navigate(-1));
    socket.on('disconnect', () => setConnected(false));

    return () => socket.disconnect();
  }, [interestId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() || !connected) return;
    socketRef.current.emit('send_message', { interestId, text });
    setText('');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div className="card p-4 flex items-center justify-between mb-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-slate-600 transition-colors">
            ← Back
          </button>
          <div className="w-px h-4 bg-slate-200" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-full flex items-center justify-center text-white text-sm">
              💬
            </div>
            <span className="font-semibold text-slate-900">Chat</span>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${
          connected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
          {connected ? 'Connected' : 'Connecting...'}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto card p-4 space-y-3 mb-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <div className="text-5xl mb-3">💬</div>
            <p className="text-slate-500 font-medium">Start the conversation</p>
            <p className="text-slate-400 text-sm mt-1">Say hello to get things going!</p>
          </div>
        )}
        {messages.map((msg) => {
          const isMe = msg.sender._id === user._id || msg.sender._id?.toString() === user._id?.toString();
          return (
            <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs lg:max-w-sm ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  isMe
                    ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-100 rounded-bl-sm'
                }`}>
                  {msg.text}
                </div>
                <span className="text-xs text-slate-400 px-1">
                  {!isMe && <span className="mr-1 font-medium">{msg.sender.name}</span>}
                  {format(new Date(msg.createdAt), 'HH:mm')}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="flex gap-2 flex-shrink-0">
        <input className="input flex-1" placeholder="Type a message..."
          value={text} onChange={e => setText(e.target.value)} />
        <button type="submit" className="btn-primary px-6"
          disabled={!connected || !text.trim()}>
          Send →
        </button>
      </form>
    </div>
  );
}
