import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  Upload, 
  BarChart3, 
  LineChart, 
  PieChart, 
  Table as TableIcon, 
  MessageSquare, 
  Zap, 
  FileText, 
  X, 
  ChevronRight,
  Loader2,
  Sparkles,
  TrendingUp,
  Download
} from 'lucide-react';
import { 
  BarChart, Bar, LineChart as ReLineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = 'http://localhost:5000/api';

const COLORS = ['#0ea5e9', '#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

export default function App() {
  const [file, setFile] = useState(null);
  const [data, setData] = useState(null);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [queryLoading, setQueryLoading] = useState(false);
  const [view, setView] = useState('upload'); // upload, dashboard, table
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, queryLoading]);

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    
    setFile(selectedFile);
    setLoading(true);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData);
      setData(response.data.data);
      setColumns(response.data.columns);
      setView('dashboard');
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload and parse CSV.');
    } finally {
      setLoading(false);
    }
  };

  const handleAskAI = async (e) => {
    if (e) e.preventDefault();
    if (!query || !data) return;

    const currentQuery = query;
    setQuery('');
    setChatHistory(prev => [...prev, { type: 'user', content: currentQuery }]);
    setQueryLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/query`, {
        query: currentQuery,
        data,
        columns
      });
      setChatHistory(prev => [...prev, { type: 'ai', data: response.data }]);
    } catch (error) {
      console.error('AI error:', error);
      setChatHistory(prev => [...prev, { type: 'ai', error: 'AI failed to process your request.' }]);
    } finally {
      setQueryLoading(false);
    }
  };

  const renderChart = (aiData) => {
    if (!aiData || aiData.chartType === 'none' || !aiData.chartData) return null;

    const { chartType, chartData } = aiData;

    return (
      <div className="h-[300px] w-full mt-4 bg-[#0f172a]/50 p-4 rounded-xl border border-white/5">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} itemStyle={{ color: '#0ea5e9' }} />
              <Bar dataKey="value" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : chartType === 'line' ? (
            <ReLineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} itemStyle={{ color: '#0ea5e9' }} />
              <Line type="monotone" dataKey="value" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} />
            </ReLineChart>
          ) : (
            <RePieChart>
              <Pie data={Array.isArray(chartData) ? chartData : []} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={5} dataKey="value">
                {Array.isArray(chartData) && chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} />
              <Legend />
            </RePieChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  const handleExportCSV = () => {
    if (!data || !columns) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + columns.join(",") + "\n"
      + data.map(row => columns.map(col => {
          let val = row[col] || '';
          return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
        }).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "dashboard_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen w-full bg-[#020617] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#020617] to-black overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-600 rounded-lg shadow-lg shadow-primary-500/20">
            <Zap className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 font-outfit">
            AI Data Insight <span className="text-primary-500">Pro</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {data && (
            <>
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${view === 'dashboard' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' : 'text-slate-400 hover:text-white'}`}
              >
                <BarChart3 className="w-4 h-4" /> Dashboard
              </button>
              <button 
                onClick={() => setView('table')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${view === 'table' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' : 'text-slate-400 hover:text-white'}`}
              >
                <TableIcon className="w-4 h-4" /> Data
              </button>
              <button 
                onClick={() => { setData(null); setFile(null); setView('upload'); setChatHistory([]); }}
                className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="pt-28 pb-12 px-6 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {view === 'upload' ? (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center"
            >
              <div className="relative mb-8">
                <div className="absolute -inset-4 bg-primary-500/20 blur-3xl rounded-full animate-pulse-slow"></div>
                <div className="relative p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl">
                  <Upload className="w-16 h-16 text-primary-500" />
                </div>
              </div>
              <h2 className="text-4xl font-bold mb-4 font-outfit text-white">Upload Your Data</h2>
              <p className="text-slate-400 mb-8 max-w-md mx-auto">
                Upload your CSV files and let our AI do the heavy lifting. Get instant charts, summaries, and insights.
              </p>
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full max-w-xl p-12 border-2 border-dashed border-slate-800 rounded-3xl hover:border-primary-500/50 transition-all cursor-pointer group bg-slate-900/20 hover:bg-primary-500/5"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                  accept=".csv"
                />
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 bg-slate-800 rounded-2xl group-hover:bg-primary-500/10 transition-colors">
                    <FileText className="w-8 h-8 text-slate-400 group-hover:text-primary-500" />
                  </div>
                  <div>
                    <p className="text-lg font-medium text-slate-200">Click to browse or drag & drop</p>
                    <p className="text-sm text-slate-500">Only CSV files supported</p>
                  </div>
                </div>
              </div>
              
              {loading && (
                <div className="mt-8 flex items-center gap-3 text-primary-500">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing your data...</span>
                </div>
              )}
            </motion.div>
          ) : view === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[80vh]"
            >
              {/* Left Column: Stats & Chat Interface */}
              <div className="lg:col-span-1 flex flex-col gap-6 h-full">
                {/* Meta Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass p-4 rounded-2xl">
                    <p className="text-xs text-slate-500 uppercase mb-1">Rows</p>
                    <p className="text-xl font-bold text-white">{data?.length || 0}</p>
                  </div>
                  <div className="glass p-4 rounded-2xl">
                    <p className="text-xs text-slate-500 uppercase mb-1">Columns</p>
                    <p className="text-xl font-bold text-white">{columns?.length || 0}</p>
                  </div>
                </div>

                {/* Chat Input Container */}
                <div className="glass rounded-3xl p-6 shadow-xl flex-grow flex flex-col">
                  <div className="flex items-center gap-2 mb-4 text-primary-400">
                    <Sparkles className="w-5 h-5" />
                    <h3 className="font-semibold text-lg">AI Assistant</h3>
                  </div>
                  
                  <div className="flex-grow flex flex-col justify-end space-y-4 mb-4 overflow-y-auto">
                    {chatHistory.length === 0 && (
                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Suggested Queries</p>
                        {[
                          "Summarize the main trends",
                          "Top 5 categories by count",
                          "Distribution of numerical values"
                        ].map((s, i) => (
                          <button 
                            key={i}
                            onClick={() => setQuery(s)}
                            className="w-full text-left px-4 py-3 text-sm text-slate-300 bg-slate-800/50 hover:bg-primary-500/20 rounded-xl transition-colors border border-white/5 hover:border-primary-500/30"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleAskAI} className="relative mt-auto">
                    <textarea 
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAskAI(); } }}
                      placeholder="Type your question..."
                      className="w-full h-24 bg-slate-900/80 border border-slate-700 rounded-2xl p-4 pr-12 text-slate-200 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all resize-none"
                    />
                    <button 
                      disabled={queryLoading}
                      className="absolute bottom-3 right-3 p-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white rounded-xl transition-all active:scale-95"
                    >
                      {queryLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ChevronRight className="w-5 h-5" />}
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Chat History feed */}
              <div className="lg:col-span-2 glass rounded-3xl p-6 overflow-y-auto h-full space-y-6 scroll-smooth">
                {chatHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <MessageSquare className="w-16 h-16 mb-4 opacity-50" />
                    <p>Send a message to start analyzing your data</p>
                  </div>
                ) : (
                  <>
                    {chatHistory.map((msg, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'}`}
                      >
                        <div className={`max-w-[90%] p-5 rounded-2xl ${msg.type === 'user' ? 'bg-primary-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'}`}>
                          {msg.type === 'user' ? (
                            <p>{msg.content}</p>
                          ) : msg.error ? (
                            <p className="text-red-400">{msg.error}</p>
                          ) : (
                            <div className="space-y-4 w-full">
                              <p className="leading-relaxed">
                                {typeof msg.data?.answer === 'object' ? JSON.stringify(msg.data.answer) : msg.data?.answer}
                              </p>
                              
                              {msg.data?.chartType !== 'none' && renderChart(msg.data)}
                              
                              {msg.data?.insight && (
                                <div className="mt-4 p-4 bg-primary-500/10 border border-primary-500/20 rounded-xl flex gap-3 items-start">
                                  <TrendingUp className="w-5 h-5 text-primary-400 mt-0.5 shrink-0" />
                                  <p className="text-sm text-slate-300">
                                    <span className="font-bold text-primary-400 block mb-1">Key Insight</span>
                                    {typeof msg.data.insight === 'object' ? JSON.stringify(msg.data.insight) : msg.data.insight}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {queryLoading && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start">
                        <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl rounded-bl-none flex items-center gap-3">
                          <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
                          <span className="text-slate-400 text-sm">Analyzing data and generating charts...</span>
                        </div>
                      </motion.div>
                    )}
                    <div ref={chatEndRef} />
                  </>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="table"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white font-outfit">Raw Data Preview</h2>
                  <p className="text-sm text-slate-500">Showing first {data?.length} rows</p>
                </div>
                <button 
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition-all"
                >
                  <Download className="w-4 h-4" /> Export
                </button>
              </div>
              <div className="overflow-x-auto max-h-[60vh]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-[#0f172a] z-10">
                    <tr>
                      {columns?.map((col, i) => (
                        <th key={i} className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-white/5 whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data?.map((row, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        {columns?.map((col, j) => (
                          <td key={j} className="px-6 py-4 text-sm text-slate-300 whitespace-nowrap">
                            {row[col]?.toString() || '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {/* Background Decorative Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
      </div>
    </div>
  );
}
