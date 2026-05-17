import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldAlert, 
  Zap, 
  Timer, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  RotateCcw,
  Star,
  Info,
  Home,
  BookOpen,
  List,
  Search
} from "lucide-react";

// --- Types ---
type GameType = "gender" | "participles" | "markers";

interface WordItem {
  word: string;
  isException: boolean;
  explanation: string;
  transformed?: string; // e.g. "abierto" or "la mano"
}

interface MarkerInfo {
  marker: string;
  translation: string;
  example: string;
}

// --- Data ---

const GENDER_WORDS: WordItem[] = [
  { word: "Problema", isException: true, explanation: "Հունական -ma վերջավորությամբ բառերը արական են:", transformed: "el problema" },
  { word: "Libro", isException: false, explanation: "Կանոնավոր արական բառ (-o):", transformed: "el libro" },
  { word: "Mano", isException: true, explanation: "-o-ով ավարտվող բացառություն (իգական):", transformed: "la mano" },
  { word: "Mesa", isException: false, explanation: "Կանոնավոր իգական բառ (-a):", transformed: "la mesa" },
  { word: "Mapa", isException: true, explanation: "-a-ով ավարտվող արական բացառություն:", transformed: "el mapa" },
  { word: "Foto", isException: true, explanation: "Կրճատված 'fotografía'-ից (իգական):", transformed: "la foto" },
  { word: "Día", isException: true, explanation: "-a-ով ավարտվող արական բացառություն:", transformed: "el día" },
  { word: "Radio", isException: true, explanation: "Իգական սեռի բացառություն:", transformed: "la radio" },
  { word: "Coche", isException: false, explanation: "Կանոնավոր արական բառ (-e):", transformed: "el coche" },
  { word: "Idioma", isException: true, explanation: "Հունական -ma = արական:", transformed: "el idioma" },
  { word: "Moto", isException: true, explanation: "Կրճատված 'motocicleta'-ից (իգական):", transformed: "la moto" },
  { word: "Planeta", isException: true, explanation: "-a-ով ավարտվող արական բացառություն:", transformed: "el planeta" },
  { word: "Flor", isException: true, explanation: "-or վերջավորությամբ իգական բացառություն:", transformed: "la flor" },
  { word: "Clima", isException: true, explanation: "Հունական -ma = արական:", transformed: "el clima" },
  { word: "Sofá", isException: true, explanation: "-a-ով ավարտվող արական բացառություն:", transformed: "el sofá" }
];

const PARTICIPLE_WORDS: WordItem[] = [
  { word: "Abrir", isException: true, explanation: "Անկանոն դերբայ:", transformed: "abierto" },
  { word: "Comer", isException: false, explanation: "Կանոնավոր դերբայ (-ido):", transformed: "comido" },
  { word: "Decir", isException: true, explanation: "Անկանոն դերբայ:", transformed: "dicho" },
  { word: "Hablar", isException: false, explanation: "Կանոնավոր դերբայ (-ado):", transformed: "hablado" },
  { word: "Escribir", isException: true, explanation: "Անկանոն դերբայ:", transformed: "escrito" },
  { word: "Vivir", isException: false, explanation: "Կանոնավոր դերբայ (-ido):", transformed: "vivido" },
  { word: "Hacer", isException: true, explanation: "Անկանոն դերբայ:", transformed: "hecho" },
  { word: "Morir", isException: true, explanation: "Անկանոն դերբայ:", transformed: "muerto" },
  { word: "Poner", isException: true, explanation: "Անկանոն դերբայ:", transformed: "puesto" },
  { word: "Romper", isException: true, explanation: "Անկանոն դերբայ:", transformed: "roto" },
  { word: "Ver", isException: true, explanation: "Անկանոն դերբայ:", transformed: "visto" },
  { word: "Volver", isException: true, explanation: "Անկանոն դերբայ:", transformed: "vuelto" },
  { word: "Ser", isException: false, explanation: "Կանոնավոր դերբայ (-ido):", transformed: "sido" },
  { word: "Cubrir", isException: true, explanation: "Անկանոն դերբայ:", transformed: "cubierto" },
  { word: "Freír", isException: true, explanation: "Անկանոն դերբայ:", transformed: "frito" }
];

