import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { UploadCloud, TrendingUp, TrendingDown, Minus, Activity, AlertTriangle, Target, BarChart2, Zap, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface AnalysisResult {
  identifiedMarket: string;
  signalDirection: 'UP' | 'DOWN' | 'SIDEWAYS';
  confidenceLevel: string;
  technicalLogic: string;
  additionalInsights: string;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const processFile = (file?: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    } else if (file) {
      setError("Please upload a valid image file.");
    }
  };

  const clearImage = () => {
    setImage(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const analyzeChart = async () => {
    if (!image) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `You are "Sharfin’s AI", a professional chart analysis assistant.
            Analyze the uploaded trading chart screenshot and provide a structured output.
            Do not give financial advice; only provide technical analysis insights. Keep tone professional and concise.`,
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              identifiedMarket: {
                type: Type.STRING,
                description: 'Name of market/asset detected, or "Unknown"',
              },
              signalDirection: {
                type: Type.STRING,
                description: 'UP, DOWN, or SIDEWAYS',
              },
              confidenceLevel: {
                type: Type.STRING,
                description: 'Percentage % (e.g., "85%")',
              },
              technicalLogic: {
                type: Type.STRING,
                description: 'Concise explanation of why the signal direction was chosen. Mention candlestick patterns, support/resistance, moving averages, RSI/MACD, or volume trends.',
              },
              additionalInsights: {
                type: Type.STRING,
                description: 'Optional notes: risk factors, false breakout chances, low volume, external events, or cautionary advice.',
              },
            },
            required: ['identifiedMarket', 'signalDirection', 'confidenceLevel', 'technicalLogic', 'additionalInsights'],
          },
        },
      });

      if (response.text) {
        const parsedResult = JSON.parse(response.text) as AnalysisResult;
        setResult(parsedResult);
      } else {
        setError("Failed to generate analysis. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSignalColor = (direction: string) => {
    switch (direction) {
      case 'UP': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'DOWN': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      default: return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    }
  };

  const getSignalIcon = (direction: string) => {
    switch (direction) {
      case 'UP': return <TrendingUp className="w-6 h-6 text-emerald-400" />;
      case 'DOWN': return <TrendingDown className="w-6 h-6 text-rose-400" />;
      default: return <Minus className="w-6 h-6 text-amber-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 font-sans selection:bg-indigo-500/30 relative overflow-hidden">
      {/* Cinematic Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[120px] pointer-events-none" />
      
      <div className="max-w-5xl mx-auto px-4 py-12 relative z-10">
        
        {/* Header */}
        <header className="text-center mb-12">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center space-x-3 mb-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)]">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              Sharfin's AI
            </h1>
          </motion.div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-lg max-w-2xl mx-auto font-light"
          >
            Professional Chart Analysis Assistant
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Upload & Image Preview */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative group"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-b from-white/10 to-transparent rounded-[2rem] blur opacity-50 group-hover:opacity-100 transition duration-500"></div>
              <div className={`relative bg-[#0a0a0a]/80 backdrop-blur-2xl border ${isDragging ? 'border-indigo-500' : 'border-white/10'} rounded-[2rem] p-2 overflow-hidden shadow-2xl transition-all duration-300`}>
                
                {!image ? (
                  <motion.div 
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`flex flex-col items-center justify-center py-20 px-6 border-2 border-dashed ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-indigo-500/50 hover:bg-white/[0.02]'} rounded-[1.5rem] cursor-pointer transition-all duration-500`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-500/20 transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                      <UploadCloud className="w-8 h-8 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
                    </div>
                    <p className="text-lg font-medium text-slate-200 mb-2 text-center group-hover:text-white transition-colors">Drop your chart here</p>
                    <p className="text-sm text-slate-500 text-center group-hover:text-slate-400 transition-colors">or click to browse files</p>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                  </motion.div>
                ) : (
                  <div className="relative rounded-[1.5rem] overflow-hidden group/img">
                    <img src={image} alt="Uploaded chart" className="w-full h-auto object-contain max-h-[400px]" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity duration-500 flex items-center justify-center backdrop-blur-sm">
                      <motion.button 
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={clearImage}
                        className="p-4 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md shadow-2xl transition-colors"
                      >
                        <X className="w-6 h-6" />
                      </motion.button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {image && !result && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02, translateY: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={analyzeChart}
                disabled={isAnalyzing}
                className="w-full relative group rounded-2xl"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 rounded-2xl blur opacity-40 group-hover:opacity-70 transition duration-500 group-hover:duration-200"></div>
                <div className="relative flex items-center justify-center space-x-2 bg-gradient-to-r from-[#1a1a2e] to-[#16213e] border border-white/10 px-8 py-4 rounded-2xl transition-all duration-300 group-hover:border-white/20 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out"></div>
                  {isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin relative z-10" />
                      <span className="font-medium text-white relative z-10 tracking-wide">Analyzing Chart...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 text-indigo-400 group-hover:text-indigo-300 transition-colors relative z-10" />
                      <span className="font-medium text-white relative z-10 tracking-wide">Analyze Now</span>
                    </>
                  )}
                </div>
              </motion.button>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-start space-x-3"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </motion.div>
            )}
          </div>

          {/* Right Column: Analysis Results */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  {/* Top Row: Market & Signal */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Market Card */}
                    <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.2)] hover:bg-white/[0.04] transition-colors">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="p-2 bg-white/5 rounded-xl">
                          <Target className="w-5 h-5 text-slate-400" />
                        </div>
                        <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Identified Market</h3>
                      </div>
                      <p className="text-2xl font-medium text-white">{result.identifiedMarket}</p>
                    </div>

                    {/* Signal Card */}
                    <div className={`backdrop-blur-xl border rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.2)] transition-colors ${getSignalColor(result.signalDirection)}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-white/10 rounded-xl">
                            {getSignalIcon(result.signalDirection)}
                          </div>
                          <h3 className="text-xs font-semibold tracking-wider uppercase opacity-80">Signal Direction</h3>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-semibold uppercase opacity-80 block">Confidence</span>
                          <span className="text-lg font-bold">{result.confidenceLevel}</span>
                        </div>
                      </div>
                      <p className="text-3xl font-bold tracking-tight">{result.signalDirection}</p>
                    </div>
                  </div>

                  {/* Technical Logic Card */}
                  <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.2)] hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-indigo-500/10 rounded-xl">
                        <BarChart2 className="w-5 h-5 text-indigo-400" />
                      </div>
                      <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Technical Logic</h3>
                    </div>
                    <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                      {result.technicalLogic}
                    </p>
                  </div>

                  {/* Additional Insights Card */}
                  <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.2)] hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-amber-500/10 rounded-xl">
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      </div>
                      <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Additional Insights</h3>
                    </div>
                    <p className="text-slate-400 leading-relaxed text-sm md:text-base">
                      {result.additionalInsights}
                    </p>
                  </div>
                  
                  <p className="text-xs text-center text-slate-600 mt-6">
                    Disclaimer: This analysis is for informational purposes only and does not constitute financial advice.
                  </p>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center border border-white/5 rounded-[2rem] bg-white/[0.01] backdrop-blur-sm"
                >
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <Activity className="w-8 h-8 text-slate-600" />
                  </div>
                  <p className="text-slate-500 text-center max-w-sm">
                    Upload a trading chart to receive a professional technical analysis breakdown.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
}
