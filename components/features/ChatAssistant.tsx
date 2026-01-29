import React from 'react';
import { Send, User, Bot, Sparkles, Trash2, Mic, Volume1, Volume2, Loader2 } from 'lucide-react';
import { Button, Input } from '../ui/Common';
import { ChatMessage, Land, MarketCommodity } from '../../types';
import { useLocalization } from '../../contexts/LocalizationContext';
import { useTTS } from '../../hooks/useTTS';

interface ChatAssistantProps {
  lands: Land[];
  marketData: MarketCommodity[];
}

// Helper to generate proactive, contextual prompts
const generateContextualPrompts = (lands: Land[], marketData: MarketCommodity[]): string[] => {
  const prompts = new Set<string>();

  // Suggestion for land with lowest health score
  const lowHealthLand = [...lands].sort((a, b) => a.healthScore - b.healthScore)[0];
  if (lowHealthLand && lowHealthLand.healthScore < 70) {
    prompts.add(`How to improve health for ${lowHealthLand.name}?`);
  }

  // Suggestion for pest alerts
  const pestAlertLand = lands.find(l => l.pestAlertLevel !== 'none');
  if (pestAlertLand) {
    prompts.add(`Pest control for ${pestAlertLand.crop} in ${pestAlertLand.name}`);
  }

  // Suggestion for top gaining commodity
  const topGainer = [...marketData].sort((a, b) => b.priceChange - a.priceChange)[0];
  if (topGainer && topGainer.priceChange > 5) {
    prompts.add(`Should I sell ${topGainer.commodity.split('(')[0].trim()} now?`);
  }

  return Array.from(prompts).slice(0, 3); // Return up to 3 unique suggestions
};


