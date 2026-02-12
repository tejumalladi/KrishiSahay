
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Info, MapPin, Camera, X, BrainCircuit, Zap, Mic, MicOff, Volume2, Trash2, ArrowLeft, Languages, Bug, CheckCircle2, ChevronRight, Image as ImageIcon, PenTool } from 'lucide-react';
import { Message, UserData } from '../types';
import { geminiService, decodeBase64, decodeAudioData } from '../services/geminiService';

interface ChatInterfaceProps {
  initialPrompt?: string;
  onClearPrompt: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ initialPrompt, onClearPrompt }) => {
  const [userData, setUserData] = useState<UserData | null>(null);
  
  const getInitialMessage = (lang: string) => {
    switch(lang) {
      case 'Telugu': return "నమస్తే! నేను మీ కృషిసహాయ్ AI అసిస్టెంట్‌ని. నేను మీకు ఎలా సహాయం చేయగలను?";
      case 'Hindi': return "नमस्ते! मैं आपका कृषि सहाय AI सहायक हूँ। मैं आपकी कैसे मदद कर सकता हूँ?";
      default: return "Namaste! I am your KrishiSahay AI assistant. How can I help you today?";
    }
  };

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isThinkingMode, setIsThinkingMode] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | undefined>();
  
  // Guided Diagnosis State
  const [diagnosisStep, setDiagnosisStep] = useState<0 | 1 | 2>(0);
  const [diagSymptom, setDiagSymptom] = useState('');
  const [diagOtherDetails, setDiagOtherDetails] = useState('');

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const diagTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('krishi_user');
    if (saved) {
      const data = JSON.parse(saved);
      setUserData(data);
      setMessages([{
        id: '1',
        role: 'assistant',
        content: getInitialMessage(data.language),
        timestamp: new Date()
      }]);
    }
  }, []);

  useEffect(() => {
    if (initialPrompt && userData) {
      if (initialPrompt === 'GUIDED_PEST_DIAGNOSIS') {
        setDiagnosisStep(1);
        onClearPrompt();
      } else {
        handleSend(initialPrompt);
        onClearPrompt();
      }
    }
  }, [initialPrompt, userData]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isTranscribing]);

  useEffect(() => {
    // Separate focus logic to avoid re-running on every change
    if (diagnosisStep === 1) {
      const timer = setTimeout(() => {
        diagTextareaRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [diagnosisStep]);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.log("Location access denied")
      );
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const stopCurrentAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {}
      audioSourceRef.current = null;
    }
    setIsSpeaking(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType });
        await processAudioForTranscription(audioBlob, recorder.mimeType);
        stream.getTracks().forEach(track => track.stop());
      };
      recorder.start();
      setIsListening(true);
    } catch (err) {
      alert("Microphone access is needed for voice input.");
    }
  };

  const toggleListening = () => {
    stopCurrentAudio();
    if (isListening) {
      mediaRecorderRef.current?.stop();
      setIsListening(false);
    } else {
      startRecording();
    }
  };

  const processAudioForTranscription = async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        const transcription = await geminiService.transcribeAudio(base64Audio, mimeType);
        if (transcription) {
          setInput(transcription);
          handleSend(transcription);
        }
      };
    } catch (error) {
      console.error("Transcription failed", error);
    } finally {
      setIsTranscribing(false);
    }
  };

  const playResponseAudio = async (text: string) => {
    stopCurrentAudio();
    setIsSpeaking(true);
    try {
      const base64Audio = await geminiService.generateSpeech(text, userData?.language || 'English');
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') await ctx.resume();
        const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        audioSourceRef.current = source;
        source.onended = () => { if (audioSourceRef.current === source) setIsSpeaking(false); };
        source.start(0);
      } else {
        setIsSpeaking(false);
      }
    } catch (error) {
      setIsSpeaking(false);
    }
  };

  const handleSend = async (text?: string, forceImage?: string) => {
    const query = (text || input).trim();
    const currentImage = forceImage || selectedImage;
    if ((!query && !currentImage) || isLoading || !userData) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date(),
      image: currentImage || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const response = await geminiService.generateResponse({
        query: userMessage.content,
        userData,
        location,
        image: currentImage || undefined,
        isThinking: isThinkingMode
      });
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text,
        timestamp: new Date(),
        groundingUrls: response.urls
      };
      setMessages(prev => [...prev, assistantMessage]);

      if (response.text.length < 500) {
        playResponseAudio(response.text);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const startFinalDiagnosis = (imgBase64: string) => {
    const finalPrompt = `I need a pest diagnosis for my ${userData?.crop || 'crop'}. 
Main symptom identified: ${diagSymptom || 'Not specified'}. 
Detailed user observations: ${diagOtherDetails || 'None provided'}.
Please provide an expert analysis and specific control measures.`;
    
    setDiagnosisStep(0);
    setDiagSymptom('');
    setDiagOtherDetails('');
    handleSend(finalPrompt, imgBase64);
  };

  const renderDiagnosisWizard = () => {
    if (diagnosisStep === 0) return null;

    return (
      <div className="mx-4 mb-4 bg-white border border-slate-100 rounded-[2rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-500 z-30">
        <div className="bg-blue-900 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bug className="w-5 h-5 text-green-400" />
            <h4 className="font-black text-xs uppercase tracking-widest">Pest & Health Diagnosis</h4>
          </div>
          <button onClick={() => setDiagnosisStep(0)} className="p-1 hover:bg-white/10 rounded-full">
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <div className="p-6">
          <div className="flex items-center gap-1.5 mb-6">
            {[1, 2].map(i => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${diagnosisStep >= i ? 'w-8 bg-green-500' : 'w-2 bg-slate-100'}`}></div>
            ))}
          </div>

          {diagnosisStep === 1 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h5 className="font-black text-blue-900 text-lg">Tell us about the symptoms</h5>
              
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'Leaf Spots', icon: '🍂' },
                  { id: 'Holes in Leaves', icon: '🐛' },
                  { id: 'Yellowing', icon: '⚠️' },
                  { id: 'Wilting', icon: '🥀' },
                  { id: 'Insects present', icon: '🐜' },
                  { id: 'Stunted Growth', icon: '📉' }
                ].map(s => (
                  <button 
                    key={s.id}
                    onClick={() => setDiagSymptom(s.id)}
                    className={`p-3 border rounded-2xl font-bold transition-all text-[11px] flex items-center gap-2 ${
                      diagSymptom === s.id 
                      ? 'bg-blue-50 border-blue-900 text-blue-900 shadow-sm' 
                      : 'border-slate-100 text-slate-500 bg-slate-50'
                    }`}
                  >
                    <span>{s.icon}</span>
                    {s.id}
                  </button>
                ))}
              </div>

              <div className="pt-2 space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Other problems or details?</label>
                <div className="relative">
                  <textarea 
                    ref={diagTextareaRef}
                    value={diagOtherDetails}
                    onChange={(e) => setDiagOtherDetails(e.target.value)}
                    placeholder="Type details about the problem here..." 
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm min-h-[120px] outline-none focus:ring-2 focus:ring-blue-500/10 focus:bg-white transition-all resize-none placeholder:text-slate-300 z-50 relative"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button 
                  onClick={() => setDiagnosisStep(2)}
                  disabled={!diagSymptom && !diagOtherDetails.trim()}
                  className="w-full bg-blue-900 text-white py-4 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all disabled:opacity-50"
                >
                  Next: Add Photo
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => startFinalDiagnosis('')}
                  disabled={!diagSymptom && !diagOtherDetails.trim()}
                  className="w-full py-3 text-slate-400 font-bold text-[10px] uppercase tracking-widest border border-dashed border-slate-200 rounded-2xl hover:bg-slate-50 transition-all disabled:opacity-30"
                >
                  Analyze Text Only
                </button>
              </div>
            </div>
          )}

          {diagnosisStep === 2 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300 text-center">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-2">
                <Camera className="w-10 h-10 text-green-600" />
              </div>
              <h5 className="font-black text-blue-900 text-lg">Take a clear photo</h5>
              <p className="text-xs text-slate-400 font-medium px-4">Showing the pest or leaf damage directly helps the AI provide much better advice.</p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-blue-900 text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all"
                >
                  <ImageIcon className="w-5 h-5" />
                  Select / Capture Photo
                </button>
                <button 
                  onClick={() => startFinalDiagnosis('')}
                  className="py-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest"
                >
                  Skip and Use Text Only
                </button>
                <button 
                  onClick={() => setDiagnosisStep(1)}
                  className="py-1 text-slate-300 font-bold text-[9px] uppercase tracking-widest"
                >
                  Go Back to Symptoms
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-white h-full relative">
      {/* Mobile Chat Header */}
      <div className="bg-white border-b border-slate-100 p-4 safe-top flex items-center justify-between sticky top-0 z-40 app-shadow">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-50 rounded-2xl flex items-center justify-center">
            <Bot className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="font-black text-blue-900 text-sm">Krishi Expert</h3>
            <div className="flex items-center text-[9px] font-black uppercase text-green-500 tracking-widest">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
              {userData?.language} Mode
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
           <button 
              onClick={() => { if(confirm("Clear history?")) setMessages([{ id: '1', role: 'assistant', content: getInitialMessage(userData?.language || 'English'), timestamp: new Date() }]); }}
              className="p-2 text-slate-300 active:scale-90"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsThinkingMode(!isThinkingMode)}
              className={`p-2 rounded-xl transition-all ${isThinkingMode ? 'bg-green-100 text-green-600' : 'bg-slate-50 text-slate-400'}`}
            >
              <BrainCircuit className="w-5 h-5" />
            </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-slate-50/30">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[90%] p-4 rounded-[1.5rem] text-sm leading-relaxed shadow-sm border relative group ${
              msg.role === 'user' 
                ? 'bg-blue-900 text-white border-blue-800 rounded-tr-none' 
                : 'bg-white text-slate-800 border-slate-100 rounded-tl-none'
            }`}>
              {msg.image && <img src={msg.image} className="w-full h-auto rounded-xl mb-3 border border-white/20 shadow-md" />}
              <div className="font-semibold whitespace-pre-wrap">{msg.content}</div>
              
              {msg.role === 'assistant' && (
                <button 
                  onClick={() => playResponseAudio(msg.content)}
                  className={`absolute -right-10 top-2 p-2 rounded-full bg-white border text-slate-400 opacity-0 group-hover:opacity-100 transition-all ${isSpeaking ? 'opacity-100 text-green-600' : ''}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}

              {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5">
                    {msg.groundingUrls.slice(0, 3).map((url, i) => (
                      <a key={i} href={url.uri} target="_blank" className="text-[10px] bg-slate-50 border px-2 py-1 rounded-lg text-blue-900 font-bold max-w-full truncate hover:bg-blue-50">
                        {url.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {(isLoading || isTranscribing) && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2 border border-slate-100">
              <Loader2 className="w-4 h-4 text-green-600 animate-spin" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">
                {isTranscribing ? "Listening..." : "Thinking..."}
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Diagnosis Wizard Overlay */}
      {renderDiagnosisWizard()}

      {/* Input Bar */}
      <div className="p-4 pt-2 bg-white border-t border-slate-100">
        {selectedImage && (
          <div className="mb-2 relative inline-block">
            <img src={selectedImage} className="w-16 h-16 object-cover rounded-xl border-2 border-white shadow-lg" />
            <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><X className="w-3 h-3" /></button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-slate-50 text-slate-500 rounded-2xl active:bg-blue-50 transition-all"
          >
            <Camera className="w-6 h-6" />
          </button>
          <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={(e) => {
            const file = e.target.files?.[0];
            if(file) {
              const reader = new FileReader();
              reader.onloadend = () => {
                const b64 = reader.result as string;
                if (diagnosisStep === 2) {
                  startFinalDiagnosis(b64);
                } else {
                  setSelectedImage(b64);
                }
              };
              reader.readAsDataURL(file);
            }
          }} />
          
          <div className="flex-1 relative flex items-center">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isListening ? "I'm listening..." : (diagnosisStep > 0 ? "Wizard mode..." : `Ask in ${userData?.language}...`)}
              className={`w-full py-3.5 pl-4 pr-12 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-semibold outline-none focus:ring-2 focus:ring-green-500/20 focus:bg-white transition-all ${isListening ? 'bg-red-50 border-red-100 text-red-900 ring-2 ring-red-50 shadow-inner' : ''}`}
            />
            <button 
              onClick={toggleListening}
              className={`absolute right-2 p-2 rounded-xl transition-all ${isListening ? 'text-red-500' : 'text-slate-400'}`}
            >
              {isListening ? <MicOff className="w-5 h-5 animate-pulse" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>

          <button 
            onClick={() => handleSend()}
            disabled={isLoading || isTranscribing || (!input.trim() && !selectedImage) || diagnosisStep > 0}
            className="p-3.5 bg-blue-900 text-white rounded-2xl shadow-lg active:scale-95 disabled:opacity-20 transition-all"
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
