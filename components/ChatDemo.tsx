import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, BookOpen, Calendar, AlertCircle } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendMessageToGemini } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';

const ChatDemo: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Chào các em lớp **10A2**. Thầy là **Thầy Tâm**, giáo viên chủ nhiệm.\n\nCác em cần thầy hỗ trợ gì về lịch học, nề nếp hay có chuyện gì muốn chia sẻ với thầy không?',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    const history = messages.slice(-5).map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const responseText = await sendMessageToGemini(userMessage.text, history);

    const botMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, botMessage]);
    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 flex items-center justify-center">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[80vh]">
            
            {/* Left Panel: Instructions */}
            <div className="w-full md:w-1/3 bg-brand p-8 text-white flex flex-col justify-between relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="bg-white/20 p-2 rounded-lg">
                            <Bot size={32} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold font-heading">Thầy Tâm</h2>
                            <p className="text-blue-100 text-sm">GVCN Lớp 10A2</p>
                        </div>
                    </div>

                    <h3 className="text-xl font-bold mb-4 border-b border-white/20 pb-2">Hướng dẫn sử dụng</h3>
                    
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="mt-1 bg-white/10 p-2 rounded-lg h-fit">
                                <Calendar size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold mb-1">Tra cứu TKB</h4>
                                <p className="text-sm text-blue-100 opacity-90">
                                    "Thầy ơi, sáng mai lớp mình học môn gì?"
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="mt-1 bg-white/10 p-2 rounded-lg h-fit">
                                <AlertCircle size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold mb-1">Quy định & Nề nếp</h4>
                                <p className="text-sm text-blue-100 opacity-90">
                                    "Mai thứ 2 mặc đồng phục gì ạ?"
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="mt-1 bg-white/10 p-2 rounded-lg h-fit">
                                <BookOpen size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold mb-1">Hỏi bài tập</h4>
                                <p className="text-sm text-blue-100 opacity-90">
                                    "Thầy giải thích giúp em công thức Newton với."
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 mt-8 text-sm bg-blue-600/50 p-4 rounded-xl">
                    <strong>Lưu ý:</strong> Thầy có thể giải đáp các thắc mắc về trường lớp và hỗ trợ tâm lý. Đừng ngại chia sẻ nếu em gặp khó khăn nhé.
                </div>

                {/* Decorative Background */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-900 opacity-10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3"></div>
            </div>

            {/* Right Panel: Chat Interface */}
            <div className="w-full md:w-2/3 flex flex-col bg-gray-50 relative">
                
                {/* Header (Mobile only) */}
                <div className="md:hidden p-4 bg-white border-b flex items-center gap-3 shadow-sm z-10">
                    <div className="w-10 h-10 bg-brand text-white rounded-full flex items-center justify-center">
                        <Bot size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">Thầy Tâm - GVCN 10A2</h3>
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 chat-scroll">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'model' && (
                                <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white mr-2 flex-shrink-0 mt-1">
                                    <Bot size={16} />
                                </div>
                            )}
                            <div className={`max-w-[85%] p-4 rounded-2xl text-sm shadow-sm ${
                                msg.role === 'user' 
                                ? 'bg-brand text-white rounded-tr-none user-bubble' 
                                : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                            }`}>
                                <div className="markdown-content">
                                    <ReactMarkdown 
                                        remarkPlugins={[remarkMath, remarkGfm]} 
                                        rehypePlugins={[rehypeKatex]}
                                    >
                                        {msg.text}
                                    </ReactMarkdown>
                                </div>
                                <div className={`text-[10px] mt-2 text-right ${msg.role === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                                    {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white mr-2 mt-1">
                                <Bot size={16} />
                            </div>
                            <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                                <Loader2 size={16} className="animate-spin text-brand" />
                                <span className="text-xs text-gray-500">Thầy đang trả lời...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 md:p-6 bg-white border-t shrink-0">
                    <div className="flex items-center gap-3 bg-gray-100 rounded-2xl px-4 py-3 ring-1 ring-transparent focus-within:ring-brand/30 transition-all shadow-inner">
                        <input 
                            type="text" 
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder="Nhập tin nhắn cho thầy..." 
                            className="flex-1 bg-transparent outline-none text-gray-700 text-sm"
                            autoFocus
                        />
                        <button 
                            onClick={handleSend}
                            disabled={isLoading}
                            className="p-2 bg-brand text-white rounded-xl hover:bg-brand-dark disabled:opacity-50 transition-colors shadow-sm"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                    <div className="text-center mt-2">
                        <span className="text-[10px] text-gray-400">
                             Hệ thống hỗ trợ công thức Toán học LaTeX và Markdown
                        </span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};

export default ChatDemo;
