import React from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.role === 'model';

  const renderContent = (text: string) => {
    // This simple parser handles bolding and preserves line breaks.
    // It's a safer alternative to full markdown parsing in this context.
    const html = text
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-indigo-300">$1</strong>')
      .replace(/\n/g, '<br />');

    return <div className="leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
  };

  const avatar = (letter: string, bgColor: string) => (
    <div className={`w-8 h-8 rounded-full ${bgColor} flex items-center justify-center font-bold text-white text-sm flex-shrink-0 shadow-md`}>
      {letter}
    </div>
  );

  return (
    <div className={`flex items-start gap-3 w-full ${!isModel ? 'flex-row-reverse' : ''}`}>
      {isModel ? avatar('C', 'bg-indigo-500') : avatar('U', 'bg-blue-500')}
      <div
        className={`rounded-xl p-4 max-w-xl shadow-lg animate-fade-in ${
          isModel
            ? 'bg-gray-700 text-gray-200'
            : 'bg-blue-600 text-white'
        }`}
      >
        {renderContent(message.content)}
      </div>
    </div>
  );
};

export default ChatMessage;