
import React, { useState, useEffect, useRef } from 'react';
import { 
  PlusCircle, 
  History, 
  LayoutDashboard, 
  ChevronLeft, 
  Rocket, 
  Scale, 
  BarChart3, 
  DollarSign,
  Trash2,
  Clock,
  Zap,
  Settings,
  Info,
  ShieldCheck,
  Cpu,
  AlertCircle,
  Tag,
  Briefcase,
  Share2,
  TrendingUp,
  Camera,
  X,
  FlipHorizontal,
  Eye
} from 'lucide-react';
import { AppView, BusinessAnalysis, UsageLimit } from './types';
import { analyzeBusinessIdea } from './services/geminiService';
import AccordionItem from './components/BusinessAccordion';

const DAILY_LIMIT = 6;
const IMAGE_DAILY_LIMIT = 1;

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  // Form Fill Tech State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formCapital, setFormCapital] = useState('');
  const [formDetails, setFormDetails] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<BusinessAnalysis[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<BusinessAnalysis | null>(null);
  const [usage, setUsage] = useState<UsageLimit>({ count: 0, imageCount: 0, date: new Date().toDateString() });

  // Camera State
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Initialize data from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem('hollax_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedUsage = localStorage.getItem('hollax_usage');
    const today = new Date().toDateString();
    
    if (savedUsage) {
      const parsedUsage: UsageLimit = JSON.parse(savedUsage);
      if (parsedUsage.date === today) {
        setUsage(parsedUsage);
      } else {
        const newUsage = { count: 0, imageCount: 0, date: today };
        setUsage(newUsage);
        localStorage.setItem('hollax_usage', JSON.stringify(newUsage));
      }
    } else {
      const newUsage = { count: 0, imageCount: 0, date: today };
      setUsage(newUsage);
      localStorage.setItem('hollax_usage', JSON.stringify(newUsage));
    }
  }, []);

  const saveToHistory = (analysis: BusinessAnalysis) => {
    const updated = [analysis, ...history];
    setHistory(updated);
    localStorage.setItem('hollax_history', JSON.stringify(updated));
  };

  const updateUsage = (isImage: boolean = false) => {
    const newUsage = { 
      ...usage, 
      count: usage.count + 1,
      imageCount: isImage ? usage.imageCount + 1 : usage.imageCount
    };
    setUsage(newUsage);
    localStorage.setItem('hollax_usage', JSON.stringify(newUsage));
  };

  const handleAnalyze = async () => {
    if (!formName.trim() || !formDetails.trim()) return;

    if (usage.count >= DAILY_LIMIT) {
      alert(`Daily limit reached (${DAILY_LIMIT}/day). Please come back tomorrow!`);
      return;
    }

    setIsLoading(true);
    try {
      const result = await analyzeBusinessIdea({
        name: formName,
        category: formCategory,
        capital: formCapital,
        details: formDetails,
        image: capturedImage || undefined
      });
      saveToHistory(result);
      updateUsage(!!capturedImage);
      setSelectedAnalysis(result);
      setCurrentView(AppView.DETAIL);
      
      // Reset form
      setFormName('');
      setFormCategory('');
      setFormCapital('');
      setFormDetails('');
      setCapturedImage(null);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Analysis failed. System overflow. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteFromHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('hollax_history', JSON.stringify(updated));
  };

  const clearMemory = () => {
    if (window.confirm("Format neural cache? This will purge all saved analyses and reset daily usage.")) {
      localStorage.removeItem('hollax_history');
      localStorage.removeItem('hollax_usage');
      setHistory([]);
      const freshUsage = { count: 0, imageCount: 0, date: new Date().toDateString() };
      setUsage(freshUsage);
      setCurrentView(AppView.DASHBOARD);
    }
  };

  const startCamera = async () => {
    if (usage.imageCount >= IMAGE_DAILY_LIMIT) {
      alert("Visual Audit limit reached (1/day). Strategy requires focus.");
      return;
    }
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
      setIsCameraActive(false);
      alert("Camera access required for Visual Audit.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleShare = () => {
    if (!selectedAnalysis) return;
    const shareText = `Business Analysis: ${selectedAnalysis.title}\nScore: ${selectedAnalysis.strategicScore}/100\nSentiment: ${selectedAnalysis.marketSentiment}\n\nGenerated by HOLLAxPRIME`;
    if (navigator.share) {
      navigator.share({ title: selectedAnalysis.title, text: shareText, url: window.location.href }).catch(console.error);
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Analysis copied to clipboard!');
    }
  };

  const renderDashboard = () => (
    <div className="flex flex-col gap-6 p-6 animate-fadeIn pb-32">
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-cyan-600 to-emerald-500 rounded-2xl p-6 shadow-xl shadow-cyan-900/20">
        <div className="absolute -right-4 -top-4 opacity-10">
          <Zap size={120} />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-white glow-text-cyan flex items-center gap-2">
          HOLLAxPRIME
          <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 animate-pulse shadow-[0_0_8px_#facc15]"></span>
        </h2>
        <p className="text-cyan-50 text-sm opacity-90">Deep AI analysis for business strategy and legal compliance.</p>
        
        <div className="mt-6 flex items-center justify-between">
          <button 
            onClick={() => setCurrentView(AppView.ANALYZE)}
            className="bg-yellow-300 text-slate-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-yellow-200 transition-all glow-yellow active:scale-95 shadow-lg"
          >
            <PlusCircle size={20} />
            Launch Lab
          </button>
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-cyan-100/60 mb-1">Bandwidth</div>
            <div className="flex items-center gap-1 justify-end">
              {[...Array(DAILY_LIMIT)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-2 h-2 rounded-full border border-white/20 ${i < usage.count ? 'bg-yellow-300 shadow-[0_0_5px_#fde047]' : 'bg-white/10'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/40 border border-slate-700/50 p-4 rounded-xl backdrop-blur-sm">
          <div className="text-cyan-400 mb-2"><History size={24} /></div>
          <div className="text-2xl font-bold text-white">{history.length}</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-wider font-bold">Memory Cache</div>
        </div>
        <div className="bg-slate-800/40 border border-slate-700/50 p-4 rounded-xl backdrop-blur-sm">
          <div className="text-emerald-400 mb-2"><Eye size={24} /></div>
          <div className="text-2xl font-bold text-white">{IMAGE_DAILY_LIMIT - usage.imageCount}</div>
          <div className="text-slate-400 text-[10px] uppercase tracking-wider font-bold">Visual Audits</div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-slate-500 text-[10px] uppercase tracking-[0.2em]">Recent Insights</h3>
          {history.length > 0 && (
            <button onClick={() => setCurrentView(AppView.HISTORY)} className="text-[10px] text-cyan-500 font-bold uppercase tracking-wider">See All</button>
          )}
        </div>
        {history.slice(0, 3).map((item) => (
          <div 
            key={item.id}
            onClick={() => {
              setSelectedAnalysis(item);
              setCurrentView(AppView.DETAIL);
            }}
            className="bg-slate-800/20 border border-slate-800 p-4 rounded-xl flex items-center justify-between hover:border-cyan-500/30 transition-all active:bg-slate-800/40"
          >
            <div className="flex-1">
              <div className="font-medium text-slate-100 text-sm flex items-center gap-2">
                {item.title}
                {item.imageUrl && <Camera size={12} className="text-emerald-400" />}
              </div>
              <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                <Clock size={10} />
                {new Date(item.timestamp).toLocaleDateString()}
              </div>
            </div>
            <div className="text-cyan-500">
              <ChevronLeft className="rotate-180" size={18} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAnalyze = () => (
    <div className="flex flex-col h-[calc(100vh-140px)] p-6 gap-5 pb-32 overflow-y-auto custom-scrollbar">
      <div className="flex items-center gap-4">
        <button onClick={() => setCurrentView(AppView.DASHBOARD)} className="p-2 bg-slate-800 rounded-lg text-slate-300 active:scale-90">
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-white">Concept Lab <span className="text-yellow-400 text-xs ml-1 font-mono uppercase tracking-widest">PRIME</span></h2>
      </div>
      
      <div className="space-y-4">
        {/* Form Fill Tech Inputs */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 focus-within:border-blue-500/50 transition-colors">
          <label className="text-[9px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2 mb-2">
            <Briefcase size={12} /> Business Name
          </label>
          <input 
            type="text"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="E.g. Lunar Logistic Solutions"
            className="w-full bg-transparent focus:outline-none text-slate-200 text-sm placeholder:text-slate-700"
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 focus-within:border-emerald-500/50 transition-colors">
          <label className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-2">
            <Tag size={12} /> Category
          </label>
          <input 
            type="text"
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value)}
            placeholder="E.g. Fintech, SaaS, Retail"
            className="w-full bg-transparent focus:outline-none text-slate-200 text-sm placeholder:text-slate-700"
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 focus-within:border-yellow-500/50 transition-colors">
          <label className="text-[9px] font-bold text-yellow-500 uppercase tracking-widest flex items-center gap-2 mb-2">
            <DollarSign size={12} /> Capital Investment
          </label>
          <input 
            type="text"
            value={formCapital}
            onChange={(e) => setFormCapital(e.target.value)}
            placeholder="E.g. $50k Seed, $0 Bootstrapped"
            className="w-full bg-transparent focus:outline-none text-slate-200 text-sm placeholder:text-slate-700"
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 min-h-[120px] flex flex-col focus-within:border-cyan-500/50 transition-colors shadow-inner relative">
          <div className="flex justify-between items-center mb-3">
            <label className="text-[9px] font-bold text-cyan-500 uppercase tracking-widest flex items-center gap-2">
              <Zap size={12} /> Strategy Details
            </label>
            <span className="text-[10px] text-slate-600 font-mono">{formDetails.length} / 1000</span>
          </div>
          <textarea
            value={formDetails}
            onChange={(e) => setFormDetails(e.target.value)}
            placeholder="Explain the logic, target market, and execution plan..."
            className="flex-1 bg-transparent resize-none focus:outline-none text-slate-200 placeholder:text-slate-700 leading-relaxed text-sm"
          />
        </div>

        {/* Visual Audit Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Visual Audit (1/day)</label>
            {capturedImage && (
              <button onClick={() => setCapturedImage(null)} className="text-[9px] text-red-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <Trash2 size={10} /> Discard
              </button>
            )}
          </div>
          
          {!capturedImage ? (
            <button
              onClick={startCamera}
              disabled={usage.imageCount >= IMAGE_DAILY_LIMIT}
              className={`w-full py-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all ${
                usage.imageCount >= IMAGE_DAILY_LIMIT 
                ? 'border-slate-800 text-slate-700' 
                : 'border-slate-800 text-slate-500 hover:border-emerald-500/30 hover:text-emerald-400 active:bg-emerald-500/5'
              }`}
            >
              <Camera size={24} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Capture Physical Context</span>
            </button>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-emerald-500/30 glow-cyan">
              <img src={capturedImage} alt="Audit Context" className="w-full h-32 object-cover opacity-60" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-3">
                <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck size={12} /> Context Synchronized
                </div>
              </div>
            </div>
          )}
        </div>
        
        <button
          onClick={handleAnalyze}
          disabled={isLoading || !formName.trim() || !formDetails.trim()}
          className={`w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${
            isLoading || !formName.trim() || !formDetails.trim()
            ? 'bg-slate-800 text-slate-600' 
            : 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white glow-cyan active:scale-[0.98]'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-white/20 border-t-yellow-300 rounded-full animate-spin" />
              <span className="text-yellow-300 glow-text-yellow animate-pulse uppercase tracking-widest">Synthesizing</span>
            </div>
          ) : (
            <>
              <Zap size={20} className="text-yellow-300" />
              <span>Execute Strategic Probe</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  const renderCamera = () => (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-fadeIn">
      <div className="p-6 flex items-center justify-between bg-slate-950/50 backdrop-blur-md">
        <h3 className="text-xs font-bold text-white uppercase tracking-[0.3em]">Optical Sensor Prime</h3>
        <button onClick={stopCamera} className="p-2 text-slate-400 hover:text-white"><X size={24} /></button>
      </div>
      <div className="flex-1 relative overflow-hidden bg-slate-900">
        <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 pointer-events-none border-[40px] border-black/30">
          <div className="w-full h-full border border-cyan-500/20 flex items-center justify-center">
             <div className="w-10 h-10 border-t-2 border-l-2 border-yellow-300 -mt-20 -ml-20"></div>
             <div className="w-10 h-10 border-t-2 border-r-2 border-yellow-300 -mt-20 -mr-20"></div>
             <div className="w-10 h-10 border-b-2 border-l-2 border-yellow-300 -mb-20 -ml-20"></div>
             <div className="w-10 h-10 border-b-2 border-r-2 border-yellow-300 -mb-20 -mr-20"></div>
          </div>
        </div>
      </div>
      <div className="p-10 bg-slate-950 flex items-center justify-center gap-10">
        <button 
          onClick={capturePhoto}
          className="w-20 h-20 rounded-full bg-white flex items-center justify-center border-4 border-slate-800 shadow-[0_0_20px_rgba(255,255,255,0.3)] active:scale-90 transition-transform"
        >
          <div className="w-16 h-16 rounded-full border-2 border-slate-900 bg-gradient-to-tr from-cyan-500 to-emerald-500" />
        </button>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );

  const renderHistory = () => (
    <div className="flex flex-col h-[calc(100vh-140px)] p-6 gap-6">
       <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Memory Vault</h2>
        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 font-bold uppercase tracking-wider">{history.length} Saved</span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pb-32">
        {history.map((item) => (
          <div 
            key={item.id}
            onClick={() => {
              setSelectedAnalysis(item);
              setCurrentView(AppView.DETAIL);
            }}
            className="bg-slate-800/20 border border-slate-800 p-5 rounded-2xl flex items-center justify-between group hover:border-cyan-500/30 transition-all active:bg-slate-800/30"
          >
            <div className="flex-1 pr-4">
              <div className="font-bold text-slate-100 group-hover:text-cyan-400 transition-colors text-sm flex items-center gap-2">
                {item.title}
                {item.imageUrl && <Camera size={10} className="text-emerald-500" />}
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-1 mt-1 font-light italic">{item.summary}</p>
              <div className="mt-3 flex gap-2">
                <span className="text-[9px] text-slate-500 flex items-center gap-1 font-mono">
                  <Clock size={10} />
                  {new Date(item.timestamp).toLocaleDateString()}
                </span>
              </div>
            </div>
            <button 
              onClick={(e) => deleteFromHistory(item.id, e)}
              className="p-3 text-slate-700 hover:text-red-400 transition-colors active:scale-90"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderDetail = () => {
    if (!selectedAnalysis) return null;
    return (
      <div className="flex flex-col h-[calc(100vh-70px)] bg-slate-950">
        <div className="p-6 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button onClick={() => setCurrentView(AppView.HISTORY)} className="p-2 bg-slate-800/50 rounded-lg text-slate-300 active:scale-90">
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-lg font-bold text-white truncate glow-text-cyan">{selectedAnalysis.title}</h2>
            </div>
            <button onClick={handleShare} className="p-2 text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors">
              <Share2 size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
             <div className="bg-slate-900 border border-slate-800 p-2 rounded-xl flex items-center justify-between">
                <div className="text-[8px] uppercase text-slate-500 font-bold">Strategic Score</div>
                <div className={`text-sm font-black ${selectedAnalysis.strategicScore >= 80 ? 'text-emerald-400' : selectedAnalysis.strategicScore >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {selectedAnalysis.strategicScore}%
                </div>
             </div>
             <div className="bg-slate-900 border border-slate-800 p-2 rounded-xl flex items-center justify-between">
                <div className="text-[8px] uppercase text-slate-500 font-bold">Sentiment</div>
                <div className={`text-sm font-black flex items-center gap-1 ${selectedAnalysis.marketSentiment === 'Bullish' ? 'text-emerald-400' : selectedAnalysis.marketSentiment === 'Bearish' ? 'text-red-400' : 'text-slate-400'}`}>
                  {selectedAnalysis.marketSentiment}
                </div>
             </div>
          </div>

          {selectedAnalysis.imageUrl && (
            <div className="mb-4 rounded-xl overflow-hidden border border-emerald-500/20">
              <img src={selectedAnalysis.imageUrl} className="w-full h-24 object-cover opacity-50 grayscale hover:grayscale-0 transition-all duration-500 cursor-zoom-in" alt="Visual Audit" />
            </div>
          )}

          <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl">
             <p className="text-xs text-emerald-400 italic">"{selectedAnalysis.summary}"</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-1 pb-32">
          <AccordionItem title="Strategic Vector" icon={<Rocket size={20} />}>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Core Concept</h4>
                <p className="text-slate-300 leading-relaxed">{selectedAnalysis.strategy.coreConcept}</p>
              </div>
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Unfair Advantage</h4>
                <p className="text-slate-300 leading-relaxed">{selectedAnalysis.strategy.competitiveAdvantage}</p>
              </div>
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Execution Roadmap</h4>
                <ul className="space-y-2">
                  {selectedAnalysis.strategy.growthRoadmap.map((step, idx) => (
                    <li key={idx} className="flex gap-2 items-start text-slate-400">
                      <span className="text-yellow-400 font-bold shrink-0">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </AccordionItem>

          <AccordionItem title="Legal Protocol" icon={<Scale size={20} />}>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Entity Structure</h4>
                <p className="text-slate-300 font-medium">{selectedAnalysis.legal.framework}</p>
              </div>
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Compliance Directives</h4>
                <ul className="space-y-1 text-slate-400">
                  {selectedAnalysis.legal.complianceRequirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0 shadow-[0_0_5px_#10b981]"></span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Risk Buffer</h4>
                <p className="text-slate-300 leading-relaxed">{selectedAnalysis.legal.riskMitigation}</p>
              </div>
            </div>
          </AccordionItem>

          <AccordionItem title="Market Intelligence" icon={<BarChart3 size={20} />}>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Target Segments</h4>
                <p className="text-slate-300">{selectedAnalysis.market.targetAudience}</p>
              </div>
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Macro Trends</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedAnalysis.market.marketTrends.map((trend, idx) => (
                    <span key={idx} className="text-[10px] px-2 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700">{trend}</span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-1">Competitive Analysis</h4>
                <p className="text-slate-300 leading-relaxed">{selectedAnalysis.market.competitorAnalysis}</p>
              </div>
            </div>
          </AccordionItem>

          <AccordionItem title="Fiscal Projection" icon={<DollarSign size={20} />}>
            <div className="space-y-4">
              <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 shadow-inner">
                <h4 className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Zap size={12} className="text-yellow-400" /> Revenue Streams
                </h4>
                <ul className="space-y-2">
                  {selectedAnalysis.financial.revenueStreams.map((stream, idx) => (
                    <li key={idx} className="text-white text-sm flex items-center gap-2 border-b border-slate-800/50 pb-1 last:border-0">
                      <span className="text-yellow-400 text-xs">●</span>
                      {stream}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                  <h4 className="text-cyan-400 text-[9px] font-bold uppercase mb-1">Cap-Ex Need</h4>
                  <p className="text-white text-xs font-bold">{selectedAnalysis.financial.initialInvestment}</p>
                </div>
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                  <h4 className="text-cyan-400 text-[9px] font-bold uppercase mb-1">Break-Even</h4>
                  <p className="text-white text-xs font-bold">{selectedAnalysis.financial.profitabilityTimeline}</p>
                </div>
              </div>
            </div>
          </AccordionItem>
          
          <div className="p-10 text-center opacity-30 flex flex-col items-center gap-2">
             <div className="text-[8px] text-slate-700 uppercase tracking-[0.4em]">Neural Sequence Finalized</div>
             <div className="text-[9px] text-slate-500 font-mono italic">ID: {selectedAnalysis.id.split('-')[0]}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col max-w-md mx-auto relative overflow-hidden border-x border-slate-900">
      {/* Header with CF1 Scanline Animation */}
      <header className="p-4 border-b border-slate-900 flex items-center justify-between bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 overflow-hidden group">
        <div className="cf1-scanline"></div>
        <div 
          onClick={() => setCurrentView(AppView.DASHBOARD)}
          className="flex items-center gap-2 cursor-pointer active:scale-95 transition-transform z-10"
        >
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20 active-logo-cf1">
            <Zap size={16} className="text-yellow-300 fill-yellow-300" />
          </div>
          <h1 className="text-lg font-black tracking-tighter text-white">HOLLA<span className="text-cyan-400 font-light tracking-[0.2em] ml-1">PRIME</span></h1>
        </div>
        <div className="text-[7px] uppercase tracking-[0.2em] text-emerald-500 text-right leading-none font-bold z-10">
          QUICK RED TECH<br/><span className="text-slate-600">v2.1 PRIME</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(34,211,238,0.05)_0%,transparent_50%)] pointer-events-none"></div>
        {currentView === AppView.DASHBOARD && renderDashboard()}
        {currentView === AppView.ANALYZE && renderAnalyze()}
        {currentView === AppView.HISTORY && renderHistory()}
        {currentView === AppView.DETAIL && renderDetail()}
        {currentView === AppView.SETTINGS && (
          <div className="p-6 pb-32 overflow-y-auto custom-scrollbar h-full">
            <h2 className="text-xl font-bold text-white mb-6">System Config</h2>
            <div className="space-y-6">
              <section>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-1">Resource Stats</h3>
                <div className="bg-slate-800/20 border border-slate-800 rounded-2xl p-4 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Standard Queries</span>
                    <span className="text-white font-bold">{usage.count} / {DAILY_LIMIT}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Visual Audits</span>
                    <span className="text-emerald-400 font-bold">{usage.imageCount} / {IMAGE_DAILY_LIMIT}</span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 shadow-[0_0_10px_rgba(34,211,238,0.3)] transition-all duration-500" 
                      style={{ width: `${(usage.count / DAILY_LIMIT) * 100}%` }}
                    />
                  </div>
                </div>
              </section>
              <section>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-1">Memory Cache</h3>
                <button onClick={clearMemory} className="w-full bg-slate-800/20 border border-slate-800 p-4 rounded-xl flex items-center justify-between text-red-400 font-bold text-xs active:bg-red-400/10">
                  <div className="flex items-center gap-3"><Trash2 size={16} /> Purge System Cache</div>
                  <ChevronLeft className="rotate-180" size={16} />
                </button>
              </section>
              <section className="bg-slate-800/20 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-3 text-cyan-400"><ShieldCheck size={20} /><span className="text-xs font-bold uppercase tracking-widest">End-to-End Encryption Active</span></div>
                <p className="text-[10px] text-slate-500 leading-relaxed italic">HOLLAxPRIME v2.1. Designed for extreme business prototyping. All data is processed locally and via secure AI tunnels.</p>
                <div className="pt-4 border-t border-slate-800/50 flex justify-between items-center text-[8px] text-slate-600 font-bold tracking-[0.3em] uppercase">
                   Quick Red Tech Engineering
                   <div className="flex gap-2"><div className="w-1 h-1 rounded-full bg-cyan-500" /><div className="w-1 h-1 rounded-full bg-emerald-500" /><div className="w-1 h-1 rounded-full bg-yellow-400" /></div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Camera UI Overlay */}
      {isCameraActive && renderCamera()}

      {/* Mobile Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-950/95 backdrop-blur-xl border-t border-slate-900 flex justify-around items-center h-20 px-4 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        <button onClick={() => setCurrentView(AppView.DASHBOARD)} className={`flex flex-col items-center gap-1 transition-all ${currentView === AppView.DASHBOARD ? 'text-cyan-400' : 'text-slate-600'}`}>
          <LayoutDashboard size={22} className={currentView === AppView.DASHBOARD ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]' : ''} />
          <span className="text-[8px] font-bold uppercase tracking-wider">Home</span>
        </button>
        <button onClick={() => setCurrentView(AppView.HISTORY)} className={`flex flex-col items-center gap-1 transition-all ${currentView === AppView.HISTORY ? 'text-cyan-400' : 'text-slate-600'}`}>
          <History size={22} className={currentView === AppView.HISTORY ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]' : ''} />
          <span className="text-[8px] font-bold uppercase tracking-wider">Vault</span>
        </button>
        <button onClick={() => setCurrentView(AppView.ANALYZE)} className={`group p-4 bg-slate-900 rounded-2xl -mt-14 border-2 border-slate-800 transition-all hover:border-cyan-500/50 shadow-2xl ${currentView === AppView.ANALYZE ? 'bg-cyan-600 border-cyan-400' : ''}`}>
          <PlusCircle size={32} className={`transition-all ${currentView === AppView.ANALYZE ? 'text-white' : 'text-cyan-500 group-hover:scale-110'}`} />
        </button>
        <button onClick={() => setCurrentView(AppView.SETTINGS)} className={`flex flex-col items-center gap-1 transition-all ${currentView === AppView.SETTINGS ? 'text-cyan-400' : 'text-slate-600'}`}>
          <Settings size={22} className={currentView === AppView.SETTINGS ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]' : ''} />
          <span className="text-[8px] font-bold uppercase tracking-wider">Config</span>
        </button>
      </nav>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes cf1-scan { 0% { transform: translateY(-100%); } 100% { transform: translateY(400%); } }
        @keyframes active-cf1-pulse { 0%, 100% { filter: brightness(1); transform: scale(1); } 50% { filter: brightness(1.3); transform: scale(1.05); } }
        .cf1-scanline { position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.3), transparent); animation: cf1-scan 3s infinite linear; pointer-events: none; }
        .active-logo-cf1 { animation: active-cf1-pulse 2s infinite ease-in-out; }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
        .glow-text-cyan { text-shadow: 0 0 10px rgba(34, 211, 238, 0.5); }
        input:focus, textarea:focus { outline: none; }
      `}</style>
    </div>
  );
};

export default App;
