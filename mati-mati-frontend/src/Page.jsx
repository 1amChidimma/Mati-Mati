import { useState, useRef, useEffect } from "react";
import Button from "./components/Button";
import AnimationCanvas from "./animationEngine/MathAnimationCanvas";

const BASE_URL = 'http://127.0.0.1:8000';

const API_ENDPOINTS = {
  en: {
    text: '/math/english/text',
    speech: '/math/english/speech',
  },
  ig: {
    text: '/math/igbo/text',
    speech: '/math/igbo/speech',
  },
};

const TRANSLATIONS = {
  en: {
    appTagline: "Learn Math with Your Voice",
    sectionTitle: "Ask MATI MATI",
    sectionDesc: "Speak in English or Igbo, then watch the answer become an animation.",
    tapSpeak: "Tap and Speak",
    example: 'Example: "What is 2 plus 3?"',
    inputPlaceholder: "Or type a math question here...",
    inputLabel: "English",
    showAnimation: "Show Animation ✨",
    loading: "Loading...",
    animTitle: "Animation",
    animDesc: "Your math story appears here.",
    whatYouSaid: "🗣️ What You Said",
    waitingInput: "Waiting for input...",
    answer: "✅ MATI MATI Answer",
    waiting: "Waiting...",
    replay: "🔁 Replay",
    hearAnswer: "🔊 Hear Answer",
    tryAnother: "🎲 Try Another",
    clear: "🧹 Clear",
    discard: "Discard",
    answerPrefix: "Answer: ",
    discardConfirm: "Recording discarded.",
  },
  ig: {
    appTagline: "Mụta Mgbakọ n'olu gị",
    sectionTitle: "Jụọ MATI MATI",
    sectionDesc: "Kwuo n'Bekee ma ọ bụ Igbo, wee lee ihe ngosipụta ọnụọgụ.",
    tapSpeak: "Pịa wee kwuo",
    example: 'Ihe atụ: "Gịnị bụ 2 na 3?"',
    inputPlaceholder: "Ma ọ bụ dee ajụjụ mgbakọ ebe a...",
    inputLabel: "Igbo",
    showAnimation: "Gosipụta Ihe Ngosipụta ✨",
    loading: "Na-ebugharị...",
    animTitle: "Ihe Ngosipụta",
    animDesc: "Akụkọ mgbakọ gị pụtara ebe a.",
    whatYouSaid: "🗣️ Ihe Ị Kwuọ",
    waitingInput: "Na-atọ ụzọ ntinye...",
    answer: "✅ Azịza MATI MATI",
    waiting: "Na-atọ ụzọ...",
    replay: "🔁 Grụọ Ọzọ",
    hearAnswer: "🔊 Nụ Azịza",
    tryAnother: "🎲 Nwalee Ọzọ",
    clear: "🧹 Hichapụ",
    discard: "Hepụ",
    answerPrefix: "Azịza: ",
    discardConfirm: "Idenye ọdịbara ezoro ezo.",
  }
};

// Formats steps from any backend response into what AnimationPlayer expects
const formatSteps = (data) =>
  data.steps.map(step => ({
    ...step,
    operation: data.entity?.value,
    left: data.entity?.left?.value,
    right: data.entity?.right?.value
  }));