const DICTIONARY_MARKERS: MarkerInfo[] = [
  { marker: "Hoy", translation: "Այսօր", example: "Hoy he comido mucho." },
  { marker: "Esta mañana", translation: "Այս առավոտ", example: "Esta mañana he ido al cine." },
  { marker: "Esta semana", translation: "Այս շաբաթ", example: "Esta semana hemos estudiado mucho." },
  { marker: "Este mes", translation: "Այս ամիս", example: "Este mes no ha llovido." },
  { marker: "Este año", translation: "Այս տարի", example: "Este año he aprendido español." },
  { marker: "Ya", translation: "Արդեն", example: "Ya he terminado mis deberes." },
  { marker: "Todavía no", translation: "Դեռ ոչ", example: "Todavía no he visto la película." },
  { marker: "Alguna vez", translation: "Երբևէ", example: "¿Has estado alguna vez en Madrid?" },
  { marker: "Nunca", translation: "Երբեք", example: "Nunca he probado el caviar." },
  { marker: "Hace poco", translation: "Քիչ առաջ", example: "He hablado con él hace poco." },
  { marker: "Últimamente", translation: "Վերջերս", example: "Últimamente no duermo bien." },
  { marker: "Recientemente", translation: "Վերջերս / Նորերս", example: "He comprado un coche recientemente." },
  { marker: "Hace un rato", translation: "Մի փոքր առաջ", example: "Han salido hace un rato." }
];

