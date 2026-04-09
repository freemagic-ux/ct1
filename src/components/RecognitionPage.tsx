import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Loader2, RefreshCw, Save, CheckCircle2 } from 'lucide-react';
import { geminiService } from '../lib/gemini';
import { storage } from '../lib/storage';
import { SimilarQuestion } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

export const RecognitionPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [knowledgePoint, setKnowledgePoint] = useState('');
  const [similarQuestions, setSimilarQuestions] = useState<SimilarQuestion[]>([]);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setRecognizedText('');
    setSimilarQuestions([]);
    setKnowledgePoint('');
    setSaveSuccess(false);

    // Auto start OCR
    setIsRecognizing(true);
    try {
      const text = await geminiService.recognizeTextFromImage(selectedFile);
      setRecognizedText(text);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsRecognizing(false);
    }
  };

  const handleGenerate = async () => {
    if (!recognizedText.trim()) {
      alert('请先识别或输入错题内容');
      return;
    }

    setIsGenerating(true);
    setSaveSuccess(false);
    try {
      const result = await geminiService.generateSimilarQuestions(recognizedText);
      setKnowledgePoint(result.knowledgePoint || '未知知识点');
      setSimilarQuestions(result.similarQuestions || []);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!recognizedText || similarQuestions.length === 0) return;
    
    setIsSaving(true);
    try {
      await storage.saveRecord({
        id: Date.now().toString(),
        originalQuestion: recognizedText,
        knowledgePoint,
        similarQuestions,
        createdAt: Date.now()
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      alert('保存失败');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 pb-24 space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-blue-500" />
          上传错题
        </h2>
        
        <div 
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange}
          />
          {previewUrl ? (
            <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded" />
          ) : (
            <div className="flex flex-col items-center gap-3 text-gray-500">
              <Upload className="w-10 h-10 text-gray-400" />
              <p>点击或拖拽上传错题图片</p>
            </div>
          )}
        </div>

        {isRecognizing && (
          <div className="flex items-center justify-center gap-2 mt-4 text-blue-600">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>正在识别图片内容...</span>
          </div>
        )}

        {(!isRecognizing && (recognizedText || file)) && (
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              识别结果 (可手动修改完善)
            </label>
            <textarea
              value={recognizedText}
              onChange={(e) => setRecognizedText(e.target.value)}
              className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="识别出的错题内容将显示在这里..."
            />
            <div className="mt-4 flex justify-end">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !recognizedText.trim()}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                {similarQuestions.length > 0 ? '重新生成举一反三' : '生成举一反三'}
              </button>
            </div>
          </div>
        )}
      </div>

      {similarQuestions.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">举一反三</h2>
              <p className="text-sm text-gray-500 mt-1">核心知识点：<span className="font-medium text-blue-600">{knowledgePoint}</span></p>
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving || saveSuccess}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg transition-colors ${
                saveSuccess 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              {saveSuccess ? (
                <><CheckCircle2 className="w-5 h-5" /> 已保存</>
              ) : isSaving ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> 保存中</>
              ) : (
                <><Save className="w-5 h-5" /> 保存到错题本</>
              )}
            </button>
          </div>

          <div className="space-y-8">
            {similarQuestions.map((sq, index) => (
              <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 font-medium text-gray-700">
                  变式题 {index + 1}
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 mb-2">题目</h4>
                    <MarkdownRenderer content={sq.question} />
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="text-sm font-semibold text-blue-800 mb-2">答案</h4>
                    <MarkdownRenderer content={sq.answer} className="text-blue-900" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 mb-2">解析</h4>
                    <MarkdownRenderer content={sq.explanation} />
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                    <h4 className="text-sm font-semibold text-red-800 mb-1 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-500"></span>
                      易错点
                    </h4>
                    <p className="text-red-900 text-sm">{sq.commonMistake}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