export default function MatiMatiPage() {
  const [language, setLanguage] = useState("en");
  const [dark, setDark] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [question, setQuestion] = useState("");
  const [animationSteps, setAnimationSteps] = useState([]);
  const [resetKey, setResetKey] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.body.style.background = dark ? '#0f1117' : '';
  }, [dark]);

  const handleLanguageToggle = (lang) => {
    setLanguage(lang);
    setDark(lang === 'ig');
  };

  const processQuestion = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const endpoint = `${BASE_URL}${API_ENDPOINTS[language].text}`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: question })
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const data = await response.json();
      setResult(data);
      setTranscript(question);

      if (data.success) {
        setAnimationSteps(formatSteps(data));
      } else {
        setError(data.message || 'Could not process question.');
        setAnimationSteps([]);
      }
    } catch (err) {
      setError('Could not connect to backend: ' + err.message);
      setAnimationSteps([]);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access failed:", err);
    }
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const discardRecording = () => {
    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.onstop = null;
      mediaRecorder.stop();
    }
    stopStream();
    audioChunksRef.current = [];
    mediaRecorderRef.current = null;
    setIsRecording(false);
  };

  const stopRecording = async () => {
    const mediaRecorder = mediaRecorderRef.current;
    if (!mediaRecorder) return;
    mediaRecorder.stop();
    mediaRecorder.onstop = async () => {
      try {
        setLoading(true);
        setError(null);
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const formData = new FormData();
        formData.append("audio", audioBlob, "recording.webm");

        const endpoint = `${BASE_URL}${API_ENDPOINTS[language].speech}`;

        const response = await fetch(endpoint, { method: "POST", body: formData });

        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        const data = await response.json();
        setResult(data);

        const tx = data.transcript || "";
        setTranscript(tx);

        if (data.success) {
          setAnimationSteps(formatSteps(data));
        } else {
          setError(data.message || 'Could not process speech.');
          setAnimationSteps([]);
        }
      } catch (err) {
        setError('Could not connect to backend: ' + err.message);
        setAnimationSteps([]);
      } finally {
        setLoading(false);
        stopStream();
      }
    };
    setIsRecording(false);
  };

  const handleReplay = () => {
    // Force AnimationCanvas to remount and replay with the same steps
    setResetKey(k => k + 1);
  };

  const handleTryAnother = () => {
    setQuestion('');
    setTranscript('');
    setResult(null);
    setError(null);
    document.getElementById('question')?.focus();
  };

  const handleClear = () => {
    setQuestion('');
    setTranscript('');
    setAnimationSteps([]);
    setResult(null);
    setError(null);
    setResetKey(k => k + 1);
    document.getElementById('question')?.focus();
  };

  const lastAnswer = result?.steps?.[result.steps.length - 1]?.value;

  const theme = {
    bg: dark ? 'bg-[#0f1117]' : 'bg-slate-50',
    text: dark ? 'text-slate-100' : 'text-slate-800',
    headerBg: dark ? 'bg-[#0f1117]/95' : 'bg-slate-50/95',
    cardBg: dark ? 'bg-[#1a1d27] border-slate-700' : 'bg-white border-slate-200',
    innerBg: dark ? 'bg-[#13151f] border-slate-700' : 'bg-slate-50 border-transparent',
    inputClass: dark
      ? 'bg-[#0f1117] border-slate-600 text-slate-100 placeholder:text-slate-600 focus:border-blue-400'
      : 'border-slate-300 text-slate-800 placeholder:text-slate-300 focus:border-blue-600',
    micAreaBg: dark ? 'bg-[#13151f]' : 'bg-slate-50',
    metaCardBg: dark ? 'bg-[#13151f] border-slate-700' : 'bg-slate-50 border-slate-200',
    mutedText: dark ? 'text-slate-400' : 'text-slate-500',
    bodyText: dark ? 'text-slate-300' : 'text-slate-600',
    pillBtn: dark
      ? 'border border-slate-600 text-slate-300 hover:bg-slate-700 rounded-full px-4 py-2 text-sm transition-colors'
      : 'border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-full px-4 py-2 text-sm transition-colors',
    langActive: 'bg-blue-600 text-white rounded-full px-4 py-1 text-sm font-medium',
    langInactive: dark
      ? 'text-slate-400 rounded-full px-4 py-1 text-sm hover:text-slate-200 transition-colors'
      : 'text-slate-500 rounded-full px-4 py-1 text-sm hover:text-slate-700 transition-colors',
  };

  return (
    <main className={`min-h-screen transition-colors duration-300 ${theme.bg} ${theme.text}`}>
      <div className="mx-auto grid min-h-screen w-[min(1180px,94%)] grid-rows-[auto_1fr_auto] gap-3 pb-4">

        {/* ── Header ── */}
        <header className={`sticky top-0 z-50 flex items-center justify-between gap-4 ${theme.headerBg} py-3 backdrop-blur-md transition-colors duration-300`}>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-600 text-xl text-white">
              🧮
            </div>
            <div>
              <h1 className="font-heading m-0 text-3xl font-bold leading-none text-blue-600">
                MATI MATI
              </h1>
              <p className={`mt-1 text-sm ${theme.mutedText} transition-colors duration-300`}>
                {t.appTagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex rounded-full border p-1 transition-colors duration-300 ${dark ? 'border-slate-700 bg-[#1a1d27]' : 'border-slate-200 bg-white'}`}>
              <button
                className={language === 'en' ? theme.langActive : theme.langInactive}
                onClick={() => handleLanguageToggle('en')}
              >
                English
              </button>
              <button
                className={language === 'ig' ? theme.langActive : theme.langInactive}
                onClick={() => handleLanguageToggle('ig')}
              >
                Igbo
              </button>
            </div>
            <div className={`grid h-10 w-10 place-items-center rounded-full text-lg transition-colors duration-300 ${dark ? 'bg-slate-700' : 'bg-slate-200'}`}>
              😊
            </div>
          </div>
        </header>

        {/* ── Main content ── */}
        <section className="grid min-h-0 justify-items-center gap-4 lg:grid-cols-[0.78fr_1.22fr]">

          {/* Left panel */}
          <div className={`grid w-full max-w-[380px] content-start gap-4 rounded-3xl border ${theme.cardBg} p-4 transition-colors duration-300`}>
            <div>
              <h2 className="font-heading mb-1 text-xl font-bold">{t.sectionTitle}</h2>
              <p className={`text-sm leading-relaxed ${theme.mutedText}`}>{t.sectionDesc}</p>
            </div>

            {/* Mic area */}
            <div className={`flex flex-col items-center gap-2 rounded-3xl ${theme.micAreaBg} px-4 py-3 text-center transition-colors duration-300`}>
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`grid h-16 w-16 place-items-center rounded-full text-3xl transition-all duration-200 ${isRecording ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/40' : 'bg-blue-600 hover:bg-blue-700'}`}
                aria-label={isRecording ? 'Stop recording' : 'Start recording'}
              >
                {isRecording ? '⏹️' : '🎤'}
              </button>

              <strong className="font-medium text-blue-500">{t.tapSpeak}</strong>
              <span className={`text-xs ${theme.mutedText}`}>{t.example}</span>

              {isRecording && (
                <button
                  onClick={discardRecording}
                  className="mt-1 text-xs text-red-400 hover:text-red-300 underline transition-colors"
                >
                  {t.discard}
                </button>
              )}
            </div>

            {/* Text input */}
            <div>
              <label htmlFor="question" className={`block text-xs font-medium mb-1 ${theme.mutedText}`}>
                {t.inputLabel}
              </label>
              <input
                id="question"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && processQuestion()}
                placeholder={t.inputPlaceholder}
                className={`mb-3 w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors duration-300 ${theme.inputClass}`}
              />
              <button
                onClick={processQuestion}
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                {loading ? t.loading : t.showAnimation}
              </button>
            </div>

            {/* Error display */}
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3">
                <p className="text-red-600 text-sm">⚠️ {error}</p>
              </div>
            )}
          </div>

          {/* Right panel — animation */}
          <div className={`grid w-full max-w-[760px] min-h-0 grid-rows-[auto_1fr_auto] gap-3 rounded-3xl border ${theme.cardBg} p-4 lg:max-w-none lg:p-5 transition-colors duration-300`}>
            <div>
              <h2 className="font-heading mb-2 text-2xl font-bold">{t.animTitle}</h2>
              <p className={`text-sm leading-relaxed ${theme.mutedText}`}>{t.animDesc}</p>
            </div>

            <div className={`relative flex min-h-[380px] items-center justify-center rounded-3xl overflow-hidden ${theme.innerBg} p-5 lg:min-h-[430px] transition-colors duration-300`}>
              <AnimationCanvas
                key={resetKey}
                steps={animationSteps}
                language={language}
              />

              {loading && (
                <div className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 backdrop-blur-sm transition-all duration-300 ${dark ? 'bg-[#13151f]/80' : 'bg-slate-50/80'}`}>
                  <div className="flex gap-2" aria-label="Loading">
                    {[0, 1, 2].map(i => (
                      <span
                        key={i}
                        className="h-3 w-3 rounded-full bg-blue-500"
                        style={{
                          animation: `bounce 1.2s ease-in-out infinite`,
                          animationDelay: `${i * 0.2}s`
                        }}
                      />
                    ))}
                  </div>
                  <p className={`text-sm font-medium ${theme.text}`}>{t.loading}</p>
                </div>
              )}
            </div>

            {/* What you said / answer */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className={`rounded-2xl border ${theme.metaCardBg} p-3 transition-colors duration-300`}>
                <h3 className="font-heading mb-2 font-bold">{t.whatYouSaid}</h3>
                <p className={`text-sm leading-relaxed ${theme.bodyText}`}>
                  "{transcript || t.waitingInput}"
                </p>
              </div>
              <div className={`rounded-2xl border ${theme.metaCardBg} p-3 transition-colors duration-300`}>
                <h3 className="font-heading mb-2 font-bold">{t.answer}</h3>
                <p className={`text-sm leading-relaxed ${theme.bodyText}`}>
                  {lastAnswer !== undefined ? `${t.answerPrefix}${lastAnswer}` : t.waiting}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Bottom buttons ── */}
        <section className="flex flex-wrap justify-center gap-2">
          <button className={theme.pillBtn} onClick={handleReplay}>
            {t.replay}
          </button>
          <button className={`${theme.pillBtn} opacity-40 cursor-not-allowed`} disabled>
            {t.hearAnswer}
          </button>
          <button className={theme.pillBtn} onClick={handleTryAnother}>
            {t.tryAnother}
          </button>
          <button className={theme.pillBtn} onClick={handleClear}>
            {t.clear}
          </button>
        </section>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-10px); opacity: 1; }
        }
      `}</style>
    </main>
  );
}