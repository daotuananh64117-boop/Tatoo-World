import React, { useState, useCallback } from 'react';
import { ScriptRow } from './components/ScriptRow';
import { AddIcon } from './components/icons/AddIcon';
import type { ScriptLine } from './types';
import { Voice } from './types';

const App: React.FC = () => {
  const [scriptLines, setScriptLines] = useState<ScriptLine[]>([
    {
      id: 1,
      character: 'Người dẫn chuyện',
      script: 'Chào mừng đến với Studio Lồng tiếng AI. Thêm các dòng kịch bản của bạn và tạo âm thanh.',
      style: 'thân thiện và chào đón',
      voice: Voice.Schedar,
      duration: 0,
      audioUrl: null,
      isLoading: false,
    },
  ]);

  const addScriptLine = useCallback(() => {
    setScriptLines(prevLines => [
      ...prevLines,
      {
        id: prevLines.length > 0 ? Math.max(...prevLines.map(l => l.id)) + 1 : 1,
        character: '',
        script: '',
        style: '',
        voice: Voice.Schedar,
        duration: 0,
        audioUrl: null,
        isLoading: false,
      },
    ]);
  }, []);

  const updateScriptLine = useCallback((id: number, updatedLine: Partial<ScriptLine>) => {
    setScriptLines(prevLines =>
      prevLines.map(line => (line.id === id ? { ...line, ...updatedLine } : line))
    );
  }, []);

  const deleteScriptLine = useCallback((id: number) => {
    setScriptLines(prevLines => prevLines.filter(line => line.id !== id));
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Studio Lồng tiếng AI
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Làm cho kịch bản của bạn trở nên sống động với giọng nói AI.
          </p>
        </header>

        <main>
          <div className="bg-gray-800 shadow-2xl rounded-lg overflow-hidden">
            {/* Table Header */}
            <div className="hidden md:grid md:grid-cols-[40px_1fr_3fr_2fr_1fr_1fr_1.5fr] gap-4 p-4 border-b border-gray-700 bg-gray-800 sticky top-0 z-10 font-bold text-gray-300 uppercase text-xs tracking-wider">
              <div>#</div>
              <div>Nhân vật</div>
              <div>Kịch bản</div>
              <div>Hướng dẫn phong cách</div>
              <div>Giọng đọc</div>
              <div>Thời lượng</div>
              <div className="text-center">Hành động</div>
            </div>

            {/* Table Body */}
            <div className="flex flex-col">
              {scriptLines.map((line, index) => (
                <ScriptRow
                  key={line.id}
                  lineNumber={index + 1}
                  line={line}
                  updateLine={updateScriptLine}
                  deleteLine={deleteScriptLine}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 flex justify-center">
            <button
              onClick={addScriptLine}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-all duration-200 ease-in-out transform hover:scale-105"
            >
              <AddIcon />
              Thêm dòng kịch bản
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;