import React, { useState } from 'react';
import { Search, Filter, User, Bot, Send, MoreVertical, CheckCheck, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

interface Message {
  id: string;
  sender: 'customer' | 'bot';
  text: string;
  timestamp: string;
}

interface Chat {
  id: string;
  customerName: string;
  lastMessage: string;
  time: string;
  unread: number;
  messages: Message[];
}

const MOCK_CHATS: Chat[] = [
  {
    id: '1',
    customerName: '+55 11 99999-8888',
    lastMessage: 'Qual o valor da entrega para o centro?',
    time: '14:20',
    unread: 2,
    messages: [
      { id: 'm1', sender: 'customer', text: 'Olá, gostaria de saber o horário de funcionamento', timestamp: '14:15' },
      { id: 'm2', sender: 'bot', text: 'Olá! Funcionamos de segunda a sexta, das 09h às 18h.', timestamp: '14:16' },
      { id: 'm3', sender: 'customer', text: 'Qual o valor da entrega para o centro?', timestamp: '14:20' },
    ]
  },
  {
    id: '2',
    customerName: 'Maria Silva',
    lastMessage: 'Obrigada pela ajuda!',
    time: 'Ontem',
    unread: 0,
    messages: [
      { id: 'm4', sender: 'customer', text: 'Vocês aceitam Pix?', timestamp: 'Ontem' },
      { id: 'm5', sender: 'bot', text: 'Sim! Aceitamos Pix, cartões de crédito e débito.', timestamp: 'Ontem' },
      { id: 'm6', sender: 'customer', text: 'Obrigada pela ajuda!', timestamp: 'Ontem' },
    ]
  }
];

interface MessagesProps {
  isDemo?: boolean;
}

export const Messages: React.FC<MessagesProps> = ({ isDemo = false }) => {
  const [chats, setChats] = useState<Chat[]>(isDemo ? MOCK_CHATS : []);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(isDemo ? MOCK_CHATS[0] : null);
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'customer',
      text: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedChat = {
      ...selectedChat,
      messages: [...selectedChat.messages, userMsg],
      lastMessage: newMessage,
      time: 'Agora'
    };

    setChats(prev => prev.map(c => c.id === selectedChat.id ? updatedChat : c));
    setSelectedChat(updatedChat);
    setNewMessage('');

    // Simulated Bot Response
    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'Esta é uma resposta automática simulada do AutoZap AI. Em produção, eu usaria o contexto do seu negócio para responder.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const chatWithBot = {
        ...updatedChat,
        messages: [...updatedChat.messages, botMsg],
        lastMessage: botMsg.text,
        time: 'Agora'
      };

      setChats(prev => prev.map(c => c.id === selectedChat.id ? chatWithBot : c));
      setSelectedChat(chatWithBot);
    }, 1500);
  };

  return (
    <div className="h-[calc(100vh-160px)] flex bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
      {/* Chat List */}
      <div className="w-80 border-r border-zinc-200 flex flex-col">
        <div className="p-4 border-b border-zinc-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar conversas..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-100 border-transparent rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 transition-all"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {chats.length > 0 ? (
            chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                className={`w-full p-4 flex items-start gap-3 hover:bg-zinc-50 transition-colors border-b border-zinc-100 ${selectedChat?.id === chat.id ? 'bg-emerald-50/50' : ''}`}
              >
                <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-500 shrink-0">
                  <User size={24} />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-zinc-900 truncate">{chat.customerName}</span>
                    <span className="text-[10px] text-zinc-400">{chat.time}</span>
                  </div>
                  <p className="text-xs text-zinc-500 truncate">{chat.lastMessage}</p>
                </div>
                {chat.unread > 0 && (
                  <div className="w-5 h-5 bg-emerald-600 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                    {chat.unread}
                  </div>
                )}
              </button>
            ))
          ) : (
            <div className="p-8 text-center">
              <MessageSquare size={32} className="text-zinc-200 mx-auto mb-3" />
              <p className="text-xs text-zinc-400">Nenhuma conversa encontrada</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      {selectedChat ? (
        <div className="flex-1 flex flex-col bg-zinc-50">
          {/* Header */}
          <div className="p-4 bg-white border-b border-zinc-200 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-500">
                <User size={20} />
              </div>
              <div>
                <h4 className="font-bold text-zinc-900 leading-none">{selectedChat.customerName}</h4>
                <span className="text-[10px] text-emerald-600 font-medium">Atendimento via IA Ativo</span>
              </div>
            </div>
            <button className="p-2 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100">
              <MoreVertical size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {selectedChat.messages.map((msg) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id}
                className={`flex ${msg.sender === 'bot' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm relative ${
                  msg.sender === 'bot' 
                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                    : 'bg-white text-zinc-800 rounded-tl-none border border-zinc-200'
                }`}>
                  {msg.sender === 'bot' && (
                    <div className="absolute -top-6 right-0 flex items-center gap-1 text-[10px] text-zinc-400">
                      <Bot size={12} /> AutoZap AI
                    </div>
                  )}
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  <div className={`flex items-center justify-end gap-1 mt-1 ${msg.sender === 'bot' ? 'text-emerald-100' : 'text-zinc-400'}`}>
                    <span className="text-[10px]">{msg.timestamp}</span>
                    {msg.sender === 'bot' && <CheckCheck size={12} />}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-zinc-200">
            <form 
              className="flex gap-2"
              onSubmit={handleSendMessage}
            >
              <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Digite uma mensagem (Intervenção manual)..."
                className="flex-1 px-4 py-3 bg-zinc-100 border-transparent rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 transition-all"
              />
              <button 
                type="submit"
                className="p-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all"
              >
                <Send size={20} />
              </button>
            </form>
            <p className="text-[10px] text-zinc-400 mt-2 text-center italic">
              A IA responderá automaticamente. Use este campo apenas para intervenção manual.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-zinc-50 text-zinc-400">
          Selecione uma conversa para visualizar
        </div>
      )}
    </div>
  );
};
