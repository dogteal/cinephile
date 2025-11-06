import React, { useState, useEffect, useRef } from 'react';
import { Chat } from '@google/genai';
import { createChat } from './services/geminiService';
import { Message } from './types';
import ChatMessage from './components/ChatMessage';
import InputBar from './components/InputBar';
import LoadingIndicator from './components/LoadingIndicator';
import { FilmIcon } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current = createChat();
    
    const initialGreeting: Message = {
      id: Date.now(),
      role: 'model',
      content: "Hi there! I'm Cinephile, your personal movie recommender. To find the perfect film for you, I'll ask a few quick questions (but you can ask me to skip to recommendations at any time!).\n\nFirst off, what kind of vibe are you in the mood for tonight — something thrilling, funny, emotional, or just chill?"
    };
    
    // Simulate initial loading and greeting
    setTimeout(() => {
        setMessages([initialGreeting]);
        setIsLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading || !chatRef.current) return;

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: messageText,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setInput('');

    try {
      const result = await chatRef.current.sendMessage({ message: messageText });
      const modelMessage: Message = {
        id: Date.now() + 1,
        role: 'model',
        content: result.text,
      };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('Gemini API error:', error);
      const errorMessage: Message = {
        id: Date.now() + 1,
        role: 'model',
        content: "I'm sorry, but I seem to be having trouble connecting. Please check your connection or API key and try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100">
      <header className="bg-gray-800/80 backdrop-blur-sm p-4 border-b border-gray-700 z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <FilmIcon className="w-8 h-8 text-indigo-400" />
          <h1 className="text-xl font-bold tracking-tight">Cinephile <span className="font-light text-gray-400">| IMDb Movie Recommender</span></h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        <div className="max-w-4xl mx-auto space-y-6 pb-4">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && messages.length > 0 && (
             <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">C</div>
                <div className="rounded-xl p-4 bg-gray-700 shadow-lg">
                    <LoadingIndicator />
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <InputBar
        input={input}
        setInput={setInput}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
};

export default App;