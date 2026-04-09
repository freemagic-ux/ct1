import React, { useEffect, useState, useRef } from 'react';
import { format } from 'date-fns';
import { BookOpen, Printer, Trash2, CheckSquare, Square, ChevronRight, X } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { storage } from '../lib/storage';
import { ErrorRecord } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

export const HistoryPage: React.FC = () => {
  const [records, setRecords] = useState<ErrorRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewingRecord, setViewingRecord] = useState<ErrorRecord | null>(null);
  
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    const data = await storage.getRecords();
    setRecords(data);
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === records.length) {
      setSelectedIds(newSet => new Set());
    } else {
      setSelectedIds(new Set(records.map(r => r.id)));
    }
  };

  const handleDelete = async () => {
    if (selectedIds.size === 0) return;
    if (window.confirm(`确定要删除选中的 ${selectedIds.size} 条记录吗？`)) {
      await storage.deleteRecords(Array.from(selectedIds));
      setSelectedIds(new Set());
      loadRecords();
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: '错题本练习',
  });

  const recordsToPrint = records.filter(r => selectedIds.has(r.id));

  return (
    <div className="max-w-4xl mx-auto p-4 pb-24 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-600" />
          错题本
        </h1>
        
        <div className="flex items-center gap-3">
          {selectedIds.size > 0 && (
            <>
              <span className="text-sm text-gray-500">已选 {selectedIds.size} 项</span>
              <button
                onClick={handleDelete}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="删除选中"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => handlePrint()}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Printer className="w-4 h-4" />
                打印选中
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex-1">
        <div className="flex items-center px-4 py-3 bg-gray-50 border-b border-gray-200">
          <button onClick={toggleSelectAll} className="p-1 mr-3 text-gray-500 hover:text-blue-600">
            {selectedIds.size === records.length && records.length > 0 ? (
              <CheckSquare className="w-5 h-5 text-blue-600" />
            ) : (
              <Square className="w-5 h-5" />
            )}
          </button>
          <span className="font-medium text-gray-700 flex-1">错题摘要</span>
          <span className="font-medium text-gray-700 w-32 hidden sm:block">知识点</span>
          <span className="font-medium text-gray-700 w-24 text-right">时间</span>
        </div>

        <div className="divide-y divide-gray-100">
          {records.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              暂无错题记录，快去添加吧！
            </div>
          ) : (
            records.map(record => (
              <div key={record.id} className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors group cursor-pointer">
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleSelect(record.id); }} 
                  className="p-1 mr-3 text-gray-400 hover:text-blue-600"
                >
                  {selectedIds.has(record.id) ? (
                    <CheckSquare className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Square className="w-5 h-5" />
                  )}
                </button>
                
                <div 
                  className="flex-1 min-w-0 flex items-center pr-4"
                  onClick={() => setViewingRecord(record)}
                >
                  <div className="truncate text-gray-800">
                    {record.originalQuestion.substring(0, 60)}...
                  </div>
                </div>
                
                <div className="w-32 hidden sm:block text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded truncate text-center">
                  {record.knowledgePoint}
                </div>
                
                <div className="w-24 text-right text-sm text-gray-500 flex items-center justify-end gap-2">
                  {format(record.createdAt, 'MM-dd')}
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {viewingRecord && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold">错题详情</h3>
              <button onClick={() => setViewingRecord(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-8">
              <div>
                <h4 className="text-sm font-semibold text-gray-500 mb-2">原错题</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <MarkdownRenderer content={viewingRecord.originalQuestion} />
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold text-gray-500 mb-4">举一反三 ({viewingRecord.knowledgePoint})</h4>
                <div className="space-y-6">
                  {viewingRecord.similarQuestions.map((sq, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <div className="font-medium text-gray-700 mb-2">变式题 {idx + 1}</div>
                      <MarkdownRenderer content={sq.question} className="mb-4" />
                      <div className="bg-blue-50 p-3 rounded mb-3">
                        <span className="font-semibold text-blue-800 text-sm">答案：</span>
                        <MarkdownRenderer content={sq.answer} className="inline" />
                      </div>
                      <div className="text-sm text-gray-600 mb-3">
                        <span className="font-semibold text-gray-700">解析：</span>
                        <MarkdownRenderer content={sq.explanation} className="inline" />
                      </div>
                      <div className="text-sm text-red-700 bg-red-50 p-2 rounded">
                        <span className="font-semibold">易错点：</span> {sq.commonMistake}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Print Container */}
      <div className="print-only-wrapper">
        <style>
          {`
            @media screen {
              .print-only-wrapper { display: none; }
            }
            @media print {
              .print-container { font-family: sans-serif; color: #000; padding: 20px; }
              .page-break { page-break-before: always; }
              .no-break { page-break-inside: avoid; }
              h1 { text-align: center; font-size: 24px; margin-bottom: 20px; }
              .record { margin-bottom: 40px; border-bottom: 2px solid #eee; padding-bottom: 20px; }
              .section-title { font-weight: bold; font-size: 16px; margin: 15px 0 10px; background: #f5f5f5; padding: 5px; }
              .question-box { border: 1px solid #ccc; padding: 15px; margin-bottom: 15px; border-radius: 4px; }
              .answer-box { margin-top: 10px; padding: 10px; border-left: 3px solid #0066cc; background: #f9f9f9; }
              .mistake-box { margin-top: 10px; padding: 10px; border-left: 3px solid #cc0000; background: #fff0f0; }
            }
          `}
        </style>
        <div ref={printRef} className="print-container">
          <h1>错题本举一反三练习</h1>
          <p style={{ textAlign: 'center', marginBottom: '30px' }}>
            打印时间：{format(new Date(), 'yyyy-MM-dd HH:mm')}
          </p>
          
          {recordsToPrint.map((record, index) => (
            <div key={record.id} className="record no-break">
              <h2>错题 {index + 1} (知识点: {record.knowledgePoint})</h2>
              
              <div className="section-title">原题</div>
              <div className="question-box">
                <MarkdownRenderer content={record.originalQuestion} />
              </div>

              <div className="section-title">举一反三练习</div>
              {record.similarQuestions.map((sq, idx) => (
                <div key={idx} className="no-break" style={{ marginBottom: '20px' }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>变式 {idx + 1}.</div>
                  <div className="question-box">
                    <MarkdownRenderer content={sq.question} />
                  </div>
                  <div className="answer-box">
                    <strong>答案：</strong>
                    <MarkdownRenderer content={sq.answer} />
                    <div style={{ marginTop: '10px' }}>
                      <strong>解析：</strong>
                      <MarkdownRenderer content={sq.explanation} />
                    </div>
                  </div>
                  <div className="mistake-box">
                    <strong>易错点：</strong> {sq.commonMistake}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
