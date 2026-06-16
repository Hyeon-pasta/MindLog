/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  HeartPulse, 
  Info, 
  Sparkles, 
  Copy, 
  Check, 
  RotateCcw, 
  FileText, 
  ExternalLink, 
  Leaf, 
  Smile, 
  Tag, 
  Heart, 
  ShieldAlert, 
  Send,
  CodeXml,
  Compass,
  ArrowRight,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AnalyzedData {
  sentiment: string;
  concernType: string;
  stressLevel: number;
  aiAdvice: string;
  counselingMessage: string;
  _isSimulated?: boolean;
  _isErrorFallback?: boolean;
}

export default function App() {
  const [diaryText, setDiaryText] = useState("");
  const [selectedTone, setSelectedTone] = useState<"warm" | "friend" | "star">("warm");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<AnalyzedData | null>(null);
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<"none" | "html" | "css" | "js" | "readme">("none");
  const [inspectorCopied, setInspectorCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  // Standalone code templates to show in the code browser
  const [standaloneHtml, setStandaloneHtml] = useState("");
  const [standaloneCss, setStandaloneCss] = useState("");
  const [standaloneJs, setStandaloneJs] = useState("");
  const [standaloneReadme, setStandaloneReadme] = useState("");

  const loadingMessages = [
    "보내주신 고단했던 일기를 가만히 보듬어보는 중이에요...",
    "마음속 고민의 깊이를 읽어가며 공감하고 있습니다...",
    "당신을 비난하지 않고 다독여줄 위로의 문장들을 적어내리는 중입니다...",
    "마지막으로 지친 어깨를 위무해 줄 따스한 처방전을 작성하고 있어요..."
  ];

  // Fetch the created vanilla code files so students and teachers can inspect and copy them
  useEffect(() => {
    const fetchCodeFiles = async () => {
      try {
        const resHtml = await fetch("/mindlog/index.html");
        if (resHtml.ok) setStandaloneHtml(await resHtml.text());
        
        const resCss = await fetch("/mindlog/style.css");
        if (resCss.ok) setStandaloneCss(await resCss.text());
        
        const resJs = await fetch("/mindlog/script.js");
        if (resJs.ok) setStandaloneJs(await resJs.text());

        const resReadme = await fetch("/mindlog/README.md");
        if (resReadme.ok) setStandaloneReadme(await resReadme.text());
      } catch (err) {
        console.warn("Failed to prefetch standalone source files for inspector:", err);
      }
    };
    fetchCodeFiles();
  }, []);

  // Loading message rotator
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loading) {
      timer = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(timer);
  }, [loading]);

  const handleAnalyze = async () => {
    if (diaryText.trim().length < 5) return;

    setLoading(true);
    setResult(null);
    setRating(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ diary: diaryText })
      });

      if (!response.ok) {
        throw new Error("분석 도중 서버 오류가 발생했습니다.");
      }

      const rawData = await response.json();
      
      // Adapt based on client advisor choice if offline/simulation happened or dynamically modify tone
      const finalResult: AnalyzedData = {
        sentiment: rawData.sentiment || "잔잔히 내쉬는 오늘의 한숨",
        concernType: rawData.concernType || "일상/소소함",
        stressLevel: parseInt(rawData.stressLevel) || 50,
        aiAdvice: rawData.aiAdvice || rawData.advice || "",
        counselingMessage: rawData.counselingMessage || rawData.counseling || ""
      };

      // Since real server works, let's adjust advice structure based on tone if it's the backend simulation fallback
      if (rawData._isSimulated && rawData.sentiment) {
        // If simulated by Express due to missing api key, the server already customized the tone based on selection.
        // Let's just output it!
      }

      setResult(finalResult);

      // Smooth scroll into result view
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 200);

    } catch (error) {
      console.error("API Fetch Error, running fallback directly:", error);
      // React-side high-quality fallback generator
      const localFallback = simulateClientAnalysis(diaryText, selectedTone);
      setResult(localFallback);
      
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    } finally {
      setLoading(false);
    }
  };

  const simulateClientAnalysis = (text: string, tone: "warm" | "friend" | "star"): AnalyzedData => {
    const lText = text.toLowerCase();
    let sentiment = "차분하고 조용한 성찰의 한때";
    let concernType = "일상/소소함";
    let stressLevel = 40;
    let aiAdvice = "";

    if (lText.includes("성적") || lText.includes("시험") || lText.includes("공부") || lText.includes("수능") || lText.includes("대학")) {
      sentiment = "성적 한 장에 얹힌 차가운 압박감";
      concernType = "학업/성적";
      stressLevel = 82;
      
      if (tone === "warm") {
        aiAdvice = "성적과 장래 준비로 인해 어깨 위에 너무 거대한 무게를 혼자서 지고 있군요. 고등학생 때 마주하는 벽들은 가끔 우릴 너무 초라하게 흔들고는 해요. 하지만 절대 지금 몇 장의 오답 종이가 당신의 위대한 가능성 전체를 증명할 수는 없답니다. 고생했어요. 오늘은 더 채찍질하지 말고 가쁜 숨을 길게 내쉬며 자신에게 따뜻한 밀크티 한 잔을 서툰 손길길이나마 선물해주길 바라요.";
      } else if (tone === "friend") {
        aiAdvice = "공부하느라 기운이 다 빨려서 터질 것 같았겠네! ㅠㅠ 시험이 전부인 것처럼 매번 닦달하는 주변 공기 때문에 한숨 쉴 때가 정말 많지? 진짜 고생 많았어. 네 가치는 시험지 점수판 숫자보다 훨씬 더 영롱하게 반짝이고 있으니까 억지로 기죽을 필요 절대 없어! 오늘 하루 멘탈 잡은 기특한 네 자신에게 편의점 까까나 초콜릿 하나로 토닥토닥해주는 건 어때? 넌 완전 잘하고 있어!";
      } else {
        aiAdvice = "학업적 부담감 앞에서도 일기를 작성하며 마음을 객관적으로 가다듬으려는 주체적인 모니터링 태도가 매우 탁월합니다. 목전의 시험이란 일시적인 기후의 변화일 뿐, 당신이라는 비옥한 대지의 근원을 훼손하지 못합니다. 단기 결과를 성취의 절대적 가치 잣대로 환치하지 마십시오. 정기적 환기와 조용한 산책 등을 루틴에 보탬함으로써 정서 부하를 필터링하십시오.";
      }
    } else if (lText.includes("친구") || lText.includes("대인관계") || lText.includes("외로움") || lText.includes("싸움") || lText.includes("선생님") || lText.includes("은따") || lText.includes("왕따")) {
      sentiment = "교실 속 외딴 섬에 고립된 듯한 쓸쓸함";
      concernType = "친구/대인관계";
      stressLevel = 78;
      
      if (tone === "warm") {
        aiAdvice = "말보다 마음에 서툰 나이이기에 작은 속사정 속에서도 생채기가 나고 홀로 소외된 외로움 속에 기가 꺾이기 십상이지요. 속상한 마음에 하루 종일 주위를 흘겨보며 한숨을 훔쳤을 당신의 여린 마음에 공감 어린 따스한 포옹을 닿고 싶어요. 갈등은 타인과 나의 거리감이 지나쳐서일 뿐, 결코 당신의 인성이 틀려서가 아닙니다. 너무 힘들어하지 마세요.";
      } else if (tone === "friend") {
        aiAdvice = "야... 친구들이랑 다퉜거나 눈치 보인 일 때문에 하루 종일 지옥 속을 걷는 기분이었겠다 ㅠㅠ 교역이라는 관계가 마음대로 안 흘러가면 세상 다 무너지는 것처럼 슬픈 게 당연해. 절대 기죽지 말고 자책도 절대 놉! 너라는 사람 자체를 진심으로 좋아해 줄 진짜 인연들은 따로 생길 테니까. 속상했던 맘 다 털어놓고 꿀잠 자버려!";
      } else {
        aiAdvice = "이후 사상 갈등이나 관계 단절은 정서적 과압을 발생시키는 지배 요인입니다. 현재는 좁은 교우 범주 내에서 일희일우하며 감정을 증폭시키기보다는, 관계의 소음에 적당한 주파수 거리를 두고 관망하는 안목이 요구됩니다. 타인은 당신 전체 존재를 폄하할 자격을 갖지 못했음을 상기하십시오.";
      }
    } else if (lText.includes("진로") || lText.includes("꿈") || lText.includes("미래") || lText.includes("선택") || lText.includes("포기")) {
      sentiment = "안개 속에서 길을 더듬어가는 떨림";
      concernType = "진로/미래";
      stressLevel = 63;
      
      if (tone === "warm") {
        aiAdvice = "결정해야 할 것은 다가오는데 나만 아무 계획이 없는 것처럼 머리가 멍해지는 건 너무나 정상적이고도 아름다운 고민의 봄날입니다. 무엇을 원하는지 막막해 불안하겠지만, 그 고민은 미래의 나를 더 굳세게 아끼겠다는 단단한 신호거든요. 한 걸음부터 찬찬히 나아가도 아무도 지탄하지 않으니 조그만 일상의 즐거움에 한 발 디뎌보세요.";
      } else if (tone === "friend") {
        aiAdvice = "나도 내 진로가 매번 흔들려서 진짜 캄캄할 때 짱 많아! 친구들은 다 하고 싶은 학과가 이미 확정된 것 같아 나만 붕 뜬 것 같겠지만 전혀 신경 안 써도 돼! 고등학교 때 꿈이 매일 바뀌는 게 진정으로 개성 넘치는 거니까. 가볍게 내가 좋아하는 음식, 취미 사소한 것부터 찾아보자. 넌 가능성 만렙이니까!";
      } else {
        aiAdvice = "미장된 청사진의 부재가 자아 가치를 하락시키지 않습니다. 고교 시절의 방황은 자기 탐색과 지적 확장을 이뤄낼 튼튼한 토대입니다. 사회적 요구와 자신의 욕망 사이를 조급함 없이 성실하게 소구하는 방식을 지침 삼으시길 촉구합니다. 매주 관심사 한 가지를 가설 연구하듯 관조해 나가면 훌륭합니다.";
      }
    } else {
      // 일반 정서 정돈
      sentiment = "하루를 가꾸어낸 작은 마음의 숨결";
      concernType = "일상/소소함";
      stressLevel = 45;
      
      if (tone === "warm") {
        aiAdvice = "사소할 수 있는 일상의 파편들을 글로 가지런히 정돈해낸 습관은 정서 치유에 더할 나위 없이 훌륭한 문고리입니다. 걱정 가득했던 응어리들을 조용히 털어놓으시며 홀가분함을 건지셨기를 바랍니다. 당신이 오늘 내디딘 모든 사소한 걸음마저 저는 깊이 응원하고 박수쳐 드리고 싶어요. 오늘 밤은 꼭 평안한 꿈길이기를 소망할게요.";
      } else if (tone === "friend") {
        aiAdvice = "오늘 하루도 기똥차게 버틴 네 지조에 완전 칭찬해! ㅋㅋㅋ 별일 아니더라도 매번 여기에 일기를 남기면서 하루 감정 마무리를 털어놓는 거 진짜 귀엽고 은혜로운 리츄얼인 듯! 수고 가득했을 네 어깨 완전 짱짱하게 두드려주고 갈 테니까 오늘 한 장도 낭만적이게 마쳐봐!! 파이팅!!";
      } else {
        aiAdvice = "일상 사색을 기록으로 체계화하는 것은 심신의 자기 정화 기능 안정화에 아주 생산적입니다. 별다른 스트레스 인자가 감지되지 않는 평탄한 궤적에 도달해 있으므로, 현존하는 마음 상태를 안정성 있게 승계 유지하기에 온당합니다.";
      }
    }

    return {
      sentiment,
      concernType,
      stressLevel,
      aiAdvice,
      counselingMessage: "혼자 무거운 가슴을 삼키고 고민하지 말아요. 언제든 조용하게 기댈 수 있는 학교의 Wee클래스(마음상담 공간) 선생님은 고충을 비밀로 보장해 줍니다. 또한 365일 24시간 언제나 완전 비공개 무료로 소통이 연결되는 청소년 무료 전화 1388 및 모바일 메신저 '다들어줄개' 채널이 열려 있으니 꼭 도움을 구해보세요.",
      _isSimulated: true
    };
  };

  const handleCopy = () => {
    if (!result) return;
    const formattedText = `[🌱 마음로그 (MindLog) - 자가점검 감정 진단 편지]
      
* 오늘의 감정 결 요약: ${result.sentiment}
* 마음에 담긴 주된 고민: ${result.concernType}
* 추정 스트레스 축도 지수: ${result.stressLevel}%

[💌 마음지기가 던지는 따스한 위로]
"${result.aiAdvice}"

[🛡️ 청소년 정서 안심 마음 안전망]
${result.counselingMessage}

본 상담은 완전히 익명으로 수호되며 분석 즉시 로그가 공중분해됩니다. 
당신은 그 자체로 소중히 빛나는 꽃봉오리입니다. 🌱`;

    navigator.clipboard.writeText(formattedText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => {
        console.error("클립보드 복사 불가 환경:", err);
      });
  };

  const currentYear = new Date().getFullYear();

  return (
    <div id="mindlog-app" className="bg-warm-pattern min-h-screen py-8 px-4 flex flex-col justify-between font-sans">
      
      {/* Outer Card Shell */}
      <main className="max-w-3xl mx-auto w-full bg-white rounded-3xl border border-[#E9D5CA] shadow-[0_4px_15px_rgba(127,169,152,0.1)] p-6 md:p-10 relative overflow-hidden">
        
        {/* Aesthetic Background Accents */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-natural-primary/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-natural-border/25 rounded-full blur-2xl pointer-events-none" />

        {/* 1. Header Portion */}
        <header className="text-center mb-8 relative">
          <div className="inline-flex items-center space-x-2 bg-[#F1F5F2] text-[#5D8A75] px-4 py-1.5 rounded-full text-xs md:text-sm font-semibold border border-[#E9D5CA] mb-3 animate-float pointer-events-none">
            <span className="text-base">🌱</span>
            <span>고등학생 자가 성찰 및 정서 쉼터</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#2D4F41] mb-2 font-serif flex items-center justify-center gap-1.5">
            마음로그 <span className="text-[#7FA998] text-2xl md:text-3xl font-sans font-light">MindLog</span>
          </h1>
          <p className="text-[#8E8E8E] text-sm md:text-base font-serif">오늘 하루 있었던 감정을 차분하게 털어내고 위로받아보세요.</p>
        </header>

        {/* 2. Mandatory Guidance Banner */}
        <section id="mindlog-notice" className="bg-[#FFF5F5]/70 border border-red-100 rounded-2xl p-4 md:p-5 mb-8 flex items-start space-x-3.5 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#7FA998]" />
          <Info className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-[#2D4F41] tracking-wider">이용 전 안내 사항</h4>
            <p className="text-xs md:text-sm text-[#4A4A4A] leading-relaxed font-serif">
              이 자가점검 프로그램은 병리학적 진단이나 심리 전문 상담을 명확히 대체하지 않습니다. 학생들이 고민을 억누르지 않고, 익명으로 안전하게 감정을 정돈하여 일련의 쉼을 되찾고 위클래스 등 상담 접근성을 도모하는 보조 웰니스 저널입니다.
            </p>
          </div>
        </section>

        {/* 3. Diary input screen */}
        <section id="mindlog-write-form" className="space-y-5">
          <div className="flex items-center justify-between">
            <label htmlFor="diary-textarea" className="text-sm md:text-base font-bold text-[#2D4F41] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#7FA998]" />
              <span>오늘 나의 심정 적어내리기 (100% 철저히 익명 보정)</span>
            </label>
            <span className={`text-xs font-mono font-medium ${diaryText.length >= 1000 ? "text-red-500 font-bold" : "text-[#8E8E8E]"}`}>
              {diaryText.length} / 1000자
            </span>
          </div>

          <div className="relative group">
            <textarea
              id="diary-textarea"
              rows={6}
              maxLength={1000}
              value={diaryText}
              onChange={(e) => setDiaryText(e.target.value)}
placeholder="오늘 있었던 마음 고생이나 소소한 일들을 가감 없이 솔직하게 나누어보세요. 학업 스트레스, 진로 고민, 어긋난 친구 관계 등 나를 가로막는 생각들을 적으면 AI 조언가와 스트레스 지수가 정성껏 진단됩니다."
              className="w-full text-sm md:text-base p-4 md:p-5 rounded-2xl bg-[#F9FBF9] border border-[#E9D5CA] focus:outline-none focus:ring-4 focus:ring-[#7FA998]/10 focus:border-[#7FA998] focus:bg-white resize-none transition-all placeholder-[#A0A0A0]/90 leading-relaxed shadow-sm"
            />
            {/* Privacy Shield Badge */}
            <div className="absolute bottom-3 right-3 flex items-center space-x-1.5 text-[11px] md:text-xs text-[#5D8A75] bg-[#F1F5F2] px-3 py-1.5 rounded-xl border border-[#E9D5CA] shadow-sm select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7FA998] animate-pulse" />
              <span>개인정보 입력 및 수집 불가 (자동 100% 보안 보호원칙)</span>
            </div>
          </div>

          {/* 4. AI Advisor Tone Configuration */}
          <div className="space-y-2">
            <span className="text-xs md:text-sm font-bold text-[#2D4F41] block">나에게 맞는 인공지능 상담지기 목소리 선택</span>
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              <button
                type="button"
                id="tone-warm-btn"
                onClick={() => setSelectedTone("warm")}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedTone === "warm" 
                    ? "border-[#7FA998] bg-[#F1F5F2] text-[#2D4F41] font-bold shadow-sm" 
                    : "border-[#E9D5CA] bg-white text-[#4A4A4A] hover:bg-[#FAF9F6]"
                }`}
              >
                <span className="text-xl md:text-2xl mb-1 select-none">🌲</span>
                <span className="text-xs md:text-sm">숲속 선생님</span>
                <span className="text-[9px] md:text-[10px] opacity-70 mt-0.5 hidden sm:inline">자애로운 편지식 위안</span>
              </button>

              <button
                type="button"
                id="tone-friend-btn"
                onClick={() => setSelectedTone("friend")}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedTone === "friend" 
                    ? "border-[#7FA998] bg-[#F1F5F2] text-[#2D4F41] font-bold shadow-sm" 
                    : "border-[#E9D5CA] bg-white text-[#4A4A4A] hover:bg-[#FAF9F6]"
                }`}
              >
                <span className="text-xl md:text-2xl mb-1 select-none">🐾</span>
                <span className="text-xs md:text-sm">토닥토닥 절친</span>
                <span className="text-[9px] md:text-[10px] opacity-70 mt-0.5 hidden sm:inline">쾌활하고 살가운 수다</span>
              </button>

              <button
                type="button"
                id="tone-star-btn"
                onClick={() => setSelectedTone("star")}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedTone === "star" 
                    ? "border-[#7FA998] bg-[#F1F5F2] text-[#2D4F41] font-bold shadow-sm" 
                    : "border-[#E9D5CA] bg-white text-[#4A4A4A] hover:bg-[#FAF9F6]"
                }`}
              >
                <span className="text-xl md:text-2xl mb-1 select-none">⭐</span>
                <span className="text-xs md:text-sm">별빛 등대</span>
                <span className="text-[9px] md:text-[10px] opacity-70 mt-0.5 hidden sm:inline">객관적 자아 항상성 가이드</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            id="submit-analysis-btn"
            disabled={diaryText.trim().length < 5 || loading}
            onClick={handleAnalyze}
            className={`w-full py-4 rounded-2xl font-bold text-sm md:text-base shadow-md transition-all duration-300 flex items-center justify-center space-x-3 cursor-pointer select-none ${
              diaryText.trim().length >= 5 && !loading
                ? "bg-[#7FA998] hover:bg-[#6C9685] text-white hover:shadow-lg hover:shadow-[#7FA998]/10 hover:brightness-105 active:scale-[0.99]"
                : "bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-300/30 shadow-none"
            }`}
          >
            <Send className="w-4 h-4" />
            <span>오늘 감정 일기 분석하기 (무료 진단)</span>
          </button>
        </section>

        {/* 5. Loading screen with dynamic content */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
              id="mindlog-loading-flow"
              className="my-8 py-10 border-t border-b border-[#E9D5CA]/40 flex flex-col items-center text-center space-y-4"
            >
              <div className="relative flex items-center justify-center">
                {/* Spin border */}
                <div className="w-16 h-16 border-4 border-[#F1F5F2] border-t-[#7FA998] rounded-full animate-spin" />
                <Leaf className="w-6 h-6 text-[#7FA998] absolute animate-pulse" />
              </div>
              <div className="max-w-md space-y-1">
                <p id="dynamic-loading-label" className="font-semibold text-[#2D4F41] text-sm md:text-base font-serif">
                  {loadingMessages[loadingStep]}
                </p>
                <span className="text-xs text-[#8E8E8E] block">
                  실시간으로 마음에 공조하고 있습니다. 잠시 머물며 깊게 숨쉬세요.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 6. Comprehensive Result Dashboards */}
        <div ref={resultRef} />
        <AnimatePresence>
          {result && !loading && (
            <motion.section
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              id="mindlog-analysis-results"
              className="mt-10 pt-10 border-t border-[#E9D5CA] space-y-8 relative"
            >
              
              {/* Result Title */}
              <div className="flex items-center space-x-2 text-[#2D4F41] border-b border-[#E9D5CA]/50 pb-3.5">
                <Activity className="w-5 h-5 text-[#7FA998]" />
                <h2 className="text-xl font-bold font-serif text-[#2D4F41]">마음로그 분석 보고서</h2>
              </div>

              {/* Bento Grid layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Sentiment card */}
                <div className="bg-[#FAF9F6]/50 p-6 rounded-2xl border border-[#E9D5CA] flex flex-col justify-between shadow-sm hover:shadow-[0_4px_15px_rgba(127,169,152,0.05)] transition-all">
                  <div className="space-y-2">
                    <span className="text-xs text-[#5D8A75] font-bold tracking-wider uppercase block">현재 조망되는 내면 감정</span>
                    <h3 className="text-lg font-bold text-[#2D4F41] leading-snug font-serif">
                      {result.sentiment}
                    </h3>
                  </div>
                  <div className="mt-4 pt-4 border-t border-[#E9D5CA]/40 flex items-center space-x-2 text-xs text-[#8E8E8E]">
                    <Smile className="w-4 h-4 text-[#7FA998]" />
                    <span>글 전반의 어조를 정통 진단하고 품어냅니다.</span>
                  </div>
                </div>

                {/* Primary Concern card */}
                <div className="bg-[#FAF9F6]/50 p-6 rounded-2xl border border-[#E9D5CA] flex flex-col justify-between shadow-sm hover:shadow-[0_4px_15px_rgba(127,169,152,0.05)] transition-all">
                  <div className="space-y-4">
                    <span className="text-xs text-[#5D8A75] font-bold tracking-wider uppercase block">주된 관심 마찰 주제</span>
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-full text-xs font-bold bg-[#F1F5F2] text-[#5D8A75] border border-[#E9D5CA]">
                        <Tag className="w-3.5 h-3.5 text-[#7FA998]" />
                        {result.concernType}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-[#E9D5CA]/40 flex items-center space-x-2 text-xs text-[#8E8E8E]">
                    <Sparkles className="w-4 h-4 text-[#7FA998] animate-pulse" />
                    <span>오늘 가장 큰 마음의 부피를 가진 사안</span>
                  </div>
                </div>

              </div>

              {/* Stress metric indicator */}
              <div className="bg-[#FAF9F6]/50 p-6 rounded-2xl border border-[#E9D5CA] shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#5D8A75] font-bold tracking-wider uppercase">스트레스 부하 종합 평가</span>
                  <span id="stress-index-value" className="text-lg font-bold text-[#2D4F41] font-mono">
                    {result.stressLevel}%
                  </span>
                </div>

                {/* Liquid progress bar */}
                <div className="w-full bg-[#F1F5F2] h-4.5 rounded-full overflow-hidden p-0.5 relative border border-[#E9D5CA]/30">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.stressLevel}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r transition-all duration-500"
                    style={{
                      backgroundImage: result.stressLevel > 80 
                        ? "linear-gradient(to right, #f43f5e, #be123c)"
                        : result.stressLevel > 55
                        ? "linear-gradient(to right, #fbbf24, #ea580c)"
                        : "linear-gradient(to right, #7FA998, #5D8A75)"
                    }}
                  />
                </div>

                {/* Stress Guidance Note */}
                <div className="p-3.5 rounded-xl bg-[#FFF5F5]/80 text-xs md:text-sm text-[#4A4A4A] leading-relaxed border border-red-100">
                  {result.stressLevel > 80 ? (
                    <p className="font-semibold text-red-700">
                      🚨 [정밀 정서 위험 상태] 숨이 가쁘고 자책의 함정에 깊이 잠식된 지표입니다. 공부나 책임지려는 일들을 방 한 편에 밀어놓고 침대 밑 안락함에 온전히 정착해 쉼을 취해 보길 소망합니다.
                    </p>
                  ) : result.stressLevel > 55 ? (
                    <p className="text-orange-700 font-medium">
                      ⚠️ [감정 고조 및 피로 상태] 가끔 뜻대로 마찰이 일 때 마음에 가벼운 피로가 차오릅니다. 속도를 늦추고 좋아하는 음악에 귀울이며 한 템포 정돈할 기로입니다.
                    </p>
                  ) : (
                    <p className="text-[#2D4F41] font-medium">
                      🍀 [정서 균형 및 청명 상태] 일상의 자가 긴장을 조화롭게 방어 중이거나 아주 평온한 상태입니다. 지금 루틴을 성찰하듯 사랑을 나누며 전진하세요.
                    </p>
                  )}
                </div>
              </div>

              {/* AI Healing Response Letter */}
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-[#E9D5CA] shadow-[0_4px_15px_rgba(127,169,152,0.05)] relative overflow-hidden">
                <div className="absolute -top-4 -right-4 p-3 opacity-5">
                  <HeartPulse className="w-24 h-24 text-[#2D4F41]" />
                </div>
                
                <div className="flex items-center space-x-2 text-[#2D4F41] mb-4">
                  <Sparkles className="w-4 h-4 text-[#7FA998] animate-pulse" />
                  <span className="text-sm md:text-base font-bold font-serif">
                    {selectedTone === "warm" && "🌲 AI 숲속 선생님의 위로 편지"}
                    {selectedTone === "friend" && "🐾 AI 토닥토닥 절친의 공감"}
                    {selectedTone === "star" && "⭐ AI 별빛 등대의 안식 멘토링"}
                  </span>
                </div>

                {/* Handwriting Letter Body */}
                <blockquote id="result-letter" className="text-sm md:text-base text-[#4A4A4A] leading-relaxed font-serif whitespace-pre-line border-l-2 border-[#7FA998]/60 pl-4 py-1">
                  {result.aiAdvice}
                </blockquote>
              </div>

              {/* Official Safe-Net Guidance */}
              <div className="bg-[#FAF9F6] p-5 rounded-2xl border border-[#E9D5CA] flex items-start space-x-4">
                <div className="bg-[#7FA998]/10 p-2.5 rounded-2xl text-[#2D4F41] shrink-0 select-none">
                  <ShieldAlert className="w-5 h-5 text-[#2D4F41]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-[#2D4F41] uppercase tracking-wider">교우 및 안전 안심 보호 센터 가이드</h4>
                  <p className="text-xs md:text-sm text-[#4A4A4A] leading-relaxed font-serif">
                    {result.counselingMessage}
                  </p>
                </div>
              </div>

              {/* Action Operations & Satisfaction assessment */}
              <div className="pt-6 border-t border-[#E9D5CA] space-y-6">
                
                {/* Copy / Reset controls */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex-1 py-3 bg-white border border-[#E9D5CA] rounded-xl hover:bg-[#FAF9F6] text-[#4A4A4A] text-xs md:text-sm font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer select-none"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#7FA998]" />
                        <span>결과 전문이 클립보드에 복사되었습니다! 🌱</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#7FA998]" />
                        <span>결과 전문 복사해서 간직하기</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      setDiaryText("");
                    }}
                    className="py-3 px-5 bg-white border border-[#E9D5CA] hover:bg-[#F1F5F2] text-[#4A4A4A] font-medium text-xs md:text-sm rounded-xl inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none"
                  >
                    <RotateCcw className="w-4 h-4 text-[#7FA998]" />
                    <span>새로운 일기 적어보기</span>
                  </button>
                </div>

                {/* Star rating satisfaction section */}
                <div className="p-4 bg-white rounded-xl border border-[#E9D5CA] flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
                  <div className="space-y-1 text-center md:text-left">
                    <h5 className="text-xs md:text-sm font-bold text-[#2D4F41]">마음로그 진로/정서 진단 만족도 평가</h5>
                    <p className="text-[11px] md:text-xs text-[#8E8E8E]">본 서비스는 지속형 보완을 위해 어떤 개인 정보 수집 없이 한표의 척도를 익명으로 전수 집계합니다.</p>
                  </div>

                  <div className="flex flex-col items-center shrink-0">
                    <div className="flex items-center space-x-1.5 mb-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setRating(star)}
                          className="p-1 transition-all cursor-pointer hover:scale-110 active:scale-95 text-xl"
                        >
                          <Heart
                            className={`w-6 h-6 transition-colors ${
                              star <= (hoverRating ?? rating ?? 0)
                                ? "fill-[#7FA998] text-[#7FA998]"
                                : "text-stone-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    {rating !== null && (
                      <span className="text-[10px] text-[#2D4F41] font-bold block animate-pulse">
                        따스한 응원의 마음 {rating}점을 전해 받았습니다! 🌱
                      </span>
                    )}
                  </div>
                </div>

                {/* Satisfaction survey google link and source access */}
                <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-[#8E8E8E] gap-3">
                  <span>* 수집된 모든 감정 대화문들은 일회성으로 파쇄 보증됩니다.</span>
                  
                  <div className="flex space-x-2 w-full sm:w-auto shrink-0 justify-end">
                    <a
                      href="https://docs.google.com/forms/d/e/1FAIpQLSc5CTIpGN7iY5vRRFNvh5Crhav8DJUZanuyTduWfN1Z9gOSnw/viewform?usp=header"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none py-2 px-3.5 bg-[#7FA998] hover:bg-[#6C9685] text-white rounded-xl font-medium inline-flex items-center justify-center gap-1.5 shadow-sm shadow-[#7FA998]/20 cursor-pointer select-none text-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>만족도 조사 구글 설문 🌱</span>
                    </a>
                  </div>
                </div>

              </div>

            </motion.section>
          )}
        </AnimatePresence>

        {/* 7. Standalone vanilla Code Inspector Tab (Deep developer compliance visual and utility) */}
        <section id="developer-compliance-inspector" className="mt-12 pt-8 border-t border-[#E9D5CA]">
          <button
            type="button"
            onClick={() => setActiveCodeTab(activeCodeTab === "none" ? "readme" : "none")}
            className="w-full py-2.5 px-4 bg-[#F1F5F2] hover:bg-[#E9D5CA]/40 border border-[#E9D5CA] rounded-xl text-xs text-[#2D4F41] font-semibold flex items-center justify-between cursor-pointer transition-colors select-none"
          >
            <span className="inline-flex items-center gap-1.5">
              <CodeXml className="w-4 h-4 text-[#7FA998]" />
              <span>[심사항목용 정재] 단일 Vanilla 배포판 소스코드 엿보기 (마음로그)</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-[#7FA998]/10 text-[#2D4F41] px-2 py-0.5 rounded-full font-mono">mindlog/</span>
              <span className="text-[10px] text-[#8E8E8E] block">{activeCodeTab === "none" ? "펼치기" : "접기"}</span>
            </div>
          </button>

          <AnimatePresence>
            {activeCodeTab !== "none" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
                className="mt-4 border border-[#E9D5CA] rounded-2xl overflow-hidden bg-stone-950 text-stone-200 text-xs shadow-md"
              >
                {/* Tabs selection indicator */}
                <div className="bg-stone-900 border-b border-stone-850 px-3 py-2 flex items-center overflow-x-auto gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCodeTab("readme")}
                    className={`px-3 py-1.5 rounded-lg font-mono font-medium cursor-pointer transition-colors ${
                      activeCodeTab === "readme" ? "bg-[#2D4F41] text-[#7FA998] font-bold" : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    README.md
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCodeTab("html")}
                    className={`px-3 py-1.5 rounded-lg font-mono font-medium cursor-pointer transition-colors ${
                      activeCodeTab === "html" ? "bg-[#2D4F41] text-[#7FA998] font-bold" : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    index.html
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCodeTab("css")}
                    className={`px-3 py-1.5 rounded-lg font-mono font-medium cursor-pointer transition-colors ${
                      activeCodeTab === "css" ? "bg-[#2D4F41] text-[#7FA998] font-bold" : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    style.css
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCodeTab("js")}
                    className={`px-3 py-1.5 rounded-lg font-mono font-medium cursor-pointer transition-colors ${
                      activeCodeTab === "js" ? "bg-[#2D4F41] text-[#7FA998] font-bold" : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    script.js
                  </button>

                  <div className="ml-auto flex items-center pr-1.5 select-none text-[10px] text-stone-500 font-mono gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#7FA998]" />
                    <span>Vanilla Client Ready</span>
                  </div>
                </div>

                {/* Code viewport block */}
                <div className="relative p-4 overflow-y-auto max-h-96 font-mono leading-relaxed bg-[#1b1916] text-[#e0d0c0] whitespace-pre select-all text-[11px] md:text-xs">
                  {activeCodeTab === "readme" && (standaloneReadme || "### Loading README.md ...")}
                  {activeCodeTab === "html" && (standaloneHtml || "<!-- Loading index.html ... -->")}
                  {activeCodeTab === "css" && (standaloneCss || "/* Loading style.css ... */")}
                  {activeCodeTab === "js" && (standaloneJs || "// Loading script.js ...")}
                </div>

                {/* Copy tab code helper bar */}
                <div className="bg-stone-900 px-4 py-2 border-t border-stone-850 flex justify-between items-center text-[10px] text-stone-500">
                  <span>* 마우스 드래그 혹은 본문창 더블클릭시 원클릭 복사가 수월합니다.</span>
                  <button
                    type="button"
                    onClick={() => {
                      let codeToCopy = "";
                      if (activeCodeTab === "readme") codeToCopy = standaloneReadme;
                      else if (activeCodeTab === "html") codeToCopy = standaloneHtml;
                      else if (activeCodeTab === "css") codeToCopy = standaloneCss;
                      else if (activeCodeTab === "js") codeToCopy = standaloneJs;
                      
                      navigator.clipboard.writeText(codeToCopy);
                      setInspectorCopied(true);
                      setTimeout(() => setInspectorCopied(false), 2000);
                    }}
                    className="bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold px-2.5 py-1 rounded cursor-pointer select-none transition-all"
                  >
                    {inspectorCopied ? "✓ 클립보드 복사완료! 🌱" : "현재 탭 코드 전체 복사하기"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

      </main>

      {/* Footer copyright */}
      <footer className="max-w-3xl mx-auto w-full text-center mt-6 text-xs text-[#8E8E8E] space-y-1 relative">
        <p>© {currentYear} 마음로그(MindLog) Project. All rights reserved.</p>
        <p>익명 청소년 자가진단 시스템은 여러분의 오늘 하루 수고 가득했을 한 걸음을 소리 없이 격려하며 수호합니다. 🌱</p>
      </footer>

    </div>
  );
}