export const ChatAssistant: React.FC<ChatAssistantProps> = ({ lands, marketData }) => {
  const { language } = useLocalization();
  const [messages, setMessages] = React.useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('krishi_chat_history');
      return saved ? JSON.parse(saved) : [{ id: '1', sender: 'ai', text: 'Namaste! I am Krishi Sakhi. Ask me about weather, crop prices, or government schemes.', timestamp: Date.now() }];
    } catch (e) {
      console.error("Failed to parse chat history:", e);
      return [{ id: '1', sender: 'ai', text: 'Namaste! I am Krishi Sakhi. Ask me about weather, crop prices, or government schemes.', timestamp: Date.now() }];
    }
  });

  const [input, setInput] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);
  const [isListening, setIsListening] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { speak, stop, status, activeId } = useTTS();

  // Save history to localStorage whenever messages change
  React.useEffect(() => {
    // Avoid saving the initial default message if history was empty to prevent overwriting on first load.
    if (messages.length > 1 || (messages.length === 1 && messages[0].id !== '1')) {
       localStorage.setItem('krishi_chat_history', JSON.stringify(messages));
    }
  }, [messages]);

  // Auto-scroll to bottom
  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    
    // Stop any ongoing speech when user sends a new message
    if (status === 'playing') {
      stop();
    }

    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI Response
    setTimeout(() => {
      const aiResponseText = generateMockResponse(userMsg.text);
      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'ai', text: aiResponseText, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
      // Auto-play the new AI response
      speak(aiResponseText, aiMsg.id);
    }, 1500);
  };

  const handleVoiceInput = () => {
    setIsListening(true);
    // Mock voice recognition
    setTimeout(() => {
      setInput(`Mock voice input [${language.toUpperCase()}]: How do I treat nitrogen deficiency in my Paddy crop?`);
      setIsListening(false);
    }, 3000);
  };

  const generateMockResponse = (query: string): string => {
    const q = query.toLowerCase();
    if (q.includes('price')) return "Today's rice price in Palakkad mandi is ₹2,250/quintal, which is ₹50 higher than yesterday.";
    if (q.includes('weather')) return "It is expected to rain lightly tomorrow afternoon (3mm). Wind speed 12 km/h.";
    if (q.includes('scheme') || q.includes('subsidy')) return "You might be eligible for the PM-Kisan Samman Nidhi. Have you registered your land details?";
    if (q.includes('pest') || q.includes('disease')) return "Based on recent reports, look out for Leaf Miner in coconut trees. Use neem oil spray as a preventive measure.";
    if (q.includes('improve health for')) return "For River Plot (Banana), the low health score is due to a potassium deficiency. I recommend applying 250g of Muriate of Potash (MOP) per plant.";
    if (q.includes('sell paddy') || q.includes('sell rice')) return "Paddy prices are currently rising. It is a good time to sell. The recommended price in your area is ₹2,400 - ₹2,550 per quintal for premium quality.";
    if (q.includes('nitrogen deficiency')) return "For Nitrogen deficiency in Paddy, apply Urea (46% N) at a rate of 25-30 Kg per acre during the tillering stage. Ensure the field is moist but not flooded before application for best results.";
    return "I can help with crop health, market prices, and farming advice. Could you please provide more details?";
  };

  const handleClearHistory = () => {
    stop();
    // Use a unique ID for the "cleared" message to ensure it's saved by the useEffect hook.
    setMessages([{ id: `cleared-${Date.now()}`, sender: 'ai', text: 'History cleared. How can I help you today?', timestamp: Date.now() }]);
    // The useEffect hook will handle overwriting the localStorage.
  };

  const genericPrompts = ["Rice Market Price", "Weather Forecast", "Fertilizer Schedule"];
  const contextualPrompts = generateContextualPrompts(lands, marketData);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden">
       <div className="p-4 bg-soft border-b border-green-100 flex items-center justify-between">
         <div className="flex items-center gap-2">
           <div className="p-2 bg-ai/10 rounded-full">
              <Sparkles size={20} className="text-ai" />
           </div>
           <div>
              <h3 className="font-bold text-gray-800">Krishi Assistant</h3>
              <p className="text-xs text-green-600 flex items-center gap-1">
                 <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Online
              </p>
           </div>
         </div>
         <Button variant="ghost" size="sm" onClick={handleClearHistory} title="Clear chat history">
           <Trash2 size={16} className="text-gray-500" />
         </Button>
       </div>

       <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50" ref={scrollRef}>
          {messages.map((msg) => {
            const isThisMsgActive = activeId === msg.id;
            return (
              <div key={msg.id} className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'ai' ? 'bg-ai text-white' : 'bg-primary text-white'}`}>
                    {msg.sender === 'ai' ? <Bot size={16} /> : <User size={16} />}
                 </div>
                 <div className={`relative group max-w-[80%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                   msg.sender === 'user' 
                     ? 'bg-primary text-white rounded-tr-none' 
                     : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                 }`}>
                   {msg.text}

                   {msg.sender === 'ai' && (
                     <button 
                       onClick={() => (status === 'playing' && isThisMsgActive) ? stop() : speak(msg.text, msg.id)}
                       className="absolute -bottom-3 -right-3 p-1.5 bg-white rounded-full shadow-md border border-gray-100 text-gray-500 hover:text-primary hover:bg-soft transition-all opacity-0 group-hover:opacity-100"
                       title={ (status === 'playing' && isThisMsgActive) ? "Stop" : "Read aloud"}
                     >
                       {status === 'loading' && isThisMsgActive ? <Loader2 size={16} className="animate-spin" /> :
                        status === 'playing' && isThisMsgActive ? <Volume2 size={16} className="text-primary"/> :
                        <Volume1 size={16} />}
                     </button>
                   )}
                 </div>
              </div>
            );
          })}
          {isTyping && (
             <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-ai text-white flex items-center justify-center shrink-0"><Bot size={16} /></div>
                <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                </div>
             </div>
          )}
       </div>

       <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex gap-2 mb-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
             {contextualPrompts.map(p => (
               <button 
                 key={p} 
                 onClick={() => setInput(p)}
                 className="whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 bg-ai/10 text-ai text-xs font-medium rounded-full border border-ai/20 hover:bg-ai/20 transition-colors"
               >
                 <Sparkles size={12} /> {p}
               </button>
             ))}
             {genericPrompts.map(p => (
               <button 
                 key={p} 
                 onClick={() => setInput(p)}
                 className="whitespace-nowrap px-3 py-1.5 bg-soft text-primary text-xs font-medium rounded-full border border-green-100 hover:bg-green-100 transition-colors"
               >
                 {p}
               </button>
             ))}
          </div>
          <div className="flex gap-2">
             <Input 
               className="flex-1"
               placeholder={isListening ? "Listening..." : "Type your question..."}
               value={input}
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleSend()}
               disabled={isListening}
             />
             <Button
                variant="ghost"
                onClick={handleVoiceInput}
                disabled={isListening}
                className={`w-12 h-12 p-0 flex items-center justify-center rounded-xl transition-all ${isListening ? 'bg-red-100 text-red-600 animate-pulse-red' : 'bg-gray-100 text-gray-600'}`}
                title="Use Voice Input"
              >
                <Mic size={20} />
              </Button>
             <Button onClick={handleSend} disabled={!input.trim() || isListening} className="rounded-xl w-12 h-12 p-0 flex items-center justify-center">
                <Send size={20} />
             </Button>
          </div>
       </div>
    </div>
  );
};