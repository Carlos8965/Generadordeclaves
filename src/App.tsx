/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

declare module 'react' {
  export function useState<T>(initial: T): [T, (value: T | ((previous: T) => T)) => void];
  export function useCallback<T extends (...args: any[]) => any>(callback: T, dependencies: readonly unknown[]): T;
  export function useEffect(effect: () => void | (() => void), dependencies?: readonly unknown[]): void;
}

declare module 'react/jsx-runtime' {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

declare module 'lucide-react' {
  export const Copy: any;
  export const RefreshCw: any;
  export const Check: any;
  export const ShieldCheck: any;
  export const ShieldAlert: any;
  export const ShieldX: any;
  export const Lock: any;
  export const Settings2: any;
}

declare module 'motion/react' {
  export const motion: any;
  export const AnimatePresence: any;
}

declare namespace JSX {
  interface IntrinsicElements {
    [elementName: string]: any;
  }
}

import { useState, useCallback, useEffect } from 'react';
import { 
  Copy, 
  RefreshCw, 
  Check, 
  ShieldCheck, 
  ShieldAlert, 
  ShieldX,
  Lock,
  Settings2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

export default function App() {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [copied, setCopied] = useState(false);
  const [strength, setStrength] = useState<'Weak' | 'Medium' | 'High' | 'Elite'>('High');
  const [entropy, setEntropy] = useState(0);

  const calculateEntropy = useCallback(() => {
    let poolSize = 0;
    if (includeUppercase) poolSize += 26;
    if (includeLowercase) poolSize += 26;
    if (includeNumbers) poolSize += 10;
    if (includeSymbols) poolSize += 28;

    if (poolSize === 0) return 0;
    return Math.floor(length * Math.log2(poolSize));
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  const generatePassword = useCallback(() => {
    let mainCharset = '';
    if (includeUppercase) mainCharset += UPPERCASE;
    if (includeLowercase) mainCharset += LOWERCASE;
    if (includeNumbers) mainCharset += NUMBERS;

    if (mainCharset === '' && !includeSymbols) {
      setPassword('');
      return;
    }

    let generatedPassword = '';
    let symbolPart = '';

    // Handle symbols logic: max 2 at the end
    if (includeSymbols) {
      const maxPossibleSymbols = Math.min(length, 2);
      // We decide randomly to have 1 or 2 symbols if the length allows
      const numSymbols = length >= 2 ? Math.floor(Math.random() * maxPossibleSymbols) + 1 : 1;
      
      for (let i = 0; i < numSymbols; i++) {
        symbolPart += SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      }
    }

    const mainLength = length - symbolPart.length;

    // Fill the rest with main charset
    if (mainCharset !== '') {
      for (let i = 0; i < mainLength; i++) {
        generatedPassword += mainCharset[Math.floor(Math.random() * mainCharset.length)];
      }
      generatedPassword += symbolPart;
    } else {
      // If ONLY symbols are selected, we just obey the length with symbols
      for (let i = 0; i < length; i++) {
        generatedPassword += SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      }
    }

    setPassword(generatedPassword);
    setCopied(false);
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  useEffect(() => {
    const e = calculateEntropy();
    setEntropy(e);
    if (e < 60) setStrength('Weak');
    else if (e < 80) setStrength('Medium');
    else if (e < 100) setStrength('High');
    else setStrength('Elite');
  }, [calculateEntropy]);

  const copyToClipboard = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  const strengthColors = {
    'Weak': 'text-red-500',
    'Medium': 'text-yellow-500',
    'High': 'text-emerald-500',
    'Elite': 'text-blue-400'
  };

  return (
    <div className="min-h-dvh bg-brand-bg flex flex-col md:h-dvh md:flex-row font-sans">
      {/* Sidebar - Controls */}
      <aside className="w-full md:w-80 lg:w-96 md:h-dvh md:overflow-y-auto bg-sidebar-bg border-b md:border-b-0 md:border-r border-border-subtle p-5 sm:p-8 flex flex-col shrink-0">
        <label className="label-caps mb-4 sm:mb-6">Configuración de Seguridad</label>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-x-6 mb-6 sm:mb-8">
          <Toggle label="MAYÚSCULAS (A-Z)" active={includeUppercase} onChange={setIncludeUppercase} />
          <Toggle label="MINÚSCULAS (a-z)" active={includeLowercase} onChange={setIncludeLowercase} />
          <Toggle label="NÚMEROS (0-9)" active={includeNumbers} onChange={setIncludeNumbers} />
          <Toggle label="SÍMBOLOS (!@#$)" active={includeSymbols} onChange={setIncludeSymbols} />
        </div>
        <div className="mb-6 sm:mb-12">
          <label className="label-caps flex justify-between">
            LONGITUD: <span className="text-accent">{length}</span>
          </label>
          <input
            type="range"
            min="4"
            max="64"
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value))}
            className="w-full h-1 bg-border-subtle appearance-none outline-none cursor-pointer accent-accent my-4"
          />
        </div>

        {/* Stats Box */}
        <div className="mt-auto grid grid-cols-2 geometric-border">
          <div className="p-3 sm:p-4 border-r border-border-subtle">
            <span className="label-caps mb-1 tracking-wider">ENTROPÍA</span>
            <div className="text-xl sm:text-2xl font-bold">{entropy}<span className="text-xs ml-1 text-text-dim">BITS</span></div>
          </div>
          <div className="p-3 sm:p-4">
            <span className="label-caps mb-1 tracking-wider">NIVEL</span>
            <div className={`text-lg sm:text-xl font-black uppercase ${strengthColors[strength]}`}>{strength}</div>
          </div>
        </div>
      </aside>

      {/* Main Content - Output */}
      <main className="flex-1 min-w-0 md:h-dvh md:overflow-y-auto p-5 sm:p-8 lg:p-12 xl:p-20 flex flex-col justify-center items-center text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl"
        >
          {/* Header */}
          <div className="text-left mb-10 sm:mb-16">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-[0.9] sm:leading-[0.8] tracking-tighter mb-4 italic">
              CIFRADO<br />
              <span className="text-accent">HELPDESK</span>
            </h1>
            <p className="text-text-dim text-sm sm:text-lg leading-relaxed tracking-wide uppercase font-medium">Generación de cadenas criptográficas para el departamento de helpdesk.</p>
          </div>

          {/* Password Box */}
          <div className="w-full min-h-24 sm:min-h-32 bg-surface border-2 border-accent p-5 sm:p-8 md:p-12 mb-6 sm:mb-10 flex items-center justify-center relative overflow-hidden group shadow-[0_0_50px_rgba(56,189,248,0.1)]">
            <div className="absolute top-0 right-0 p-2 opacity-20 pointer-events-none uppercase text-[10px] tracking-widest font-mono">
              Cipher Gen v2.4.0
            </div>
            <span className="text-accent font-mono text-base sm:text-xl md:text-3xl lg:text-4xl tracking-wider sm:tracking-widest break-all block max-w-full">
              {password || '----------------'}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <button
              onClick={generatePassword}
              className="flex-1 bg-accent hover:bg-accent-hover text-brand-bg font-black uppercase tracking-wider sm:tracking-widest py-4 sm:py-5 transition-all active:scale-[0.98] cursor-pointer"
            >
              Regenerar Clave
            </button>
            <button
              onClick={copyToClipboard}
              className={`flex-1 border-2 border-border-subtle hover:border-text-dim text-white font-bold uppercase tracking-wider sm:tracking-widest py-4 sm:py-5 transition-all relative overflow-hidden group ${!password && 'opacity-50 cursor-not-allowed'}`}
            >
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.span 
                    key="copied"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="flex items-center justify-center gap-2 text-accent"
                  >
                    <Check size={20} /> Copiado
                  </motion.span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Copy size={18} className="text-text-dim group-hover:text-white transition-colors" /> Copiar al Portapapeles
                  </span>
                )}
              </AnimatePresence>
            </button>
          </div>

          <div className="mt-12 sm:mt-20 text-border-subtle/50 text-[9px] sm:text-[10px] leading-relaxed tracking-[0.2em] sm:tracking-[0.4em] uppercase w-full border-t border-border-subtle pt-6">
            Modo de Cifrado Extremo // Generador de Entropía Activo
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function Toggle({ label, active, onChange }: { label: string, active: boolean, onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!active)}
      className="w-full flex justify-between items-center py-4 border-b border-border-subtle group hover:border-accent transition-colors cursor-pointer"
    >
      <span className={`text-[11px] font-bold tracking-widest transition-colors ${active ? 'text-white' : 'text-text-dim'}`}>
        {label}
      </span>
      <div className={`w-10 h-5 border border-border-subtle transition-colors flex items-center px-1 ${active ? 'bg-accent border-accent' : 'bg-transparent'}`}>
        <motion.div 
          animate={{ x: active ? 18 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`w-2.5 h-2.5 ${active ? 'bg-brand-bg' : 'bg-text-dim'}`}
        />
      </div>
    </button>
  );
}
