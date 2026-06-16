import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini API client on the server
// Uses the recommended @google/genai SDK with the user-agent header for telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Serve static assets in the /mindlog directory
  app.use("/mindlog", express.static(path.join(process.cwd(), "mindlog")));

  // Helper function to return simulated responses matching the exact JSON schema if Gemini fails or Key is absent
  function getSimulatedResponse(diaryText: string, tone: "warm" | "friend" | "star" = "warm") {
    const text = diaryText.toLowerCase();
    
    // Default initial mock parameters
    let emotion = { "행복": 10, "불안": 30, "슬픔": 20, "분노": 10, "지침": 30 };
    let category = "기타";
    let stress = "보통";
    let advice = "오늘 있었던 일에 대해 기록으로 써내려간 수고로움 자체만으로도 마음 정화에 큰 도움이 될 거예요. 조급해하지 말고 하나씩 쉬어가면 된답니다.";
    let counseling = false;

    // Phrase-based analysis matching
    if (text.includes("성적") || text.includes("시험") || text.includes("공부") || text.includes("학업") || text.includes("대학")) {
      category = "학업";
      stress = "높음";
      emotion = { "행복": 5, "불안": 45, "슬픔": 20, "분노": 10, "지침": 20 };
      if (tone === "friend") {
        advice = "공부 때문에 정말 머리 아팠겠다! 시험 점수가 네 진짜 소중한 가치보다 절대 중요하지 않아. 힘든 어깨를 위해 따뜻한 초코바 하나 선물해 주는 것은 어때?";
      } else if (tone === "star") {
        advice = "학업적 부담감이 높은 주파수를 그리고 있으니 지적 압박으로부터 심리적 거리를 확보하십시오. 명상과 5분간의 심호흡 등으로 뇌에 휴지기를 먼저 공급해야 합니다.";
      } else {
        advice = "성적 고민으로 어깨 위에 거뜬치 않은 무거운 짐을 진 마음이 느껴집니다. 애써 한 발씩 내디뎠을 고단한 등을 쓰다듬어 드리고 싶어요. 오늘은 스스로를 안아주세요.";
      }
      counseling = true;
    } else if (text.includes("진로") || text.includes("꿈") || text.includes("전공") || text.includes("취업") || text.includes("미래")) {
      category = "진로";
      stress = "보통";
      emotion = { "행복": 15, "불안": 35, "슬픔": 15, "분노": 5, "지침": 30 };
      if (tone === "friend") {
        advice = "내 미래가 어디에 있는지 캄캄할 때는 원래 모두가 헤매는 법이니까 걱정 마! 가벼운 발걸음으로 네가 좋아하는 매력적인 소소함부터 탐험해보자.";
      } else if (tone === "star") {
        advice = "꿈을 구체화해야 한다는 강박보단 가설을 하나씩 탐구하는 주체적이고 일상적인 모니터링이 필요한 주기입니다. 균등한 안정을 먼저 회복해 보세요.";
      } else {
        advice = "장래에 대한 보이지 않는 안개 때문에 긴 밤을 뒤척였을 마음에 공감이 연결됩니다. 성장은 하루아침에 도달하는 종점이 아닌 긴 봄길 같으니 차분히 걸어도 된답니다.";
      }
    } else if (text.includes("친구") || text.includes("싸움") || text.includes("인간관계") || text.includes("대인관계") || text.includes("가족") || text.includes("부모님")) {
      category = "대인관계";
      stress = "높음";
      emotion = { "행복": 10, "불안": 25, "슬픔": 35, "분노": 20, "지침": 10 };
      if (tone === "friend") {
        advice = "친구들이나 주변 갈등 때문에 진짜 속상해서 잠도 설쳤겠다 ㅠㅠ 네 영혼의 빛나는 매력을 모르는 타인의 말에 흔들리지 마! 넌 최고의 존재야.";
      } else if (tone === "star") {
        advice = "관계의 비정상적 자극에 에너지를 증폭하기보다 심리적 방어벽을 단단히 보호하십시오. 상대의 평가는 당신의 가치 고유성을 침해하지 못합니다.";
      } else {
        advice = "사람 사이에서 안겨온 상처는 심장 아래가 깊숙이 가라앉는 외로움을 동반하곤 하지요. 당신의 이야기는 언제나 존엄하고 아늑하게 보호받을 권리가 충분하답니다.";
      }
      counseling = true;
    } else if (text.includes("슬퍼") || text.includes("우울") || text.includes("힘들어") || text.includes("외로") || text.includes("짜증") || text.includes("죽고")) {
      category = "기타";
      stress = "높음";
      emotion = { "행복": 0, "불안": 30, "슬픔": 40, "분노": 10, "지침": 20 };
      if (tone === "friend") {
        advice = "너무 힘들어 긴 한숨을 꿀꺽 삼키진 않았어? 눈물 날 때 꾹 참으면 마음에 독이 되니까 그냥 엉엉 울어도 괜찮아. 내가 언제나 네 최강 공감 단짝이 될게.";
      } else if (tone === "star") {
        advice = "정서적 항상성이 크게 하향 이완되어 있음이 파악됩니다. 무리한 지침을 멈추고 안전이 보장된 휴식 속에서 자아 보존 치료에 임하는 것을 독려합니다.";
      } else {
        advice = "비바람 몰아치듯 감정에 먹구름이 낄 땐 마음의 손끝을 펴지 못할 지독한 그늘이 지기 마련이지요. 당신이 기록에 털어놓은 그 소중한 용기 자체를 귀히 고쳐 안아 드립니다.";
      }
      counseling = true;
    }

    // Mapping compatibility keys
    const sortedEmotions = Object.entries(emotion).sort((a, b) => b[1] - a[1]);
    const primaryEmotion = sortedEmotions[0]?.[0] || "지침";
    const primaryPercent = sortedEmotions[0]?.[1] || 100;
    const sentiment = `오늘 나의 중심 감정은 ${primaryEmotion}(${primaryPercent}%)인 흐름입니다.`;

    let concernType = "일상/소소함";
    if (category === "학업") concernType = "학업/성적";
    else if (category === "진로") concernType = "진로/미래";
    else if (category === "대인관계") concernType = "친구/대인관계";
    else if (category === "가족") concernType = "가족/가정";
    else concernType = "정서/심리";

    let stressLevel = 45;
    if (stress === "낮음") stressLevel = 25;
    else if (stress === "높음") stressLevel = 85;
    else stressLevel = 55;

    const counselingMessage = counseling
      ? "혼자 무거운 가슴을 삼키고 고민하지 말아요. 언제든 조용하게 기댈 수 있는 학교의 Wee클래스(마음상담 공간) 선생님은 고충을 비밀로 보장해 줍니다. 또한 365일 24시간 언제나 완전 비공개 무료로 소통이 연결되는 청소년 무료 전화 1388 및 모바일 메신저 '다들어줄개' 채널이 열려 있으니 꼭 도움을 구해보세요."
      : "스스로를 안아주고 고찰해보려는 오늘의 기록 습관 자체만으로도 건강한 자존감을 탄탄하게 수비해내는 첫번째 안전 디딤돌입니다.";

    return {
      emotion,
      category,
      stress,
      advice,
      counseling,
      sentiment,
      concernType,
      stressLevel,
      aiAdvice: advice,
      counselingMessage,
    };
  }

  // CORE API ROUTE: Analyzes student diary
  app.post("/api/analyze", async (req, res) => {
    const { diary, tone = "warm" } = req.body;

    if (!diary || typeof diary !== "string" || diary.trim().length < 5) {
      return res.status(400).json({ error: "일기 내용을 최소 5자 이상 작성해주세요." });
    }

    // Fallback automatically if Gemini API Key is missing and let client proceed without hard failure
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY is missing! Using high-fidelity server-side offline simulation generator.");
      const mockResult = getSimulatedResponse(diary, tone);
      return res.json({
        ...mockResult,
        _isSimulated: true,
      });
    }

    try {
      // Execute EXACTLY 1 Gemini API call per request for minimizing tokens (and obeying strict user condition)
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `아래 일기는 고등학생이 익명으로 작성한 글입니다. 이 학생의 이야기와 감정을 파악하여 다정하게 피드백해주십시오.

[필수 사항]
- 의료적/심리학적 진단 표현(예: 자폐, 우울증 환자, 불안장애, 병리적 증상 등)을 사용하는 행위는 엄격히 금지됩니다. 
- 당신은 전문 임상 치료사나 의학 상담사가 아닌, 청소년 학생들의 감정을 이해하고 긍정하며 보강하는 자아 성찰의 보조 도구(멘토/안전 가이드 선생님)라는 점을 조언 속에서 자연스럽고 다독이는 말투로 2~3문장 이내로 반영하여 작성해주십시오.
- 제시된 감정 비율(emotion)의 총합은 소수점 없는 정수형 백분율로 반드시 정확히 100이 되도록 배분해주십시오.
- 무조건 응답 양식을 JSON 규격 포맷에 완벽하게 일치시켜서만 반환해주십시오.

[선택된 조언의 톤 페르소나 스타일]
당신의 이름은 '${tone === "friend" ? "토닥토닥 절친" : tone === "star" ? "별빛 등대" : "숲속 선생님"}'입니다.
그에 따른 다정함의 어조를 반영해주세요:
- 'warm' 일 때: [숲속 선생님] 자애로운 편지식 위안, 정중하고 존대하며 포든하게 감싸안아주는 자애 가득한 말투.
- 'friend' 일 때: [토닥토닥 절친] 쾌활하고 살가운 다정함, 가벼우면서 격식 없이 친근하게 다가서는 다정한 단짝 말투.
- 'star' 일 때: [별빛 등대] 객관적 자아 항상성 가이드, 격조 있으면서 균형 잡히고 차분하며 지적인 말투.

학생이 작성한 감정 일기:
"${diary}"`,
        config: {
          systemInstruction: "당신은 고등학교 청소년들의 마음에 숨은 그늘을 가르치려 들거나 평가하지 않는 수평적이고 극도의 수용성 깊은 태도로 들여다보는 공감 마음학교 선생님입니다. 학생이 자신을 스스로 이해할 수 있게 보조해주는 따듯한 등대 역할을 수행하십시오.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              emotion: {
                type: Type.OBJECT,
                properties: {
                  "행복": { type: Type.INTEGER, description: "행복 감정 비율 (0~100)" },
                  "불안": { type: Type.INTEGER, description: "불안 감정 비율 (0~100)" },
                  "슬픔": { type: Type.INTEGER, description: "슬픔 감정 비율 (0~100)" },
                  "분노": { type: Type.INTEGER, description: "분노 감정 비율 (0~100)" },
                  "지침": { type: Type.INTEGER, description: "지침 감정 비율 (0~100)" }
                },
                required: ["행복", "불안", "슬픔", "분노", "지침"]
              },
              category: {
                type: Type.STRING,
                description: "고민 성격의 대분류. 반드시 '학업/진로/대인관계/가족/기타' 중 하나만 선택하십시오."
              },
              stress: {
                type: Type.STRING,
                description: "스트레스 세밀 관찰지수 수준. 반드시 '낮음/보통/높음' 중 하나만 선택하십시오."
              },
              advice: {
                type: Type.STRING,
                description: "학생 중심의 정서적인 편안함과 지지를 끌어내주는 2~3문장 이내의 아주 따뜻한 조언 문구 (의료 표식 엄금, 자아 이해 보조도구임이 은연히 가미)"
              },
              counseling: {
                type: Type.BOOLEAN,
                description: "스트레스 수치가 크거나 깊어서 학교내의 Wee클래스 전문 치료 상담 권수가 권장된다고 감지될 경우 true, 가벼운 성찰로 충분하다면 false"
              }
            },
            required: ["emotion", "category", "stress", "advice", "counseling"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Gemini API가 마음 분석에 적절히 부합하는 문자열을 회부하지 않았습니다.");
      }

      // JSON 파싱 에러 발생에 대비한 안정된 try-catch 예외 처리
      let analyzedResult;
      try {
        analyzedResult = JSON.parse(responseText.trim());
      } catch (parseError: any) {
        throw new Error(`Gemini JSON Parser Error: ${parseError.message}`);
      }

      // 감정 총합 정확히 100 백분율 복구 및 보충 예외 대처
      if (!analyzedResult.emotion) {
        analyzedResult.emotion = { "행복": 0, "불안": 0, "슬픔": 0, "분노": 0, "지침": 100 };
      }
      const emotionKeys = ["행복", "불안", "슬픔", "분노", "지침"] as const;
      let totalSum = 0;
      emotionKeys.forEach(k => {
        analyzedResult.emotion[k] = Math.max(0, parseInt(analyzedResult.emotion[k] as any) || 0);
        totalSum += analyzedResult.emotion[k];
      });

      if (totalSum === 0) {
        analyzedResult.emotion["지침"] = 100;
      } else if (totalSum !== 100) {
        let normalizedSum = 0;
        emotionKeys.forEach(k => {
          analyzedResult.emotion[k] = Math.round((analyzedResult.emotion[k] / totalSum) * 100);
          normalizedSum += analyzedResult.emotion[k];
        });
        const overflow = 100 - normalizedSum;
        if (overflow !== 0) {
          const maxKey = emotionKeys.reduce((max, key) => 
            (analyzedResult.emotion[key] > analyzedResult.emotion[max] ? key : max)
          , "지침" as typeof emotionKeys[number]);
          analyzedResult.emotion[maxKey] += overflow;
        }
      }

      // React 및 레거시 클라이언트의 하위 호환성을 채워주기 위한 매핑 데이터 조립
      const sortedEmotions = Object.entries(analyzedResult.emotion).sort((a: any, b: any) => b[1] - a[1]);
      const primaryEmotion = sortedEmotions[0]?.[0] || "지침";
      const primaryPercent = sortedEmotions[0]?.[1] || 100;
      const sentiment = `오늘 나의 중심 감정은 ${primaryEmotion}(${primaryPercent}%)인 흐름입니다.`;

      let concernType = "일상/소소함";
      if (analyzedResult.category === "학업") concernType = "학업/성적";
      else if (analyzedResult.category === "진로") concernType = "진로/미래";
      else if (analyzedResult.category === "대인관계") concernType = "친구/대인관계";
      else if (analyzedResult.category === "가족") concernType = "가족/가정";
      else concernType = "정서/심리";

      let stressLevel = 45;
      if (analyzedResult.stress === "낮음") stressLevel = 25;
      else if (analyzedResult.stress === "높음") stressLevel = 85;
      else stressLevel = 55;

      const counselingMessage = analyzedResult.counseling
        ? "혼자 무거운 가슴을 삼키고 고민하지 말아요. 언제든 조용하게 기댈 수 있는 학교의 Wee클래스(마음상담 공간) 선생님은 고충을 비밀로 보장해 줍니다. 또한 365일 24시간 언제나 완전 비공개 무료로 소통이 연결되는 청소년 무료 전화 1388 및 모바일 메신저 '다들어줄개' 채널이 열려 있으니 꼭 도움을 구해보세요."
        : "스스로를 안아주고 고찰해보려는 오늘의 기록 습관 자체만으로도 건강한 자존감을 탄탄하게 수비해내는 첫번째 안전 디딤돌입니다.";

      return res.json({
        ...analyzedResult,
        sentiment,
        concernType,
        stressLevel,
        aiAdvice: analyzedResult.advice,
        counselingMessage,
        _isSimulated: false,
      });

    } catch (apiError: any) {
      console.error("Gemini Real-time API Error, running seamless safe simulation fallback:", apiError);
      const safetyFallback = getSimulatedResponse(diary, tone);
      return res.json({
        ...safetyFallback,
        _isErrorFallback: true,
        _errorMessage: apiError.message || String(apiError),
      });
    }
  });

  // Serve normal main React Single Page Application (Vite middleware or static files)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MindLog] Server is running on http://localhost:${PORT}`);
  });
}

startServer();