const MARKER_QUIZ = [
    { id: 1, word: "Hoy", sentence: "Այսօր (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Այսօրը դեռ չավարտված ժամանակ է:" },
    { id: 2, word: "Ayer", sentence: "Երեկ (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "No", explanation: "'Ayer'-ը միշտ Indefinido է:" },
    { id: 3, word: "Esta semana", sentence: "Այս շաբաթ (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "'Esta' խմբի բառերը միշտ Perfecto-ի հետ են:" },
    { id: 4, word: "Hace dos días", sentence: "Երկու օր առաջ (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "No", explanation: "Այն ավարտված կոնկրետ ժամանակ է (Indefinido):" },
    { id: 5, word: "Ya", sentence: "Արդեն (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Ya-ն հաճախ օգտագործվում է իրադարձության ավարտը նշելու համար:" },
    { id: 6, word: "Todavía no", sentence: "Դեռ ոչ (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Օգտագործվում է մինչև հիմա չկատարված գործողությունների համար:" },
    { id: 7, word: "Anoche", sentence: "Երեկ գիշեր (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "No", explanation: "Anoche = Indefinido." },
    { id: 8, word: "Alguna vez", sentence: "Երբևէ (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Կյանքի փորձի համար:" },
    { id: 9, word: "Nunca", sentence: "Երբեք (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Փորձի բացակայության համար:" },
    { id: 10, word: "Hace poco", sentence: "Քիչ առաջ (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Վերջերս կատարված գործողություն:" },
    { id: 11, word: "En 2010", sentence: "2010-ին (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "No", explanation: "Կոնկրետ տարեթիվը Indefinido է:" },
    { id: 12, word: "Este mes", sentence: "Այս ամիս (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Դեռ չի ավարտվել:" },
    { id: 13, word: "Siempre", sentence: "Միշտ (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Մինչև հիմա շարունակվող երևույթների համար:" },
    { id: 14, word: "Últimamente", sentence: "Վերջերս (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "Sí", explanation: "Վերջին շրջանի իրադարձություններ:" },
    { id: 15, word: "El lunes pasado", sentence: "Անցյալ երկուշաբթի (Pretérito Perfecto-ի նշան է?):", options: ["Sí", "No"], correctAnswer: "No", explanation: "Անցյալ շաբաթվա օրը Indefinido է:" }
];

// --- Components ---

const GameCard = ({ type, onClick, title, icon, desc, color }: { type: GameType; onClick: () => void; title: string, icon: any, desc: string, color: string }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`${color} p-6 rounded-[2rem] border-2 border-transparent hover:border-slate-200 flex flex-col items-center text-center space-y-4 shadow-sm transition-all`}
    >
      <div className="p-4 bg-white rounded-2xl shadow-sm">
        {React.cloneElement(icon as any, { size: 40 })}
      </div>
      <div>
        <h3 className="font-bold text-slate-800 text-xl">{title}</h3>
        <p className="text-slate-500 text-sm mt-1">{desc}</p>
      </div>
    </motion.button>
  );
};

const SelectionGame = ({ items, title, onExit }: { items: WordItem[]; title: string; onExit: () => void }) => {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState({ correct: 0, wrong: 0, missed: 0 });

  const toggleSelect = (idx: number) => {
    if (showResults) return;
    setSelectedIndices(prev => 
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const checkResults = () => {
    let c = 0, w = 0, m = 0;
    items.forEach((item, idx) => {
      const isSelected = selectedIndices.includes(idx);
      if (item.isException && isSelected) c++;
      if (!item.isException && isSelected) w++;
      if (item.isException && !isSelected) m++;
    });
    setScore({ correct: c, wrong: w, missed: m });
    setShowResults(true);
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black text-slate-800 mb-2 uppercase tracking-tight">{title}</h2>
        <p className="text-slate-500 font-medium">Ընտրիր բոլոր բացառությունները (Selecciona las excepciones):</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-10">
        {items.map((item, idx) => {
          const isSelected = selectedIndices.includes(idx);
          let bgColor = "bg-white";
          let borderColor = "border-slate-100";
          let textColor = "text-slate-700";

          if (showResults) {
            if (item.isException) {
              bgColor = isSelected ? "bg-green-500" : "bg-green-100";
              borderColor = "border-green-600";
              textColor = isSelected ? "text-white" : "text-green-800";
            } else if (isSelected) {
              bgColor = "bg-red-500";
              borderColor = "border-red-600";
              textColor = "text-white";
            }
          } else {
            if (isSelected) {
              bgColor = "bg-slate-900";
              borderColor = "border-slate-900";
              textColor = "text-white";
            }
          }

          return (
            <motion.button
              key={idx}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleSelect(idx)}
              className={`p-4 rounded-2xl border-2 font-bold text-lg transition-all ${bgColor} ${borderColor} ${textColor} shadow-sm h-24 flex items-center justify-center text-center`}
            >
              {item.word}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {showResults && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900 text-white p-8 rounded-[2.5rem] mb-10 shadow-2xl"
          >
            <div className="flex justify-around mb-8 border-b border-slate-700 pb-6">
                <div className="text-center font-black">
                    <div className="text-green-400 text-3xl">{score.correct}</div>
                    <div className="text-xs uppercase tracking-widest text-slate-400">Ճիշտ</div>
                </div>
                <div className="text-center font-black">
                    <div className="text-red-400 text-3xl">{score.wrong}</div>
                    <div className="text-xs uppercase tracking-widest text-slate-400">Սխալ</div>
                </div>
                <div className="text-center font-black">
                    <div className="text-yellow-400 text-3xl">{score.missed}</div>
                    <div className="text-xs uppercase tracking-widest text-slate-400">Բաց թողած</div>
                </div>
            </div>

            <div className="space-y-4 max-h-60 overflow-y-auto pr-4 custom-scrollbar">
                <h4 className="font-bold flex items-center gap-2 text-slate-300"><Info size={18}/> Բոլոր բառերի ձևերը:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {items.map((it, i) => (
                        <div key={i} className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                            <span className="font-black text-slate-400">{it.word}:</span> <span className="text-yellow-400 font-bold">{it.transformed}</span>
                            <p className="text-xs text-slate-500 mt-1">{it.explanation}</p>
                        </div>
                    ))}
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-4">
        {!showResults ? (
            <button 
                onClick={checkResults}
                className="flex-1 bg-spanish-red text-white py-5 rounded-[1.5rem] font-black text-xl shadow-xl shadow-red-100 hover:bg-red-700 transition-all active:scale-95"
            >
                ՍՏՈՒԳԵԼ
            </button>
        ) : (
            <button 
                onClick={onExit}
                className="flex-1 bg-slate-900 text-white py-5 rounded-[1.5rem] font-black text-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95"
            >
                <RotateCcw size={20} /> ՓՈՐՁԵԼ ՆՈՐԻՑ
            </button>
        )}
        <button 
            onClick={onExit}
            className="px-8 bg-white border-2 border-slate-200 text-slate-400 py-5 rounded-[1.5rem] font-black text-xl hover:bg-slate-50 transition-all"
        >
            <Home size={24} />
        </button>
      </div>
    </div>
  );
};

const Quiz = ({ questions, title, onExit }: { questions: any[]; title: string; onExit: () => void }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[currentIdx];

  const handleSelect = (option: string) => {
    if (showResult) return;
    setSelected(option);
  };

  const check = () => {
    if (selected === question.correctAnswer) setScore(s => s + 1);
    setShowResult(true);
  };

  const next = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(i => i + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-12 rounded-[2rem] shadow-2xl text-center max-w-lg mx-auto border border-slate-100">
        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Star size={48} className="text-blue-500 fill-current" />
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-2">Գերազանց է:</h2>
        <p className="text-slate-500 text-lg mb-8">Քո արդյունքը՝ {score} / {questions.length}</p>
        <button onClick={onExit} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-lg">
          <Home size={20} /> Վերադառնալ գլխավոր մենյու
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-slate-400 font-bold uppercase text-xs tracking-widest">{title}</h2>
        <div className="flex gap-4">
            <span className="text-slate-400 font-bold text-xs">Հարց {currentIdx + 1}/{questions.length}</span>
            <span className="text-blue-500 font-bold text-xs text-right">Միավոր՝ {score}</span>
        </div>
      </div>

      <motion.div key={currentIdx} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-50">
        <div className="mb-6 flex justify-center">
            <span className="px-5 py-2 bg-slate-100 text-slate-700 rounded-full font-black text-lg uppercase tracking-tight">
                {question.word}
            </span>
        </div>
        
        <h3 className="text-2xl font-bold text-slate-800 mb-10 text-center leading-snug">
          {question.sentence}
        </h3>

        <div className="grid gap-4 grid-cols-2">
          {question.options.map((opt: string) => (
            <button
              key={opt}
              onClick={() => handleSelect(opt)}
              className={`p-6 rounded-2xl text-center border-2 transition-all font-bold text-lg
                ${selected === opt ? 'border-slate-900 bg-slate-50' : 'border-slate-100 hover:border-slate-200'}
                ${showResult && opt === question.correctAnswer ? 'border-green-500 bg-green-50 text-green-700' : ''}
                ${showResult && selected === opt && opt !== question.correctAnswer ? 'border-red-500 bg-red-50 text-red-700' : ''}
              `}
            >
              {opt}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {showResult && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="mt-8 p-6 bg-blue-50 rounded-3xl text-slate-700 text-sm border-l-4 border-blue-900 flex gap-4">
              <Info size={24} className="shrink-0 text-blue-400" />
              <div>
                <p className="font-bold mb-1 italic">Բացատրություն:</p>
                <p>{question.explanation}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10">
          {!showResult ? (
            <button
              disabled={!selected}
              onClick={check}
              className="w-full bg-blue-600 text-white py-5 rounded-[1.5rem] font-black text-xl shadow-xl shadow-blue-100 disabled:opacity-30 transition-all active:scale-95"
            >
              ՍՏՈՒԳԵԼ
            </button>
          ) : (
            <button
              onClick={next}
              className="w-full bg-slate-900 text-white py-5 rounded-[1.5rem] font-black text-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-slate-200"
            >
              {currentIdx === questions.length - 1 ? "ԱՎԱՐՏԵԼ" : "ՀԱՋՈՐԴԸ"} <ChevronRight size={24} />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const Dictionary = () => {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredMarkers = DICTIONARY_MARKERS.filter(m => 
        m.marker.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.translation.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-50">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                    <List className="text-spanish-red" /> Բոլոր Ժամանակային Նշանները
                </h2>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Փնտրել..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 pr-6 py-3 bg-slate-100 rounded-full border-2 border-transparent focus:border-spanish-red outline-none transition-all font-medium"
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-slate-100 text-slate-400 uppercase text-xs tracking-widest">
                            <th className="py-4 px-4">Մարկեր (Español)</th>
                            <th className="py-4 px-4">Թարգմանություն (ARM)</th>
                            <th className="py-4 px-4">Օրինակ (Ejemplo)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredMarkers.map((m, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors group">
                                <td className="py-5 px-4 font-black text-slate-800 group-hover:text-spanish-red transition-colors">{m.marker}</td>
                                <td className="py-5 px-4 font-medium text-slate-500">{m.translation}</td>
                                <td className="py-5 px-4 italic text-slate-400 text-sm">{m.example}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filteredMarkers.length === 0 && (
                <div className="text-center py-10 text-slate-400 font-bold">
                    Ոչինչ չի գտնվել:
                </div>
            )}
        </div>
    );
};

export default function App() {
  const [activeGame, setActiveGame] = useState<GameType | null>(null);

  return (
    <div className="min-h-screen bg-[#FDFCFB] pb-24 text-slate-900">
      <header className="h-20 flex items-center px-8 border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto w-full flex justify-between items-center">
            <button onClick={() => setActiveGame(null)} className="flex items-center gap-3 text-2xl font-black tracking-tighter text-slate-900">
                <div className="bg-slate-900 text-white p-2 rounded-xl">
                    <BookOpen size={24} />
                </div>
                ԻՍՊԱՆԵՐԵՆԻ ԲԱՑԱՌՈՒԹՅՈՒՆՆԵՐ
            </button>
            {activeGame && (
               <button onClick={() => setActiveGame(null)} className="p-3 hover:bg-slate-100 rounded-full transition-colors">
                   <Home size={24} className="text-slate-400" />
               </button>
            )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-16">
        {!activeGame ? (
          <div className="space-y-20">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-8 tracking-tight leading-tight uppercase">Տեղյա՛կ եղիր ԲԱՑԱՌԻԿԻՆ:</h1>
              <p className="text-xl text-slate-400 font-medium max-w-2xl mx-auto">Կատարելագործիր քո Իսպաներենը բացառությունների և ժամանակային նշանների միջոցով:</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <GameCard 
                type="gender" 
                onClick={() => setActiveGame("gender")} 
                title="Սեռի Բացառություններ" 
                icon={<ShieldAlert className="text-red-500" />} 
                desc="Ընտրիր 15 բառերից բացառիկները" 
                color="bg-red-50"
              />
              <GameCard 
                type="participles" 
                onClick={() => setActiveGame("participles")} 
                title="Անկանոն Դերբայներ" 
                icon={<Zap className="text-yellow-500" />} 
                desc="Բացահայտիր Participio-ների անկանոնները" 
                color="bg-yellow-50"
              />
              <GameCard 
                type="markers" 
                onClick={() => setActiveGame("markers")} 
                title="Marcadores Temporales" 
                icon={<Timer className="text-blue-500" />} 
                desc="Սովորիր ճանաչել Perfecto-ն" 
                color="bg-blue-50"
              />
            </div>

            <Dictionary />

            <div className="bg-slate-900 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                   <Zap size={120} />
               </div>
               <h3 className="text-3xl font-black mb-8 flex items-center gap-3"><Info /> Pretérito Perfecto</h3>
               <div className="grid md:grid-cols-2 gap-12">
                  <div className="space-y-4">
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Կազմություն</p>
                      <p className="text-lg leading-relaxed text-slate-200 font-medium">
                        Օգտագործիր <span className="text-yellow-400">HABER</span> (he, has, ha...) + <span className="text-yellow-400">PARTICIPIO</span>:
                        <br/>-AR → <span className="text-red-400">-ado</span>
                        <br/>-ER/IR → <span className="text-red-400">-ido</span>
                      </p>
                  </div>
                  <div className="space-y-4">
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Երբ ենք օգտագործում</p>
                      <p className="text-lg leading-relaxed text-slate-200 font-medium">
                        Երբ գործողությունը տեղի է ունեցել անցյալում, բայց <span className="text-yellow-400">ժամանակը դեռ չի ավարտվել</span> (այսօր, այս շաբաթ) կամ կապ ունի ներկայի հետ:
                      </p>
                  </div>
               </div>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeGame === "markers" ? (
                <motion.div key="markers" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <Quiz questions={MARKER_QUIZ} title="Marcadores Temporales" onExit={() => setActiveGame(null)} />
                </motion.div>
            ) : activeGame === "gender" ? (
                <motion.div key="gender" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <SelectionGame items={GENDER_WORDS} title="Սեռի Բացառություններ" onExit={() => setActiveGame(null)} />
                </motion.div>
            ) : (
                <motion.div key="participles" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <SelectionGame items={PARTICIPLE_WORDS} title="Անկանոն Դերբայներ" onExit={() => setActiveGame(null)} />
                </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      <footer className="max-w-6xl mx-auto px-8 py-12 text-center text-slate-300 font-bold text-sm border-t">
         <p>ԱՐՏԱԿԱՐԳ ԻՍՊԱՆԵՐԵՆ — 2026 | ԻԿՈՆԻԿ ՈՒՍՈՒՑՈՒՄ</p>
      </footer>
    </div>
  );
}
