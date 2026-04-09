import React, { useState } from 'react';
import { Camera, BookOpen } from 'lucide-react';
import { RecognitionPage } from './components/RecognitionPage';
import { HistoryPage } from './components/HistoryPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<'recognition' | 'history'>('recognition');

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-center">
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">
            智能错题本 <span className="text-blue-600 font-normal text-sm ml-2">举一反三</span>
          </h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {activeTab === 'recognition' ? <RecognitionPage /> : <HistoryPage />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe">
        <div className="max-w-md mx-auto flex">
          <button
            onClick={() => setActiveTab('recognition')}
            className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'recognition' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Camera className={`w-6 h-6 ${activeTab === 'recognition' ? 'fill-blue-50' : ''}`} />
            <span className="text-xs font-medium">错题识别</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'history' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BookOpen className={`w-6 h-6 ${activeTab === 'history' ? 'fill-blue-50' : ''}`} />
            <span className="text-xs font-medium">错题本</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
