import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { ScriptLine } from '../types';
import { Voice } from '../types';
import { generateSpeech } from '../services/geminiService';
import { decode, getAudioBuffer, createWavBlob } from '../utils/audioUtils';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { DeleteIcon } from './icons/DeleteIcon';
import { GenerateIcon } from './icons/GenerateIcon';

interface ScriptRowProps {
  lineNumber: number;
  line: ScriptLine;
  updateLine: (id: number, updatedLine: Partial<ScriptLine>) => void;
  deleteLine: (id: number) => void;
}

// Fix: Cast window to 'any' to support webkitAudioContext for older browsers without TypeScript errors.
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

const voiceDisplayNames: Record<Voice, string> = {
  [Voice.Schedar]: 'Schedar (nam giới)',
};

export const ScriptRow: React.FC<ScriptRowProps> = ({ lineNumber, line, updateLine, deleteLine }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  const handleInputChange = useCallback(
    <K extends keyof ScriptLine>(field: K, value: ScriptLine[K]) => {
      updateLine(line.id, { [field]: value });
    },
    [line.id, updateLine]
  );
  
  const handleGenerate = async () => {
    if (!line.script) {
      alert('Vui lòng nhập kịch bản để tạo âm thanh.');
      return;
    }

    updateLine(line.id, { isLoading: true, audioUrl: null, duration: 0 });

    try {
      const fullPrompt = `${line.style ? `Nói với giọng ${line.style}: ` : ''}${line.script}`;
      const base64Audio = await generateSpeech(fullPrompt, line.voice);
      const pcmData = decode(base64Audio);
      
      const audioBuffer = await getAudioBuffer(pcmData, audioContext);
      audioBufferRef.current = audioBuffer;

      const wavBlob = createWavBlob(pcmData);
      const audioUrl = URL.createObjectURL(wavBlob);
      
      updateLine(line.id, { audioUrl: audioUrl, duration: audioBuffer.duration });

    } catch (error) {
      console.error(error);
      alert((error as Error).message || 'Đã xảy ra lỗi không xác định.');
    } finally {
      updateLine(line.id, { isLoading: false });
    }
  };
  
  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      audioSourceRef.current?.stop();
      setIsPlaying(false);
    } else {
      if (!audioBufferRef.current) return;
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBufferRef.current;
      source.connect(audioContext.destination);
      source.onended = () => {
        setIsPlaying(false);
        audioSourceRef.current = null;
      };
      source.start();
      audioSourceRef.current = source;
      setIsPlaying(true);
    }
  }, [isPlaying]);

  useEffect(() => {
    return () => {
        audioSourceRef.current?.stop();
    };
  }, []);

  // Pre-load audio buffer if URL exists
  useEffect(() => {
    if (line.audioUrl && !audioBufferRef.current) {
        fetch(line.audioUrl)
            .then(res => res.arrayBuffer())
            .then(arrayBuffer => audioContext.decodeAudioData(arrayBuffer))
            .then(decodedBuffer => {
                audioBufferRef.current = decodedBuffer;
            })
            .catch(console.error);
    }
  }, [line.audioUrl]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[40px_1fr_3fr_2fr_1fr_1fr_1.5fr] gap-4 p-4 border-b border-gray-700 items-start hover:bg-gray-800/50 transition-colors duration-200">
      <div className="flex items-center text-gray-400 font-semibold pt-3">
        <span className="md:hidden font-bold text-gray-300 mr-2">#:</span>
        {lineNumber}
      </div>
      
      <div className="flex flex-col">
        <label className="md:hidden text-xs font-bold text-gray-400 mb-1">Nhân vật</label>
        <input
            type="text"
            value={line.character}
            onChange={(e) => handleInputChange('character', e.target.value)}
            placeholder="ví dụ: Anh hùng"
            className="bg-gray-700/50 rounded p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
        />
      </div>

      <div className="flex flex-col">
        <label className="md:hidden text-xs font-bold text-gray-400 mb-1">Kịch bản</label>
        <textarea
            value={line.script}
            onChange={(e) => handleInputChange('script', e.target.value)}
            placeholder="Nhập kịch bản tại đây..."
            rows={3}
            className="bg-gray-700/50 rounded p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full resize-y"
        />
      </div>

      <div className="flex flex-col">
        <label className="md:hidden text-xs font-bold text-gray-400 mb-1">Hướng dẫn phong cách</label>
        <input
            type="text"
            value={line.style}
            onChange={(e) => handleInputChange('style', e.target.value)}
            placeholder="ví dụ: vui vẻ, thì thầm"
            className="bg-gray-700/50 rounded p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
        />
      </div>
      
      <div className="flex flex-col">
        <label className="md:hidden text-xs font-bold text-gray-400 mb-1">Giọng đọc</label>
        <select
            value={line.voice}
            onChange={(e) => handleInputChange('voice', e.target.value as Voice)}
            className="bg-gray-700/50 rounded p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none w-full"
        >
          {Object.values(Voice).map(v => <option key={v} value={v}>{voiceDisplayNames[v]}</option>)}
        </select>
      </div>

      <div className="flex flex-col pt-2">
        <label className="md:hidden text-xs font-bold text-gray-400 mb-1">Thời lượng</label>
        <span className="text-gray-300">{line.duration > 0 ? `${line.duration.toFixed(2)}s` : '-'}</span>
      </div>

      <div className="flex items-center justify-center space-x-2 pt-2">
        <button
          onClick={handleGenerate}
          disabled={line.isLoading}
          className="p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors text-white"
          title="Tạo âm thanh"
        >
          {line.isLoading ? (
             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
          ) : <GenerateIcon />}
        </button>

        <button
          onClick={handlePlayPause}
          disabled={!line.audioUrl || line.isLoading}
          className="p-2 rounded-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors text-white"
          title={isPlaying ? "Tạm dừng" : "Phát"}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>

        {line.audioUrl ? (
          <a
            href={line.audioUrl}
            download={`${line.character || 'audio'}_${line.id}.wav`}
            className="p-2 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors text-white inline-block"
            title="Tải xuống âm thanh"
          >
            <DownloadIcon />
          </a>
        ) : (
           <span className="p-2 rounded-full bg-gray-600 cursor-not-allowed text-white" title="Tải xuống bị vô hiệu hóa">
              <DownloadIcon/>
           </span>
        )}

        <button
          onClick={() => deleteLine(line.id)}
          className="p-2 rounded-full bg-red-600 hover:bg-red-700 transition-colors text-white"
          title="Xóa dòng"
        >
          <DeleteIcon />
        </button>
      </div>
    </div>
  );
};