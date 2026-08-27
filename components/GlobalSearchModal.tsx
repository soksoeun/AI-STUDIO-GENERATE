import React, { useState, useEffect, useRef } from 'react';
import { MasterData, AppMode, Language } from '../types';
import { t } from '../translations';
import { Search, XCircle, Ghost, FileText, Zap } from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: MasterData | null;
  rawInputText: string;
  onNavigate: (mode: AppMode) => void;
  language: Language;
}

interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  mode: AppMode;
  type: 'data' | 'document';
}

const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose, data, rawInputText, onNavigate, language }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const q = query.toLowerCase();
    const newResults: SearchResult[] = [];

    // Search in raw input text
    if (rawInputText && rawInputText.toLowerCase().includes(q)) {
      const idx = rawInputText.toLowerCase().indexOf(q);
      const snippet = rawInputText.substring(Math.max(0, idx - 40), Math.min(rawInputText.length, idx + 80));
      newResults.push({
        id: 'raw_input',
        title: 'Uploaded Document / Text',
        snippet: `...${snippet}...`,
        mode: AppMode.UPLOAD,
        type: 'document'
      });
    }

    // Search in MasterData
    if (data) {
      // Product Identity
      if (data.product_identity) {
        const iden = data.product_identity;
        const idenStr = `${iden.name || ''} ${iden.category || ''} ${iden.positioning || ''} ${(iden.hero_claims || []).join(' ')}`.toLowerCase();
        if (idenStr.includes(q)) {
          newResults.push({
            id: 'product_identity',
            title: 'Product Identity',
            snippet: iden.name || 'Product Details',
            mode: AppMode.SNAPSHOT,
            type: 'data'
          });
        }
      }

      // Ingredients
      if (data.ingredients && data.ingredients.length > 0) {
        data.ingredients.forEach((ing, i) => {
          const ingStr = `${ing.inci} ${ing.function || ''} ${ing.benefit || ''}`.toLowerCase();
          if (ingStr.includes(q)) {
            newResults.push({
              id: `ingredient_${i}`,
              title: `Ingredient: ${ing.inci}`,
              snippet: ing.benefit || ing.function || '',
              mode: AppMode.INGREDIENT_ANALYSIS,
              type: 'data'
            });
          }
        });
      }

      // Product Description
      if (data.product_description) {
        const desc = data.product_description;
        const descStr = `${desc.headline} ${desc.ecommerce_short} ${desc.ecommerce_long} ${desc.seo_meta}`.toLowerCase();
        if (descStr.includes(q)) {
          newResults.push({
            id: 'product_description',
            title: 'Product Description',
            snippet: desc.headline,
            mode: AppMode.PRODUCT_DESCRIPTION,
            type: 'data'
          });
        }
      }

      // Usage & Safety
      if (data.usage || data.cautions) {
        const usageStr = `${(data.usage?.steps || []).join(' ')} ${(data.cautions?.items || []).join(' ')}`.toLowerCase();
        if (usageStr.includes(q)) {
          newResults.push({
            id: 'usage_safety',
            title: 'Usage & Safety',
            snippet: data.usage?.steps?.[0] || data.cautions?.items?.[0] || '',
            mode: AppMode.USAGE_SAFETY,
            type: 'data'
          });
        }
      }

      // Marketing Copy
      if (data.social_assets) {
        const soc = data.social_assets;
        const socStr = `${soc.short_caption || ''} ${soc.long_caption || ''} ${(soc.cta_variants || []).join(' ')} ${(soc.hashtags || []).join(' ')}`.toLowerCase();
        if (socStr.includes(q)) {
          newResults.push({
            id: 'marketing_copy',
            title: 'Marketing Copy',
            snippet: soc.short_caption || 'Social media assets',
            mode: AppMode.MARKETING_COPY,
            type: 'data'
          });
        }
      }

      // Selling Tactics
      if (data.selling_tactics) {
        const tac = data.selling_tactics;
        const tacStr = `${(tac.hook_captions || []).join(' ')} ${(tac.transparency_highlights || []).join(' ')} ${(tac.unique_promotions || []).join(' ')}`.toLowerCase();
        if (tacStr.includes(q)) {
          newResults.push({
            id: 'selling_tactics',
            title: 'Selling Tactics',
            snippet: tac.hook_captions?.[0] || 'Sales strategies',
            mode: AppMode.SELLING_TACTICS,
            type: 'data'
          });
        }
      }
    }

    setResults(newResults);
  }, [query, data, rawInputText]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 sm:px-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 dark:bg-slate-900/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Search Input */}
        <div className="flex items-center px-4 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent border-none py-4 pl-4 pr-12 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 text-lg"
            placeholder="Search across generated content and documents..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <XCircle className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
          {query.trim() && results.length === 0 ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center">
              <Ghost className="w-10 h-10 mb-3 opacity-50" />
              <p>No results found for "{query}"</p>
            </div>
          ) : (
            <ul className="py-2">
              {results.map((res) => (
                <li key={res.id}>
                  <button
                    onClick={() => {
                      onNavigate(res.mode);
                      onClose();
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-start gap-4 transition-colors"
                  >
                    <div className={`mt-1 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      res.type === 'document' 
                        ? 'bg-emerald-50 text-emerald-500 dark:bg-emerald-900/20 dark:text-emerald-400'
                        : 'bg-indigo-50 text-indigo-500 dark:bg-indigo-900/20 dark:text-indigo-400'
                    }`}>
                      {res.type === 'document' ? <FileText className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{res.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                        {res.snippet}
                      </p>
                    </div>
                    <div className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                      {res.type === 'document' ? 'Document' : 'Generated'}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          
          {!query.trim() && (
            <div className="p-6 text-center">
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                Type to search ingredients, marketing copy, uploaded text, and more.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[10px] text-slate-400 font-medium">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-sm font-mono text-[9px]">ESC</kbd> to close</span>
          </div>
          <div>Global Search</div>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;
