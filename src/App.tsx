import { AlertTriangle, CheckCircle, FileText, Pause, Play, Settings, Upload } from 'lucide-react';
import React, { useRef, useState } from 'react';
import type { Contact } from './utils/csvParser';
import { parseCSV } from './utils/csvParser';

function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [template, setTemplate] = useState('Olá {name}, tudo bem?');
  const [delay, setDelay] = useState(10);
  const [batchSize, setBatchSize] = useState(50);
  const [isSending, setIsSending] = useState(false);
  // const [progress, setProgress] = useState(0); // Unused for now
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const parsedContacts = await parseCSV(file);
        setContacts(parsedContacts);
      } catch (error) {
        console.error('Error parsing CSV:', error);
        alert('Erro ao ler o arquivo CSV.');
      }
    }
  };

  const handleStart = () => {
    if (contacts.length === 0) return alert('Carregue uma lista de contatos primeiro.');
    
    const queue = contacts.map(contact => {
      let message = template;
      // Replace all keys in template
      Object.keys(contact).forEach(key => {
        const regex = new RegExp(`{${key}}`, 'gi');
        message = message.replace(regex, contact[key]);
      });
      return { contact, message };
    });

    setIsSending(true);
    chrome.runtime.sendMessage({ 
      action: 'START_BATCH', 
      queue, 
      config: { delay: delay * 1000, batchSize } 
    }, (response: { status: string }) => {
      console.log('Batch started:', response);
    });
  };

  const handleStop = () => {
    setIsSending(false);
    chrome.runtime.sendMessage({ action: 'STOP_BATCH' }, (response: { status: string }) => {
      console.log('Batch stopped:', response);
    });
  };

  return (
    <div className="w-[400px] min-h-[500px] bg-gray-50 p-4 font-sans text-gray-800">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-green-600 flex items-center gap-2">
          <span className="bg-green-100 p-1 rounded">
            <Settings className="w-5 h-5" />
          </span>
          WhatsApp Sender
        </h1>
        <div className="text-xs text-gray-500">v1.0.0</div>
      </header>

      <main className="space-y-4">
        {/* File Upload */}
        <div 
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-500 transition-colors cursor-pointer bg-white"
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            accept=".csv" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileUpload}
          />
          <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-600">
            {contacts.length > 0 
              ? <span className="text-green-600 font-medium flex items-center justify-center gap-1"><CheckCircle className="w-4 h-4"/> {contacts.length} contatos carregados</span>
              : "Clique para carregar CSV"
            }
          </p>
        </div>

        {/* Configuration */}
        <div className="bg-white p-4 rounded-lg shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Settings className="w-4 h-4" /> Configurações
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Delay (seg)</label>
              <input 
                type="number" 
                value={delay} 
                onChange={(e) => setDelay(Number(e.target.value))}
                className="w-full border rounded p-1 text-sm"
                min="5"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Lote</label>
              <input 
                type="number" 
                value={batchSize} 
                onChange={(e) => setBatchSize(Number(e.target.value))}
                className="w-full border rounded p-1 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Template */}
        <div className="bg-white p-4 rounded-lg shadow-sm space-y-2">
          <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Mensagem
          </h2>
          <textarea 
            className="w-full border rounded p-2 text-sm h-24 resize-none focus:ring-1 focus:ring-green-500 outline-none"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            placeholder="Digite sua mensagem..."
          />
          <div className="flex gap-2 text-xs">
            <button 
              onClick={() => setTemplate(prev => prev + ' {name}')}
              className="bg-gray-100 px-2 py-1 rounded hover:bg-gray-200"
            >
              + Nome
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2">
          {!isSending ? (
            <button 
              onClick={handleStart}
              disabled={contacts.length === 0}
              className={`w-full py-3 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-colors ${contacts.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
            >
              <Play className="w-5 h-5" /> Iniciar Envio
            </button>
          ) : (
            <button 
              onClick={handleStop}
              className="w-full py-3 rounded-lg font-semibold text-white bg-red-500 hover:bg-red-600 flex items-center justify-center gap-2 transition-colors"
            >
              <Pause className="w-5 h-5" /> Parar
            </button>
          )}
        </div>

        {/* Warning */}
        <div className="bg-yellow-50 border border-yellow-200 p-3 rounded text-xs text-yellow-800 flex gap-2 items-start">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>Use com responsabilidade. O envio em massa pode banir seu número. Mantenha delays altos.</p>
        </div>
      </main>
    </div>
  );
}

export default App;
