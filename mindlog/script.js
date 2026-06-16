/**
 * 마음로그 (MindLog) - 클라이언트 모듈 스크립트
 * 
 * 청소년들이 익명으로 오늘의 고민과 감정을 일기로 적으면,
 * 백엔드 Gemini AI 분석기(/api/analyze)를 연동하여 맞춤형 자가점검 피드백을 전달합니다.
 * 백엔드가 구성되지 않은 상황에서는 오프라인 형태의 풍부하고 정서적인 공감 응답 엔진이 작동합니다.
 */

document.addEventListener("DOMContentLoaded", () => {
  // HTML 엘리먼트 수집
  const diaryInput = document.getElementById("diary-input");
  const charCounter = document.getElementById("char-counter");
  const analyzeBtn = document.getElementById("analyze-btn");
  const loadingArea = document.getElementById("loading-area");
  const loadingText = document.getElementById("loading-text");
  const resultArea = document.getElementById("result-area");
  const toneBtns = document.querySelectorAll(".tone-btn");
  const copyBtn = document.getElementById("copy-btn");

  // 결과 영역 표시 엘리먼트들
  const resultSentiment = document.getElementById("result-sentiment");
  const resultConcern = document.getElementById("result-concern");
  const resultStress = document.getElementById("result-stress");
  const stressBar = document.getElementById("stress-bar");
  const stressAdviceText = document.getElementById("stress-advice-text");
  const resultAdvice = document.getElementById("result-advice");
  const resultCounseling = document.getElementById("result-counseling");
  const adviceTitle = document.getElementById("advice-title");

  // 현재 설정된 상담사 톤 (기본값: warm)
  let selectedTone = "warm";

  // 로딩 텍스트 회전 목록
  const loadingMessages = [
    "보내주신 소중한 일기를 가만히 들여다보는 중이에요...",
    "마음속 고민의 깊이를 따뜻하게 공감하고 있습니다...",
    "스스로 자책하지 않도록 보살핌의 편지를 쓰고 있어요...",
    "마지막으로 지친 마음에 든든한 쉼터를 조율하는 중입니다..."
  ];
  let loadingInterval = null;

  // 1. 실시간 글자수 계산 기능
  if (diaryInput && charCounter) {
    diaryInput.addEventListener("input", () => {
      const length = diaryInput.value.length;
      charCounter.textContent = `${length} / 1000자`;
      
      if (length >= 1000) {
        charCounter.classList.add("text-rose-500", "font-bold");
      } else {
        charCounter.classList.remove("text-rose-500", "font-bold");
      }
    });
  }

  // 2. 상담사 유형 변경 컨트롤러
  toneBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      toneBtns.forEach(b => {
        b.classList.remove("active", "border-emerald-600", "bg-emerald-50", "text-emerald-900");
        b.classList.add("border-[#ece4da]", "bg-white", "text-stone-600");
      });
      
      btn.classList.add("active", "border-emerald-600", "bg-emerald-50", "text-emerald-900");
      btn.classList.remove("border-[#ece4da]", "bg-white", "text-stone-600");
      selectedTone = btn.getAttribute("data-tone");
      
      // 상담사 버전에 맞추어 피드백 상자 타이틀명 유동 보완
      if (selectedTone === "warm") {
        adviceTitle.innerHTML = '<i class="lucide-sparkles inline w-4 h-4 mr-1 text-emerald-600"></i>AI 숲속 선생님의 따뜻한 위로';
      } else if (selectedTone === "friend") {
        adviceTitle.innerHTML = '<i class="lucide-sparkles inline w-4 h-4 mr-1 text-peach-500"></i>AI 토닥토닥 절친의 공감 한마디';
      } else {
        adviceTitle.innerHTML = '<i class="lucide-sparkles inline w-4 h-4 mr-1 text-amber-500"></i>AI 별빛 등대의 든든한 조언';
      }
    });
  });

  // 3. 로딩 상태 스위치 및 안구 정화 텍스트 순환기
  function startLoading() {
    loadingArea.classList.remove("hidden");
    resultArea.classList.add("hidden");
    analyzeBtn.disabled = true;
    analyzeBtn.classList.add("opacity-50", "cursor-not-allowed");
    
    let messageIndex = 0;
    loadingText.textContent = loadingMessages[messageIndex];
    
    loadingInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % loadingMessages.length;
      loadingText.textContent = loadingMessages[messageIndex];
    }, 2200);
  }

  function stopLoading() {
    clearInterval(loadingInterval);
    loadingArea.classList.add("hidden");
    analyzeBtn.disabled = false;
    analyzeBtn.classList.remove("opacity-50", "cursor-not-allowed");
  }

  // 4. 로컬 스마트 폴백 응답 발전형 (AI API 미비 또는 네트워크 지연 대체용)
  function runOfflineAnalysis(text) {
    const analysis = {
      sentiment: "은은히 묻어나는 걱정과 잔잔함",
      concernType: "일상/소소함",
      stressLevel: 42,
      stressAdvice: "현재 스트레스는 무난한 상태지만, 휴식을 잊지는 마세요.",
      advice: "",
      counseling: "마음이 무거워질 때는 절대로 부끄러워하지 말고, 학교의 위클래스 선생님에게 편하게 털어놓아 보세요. 24시간 청소년전화 1388로의 무료 상담이나 모바일 메신저 '다들어줄개' 앱을 추천합니다."
    };

    const hasKeyword = (keywords) => keywords.some(k => text.includes(k));

    // 키워드 조건 분기식
    if (hasKeyword(["성적", "시험", "공부", "학원", "대학", "수능", "실기", "수행평가"])) {
      analysis.sentiment = "학업적 의무감에서 비롯된 부담감";
      analysis.concernType = "학업/성적";
      analysis.stressLevel = 75;
      analysis.stressAdvice = "지친 뇌에 충분한 산소가 갈 수 있도록 자리에 누워 기지개를 켜며 5분간 온전한 숨을 들이쉬어 보세요.";
      
      if (selectedTone === "warm") {
        analysis.advice = "공부와 성적으로 정말 마음이 짓눌리는 나날을 보내고 계시는군요. 결과가 마음에 안 들면 내가 잘못 살았나 싶고 주위 시선이 겁나겠지만, 절대 당신이라는 가치는 깎이지 않아요. 오늘 하루 최선을 지향해 땀방울 흘리느라 발버둥 친 수고스러운 어깨를 우선 따스하게 꼬옥 토닥여 드리고 싶습니다. 주말엔 30분만이라도 좋아하는 가수의 노래를 가만히 들어주세요.";
      } else if (selectedTone === "friend") {
        analysis.advice = "야, 너 요즘 공부하느라 진짜 머리 터질 것 같았겠다. ㅠㅠ 시험이 뭐라고 이렇게 사람 어깨를 납작하게 누르는지 정말 미워 그치? 너무 스스로를 채찍질하고 닦달하지 마. 누구보다 열심히 달리느라 불그스레 닿아 오른 네 마음이 다치지 않는 게 성적표 숫자보다 오조오억 배는 훨씬 더 소중하니까! 오늘 하루 애쓴 너에게 편의점 초코바 한 개 달달하게 선물해 주는 건 어떨까? 넌 잘하고 있어!";
      } else {
        analysis.advice = "성적이 흔들리는 파도 속에서도 중심을 잡고자 애쓰는 지성과 책임감이 글 전반에서 선명히 흐르고 있습니다. 학업 결과에 잠시 먹구름이 끼었을지라도 그것은 청소년이라는 계절의 짧은 소나기에 불과합니다. 당신이라는 거대한 가능성의 바다는 언제나 변함없이 깊고 넓으니 눈앞의 언덕길에 낙심 말고, 규칙적인 수면과 식사로 먼저 일상을 지탱해 보십시오.";
      }

    } else if (hasKeyword(["진로", "꿈", "전공", "취업", "미래", "희망", "앞길", "직업"])) {
      analysis.sentiment = "보이지 않는 장래에 대한 막막함";
      analysis.concernType = "진로/미래";
      analysis.stressLevel = 60;
      analysis.stressAdvice = "진로는 평생 조각해 나가는 아름다운 점토입니다. 조급한 삽질보단, 좋아하는 스케치를 낙서처럼 편하게 해나가는 시기입니다.";
      
      if (selectedTone === "warm") {
        analysis.advice = "내 앞길이 정확히 어디로 나 있는지 흐릿하기에 고등학생 때는 그 어떤 고민보다 꿈과 진로가 버겁게 작용하곤 하지요. 지금 무언가가 뚜렷치 않은 것은 게을러서가 아니라, 비로소 세상과 자신에 대해 진중한 시선을 던지며 성장하고 있는 거룩한 흔적입니다. 당장 모든 걸 정해야 한다는 강박보단 가벼운 걸음마처럼 오늘 할 작은 하나를 기특하게 수행해 나가보길 원해요.";
      } else if (selectedTone === "friend") {
        analysis.advice = "말 그대로 미래는 정말 백지장 같아서 신나기도 하지만 오히려 더 막막하고 떨리기 바쁘지! 남들은 다 가고 싶은 학과나 확고한 목표가 있는 것 같은 자격지심에 기죽어 있는 건 아니니? 절대 기죽지 마! 원래 고등학교 땐 진로가 수십 번씩 바뀌고 아예 모르는 게 정상이니까. 천천히 하나씩 찍먹해 보면서 너만의 즐거움을 발견하면 돼. 널 끝까지 응원할게!";
      } else {
        analysis.advice = "인생의 설계를 마주한 청소년기 고유의 사색이 건강하게 자라나고 있습니다. 목표가 뚜렷하지 않은 항해는 방황처럼 아파 보여도 지도에 없는 신대륙을 찾아내는 도강의 기틀이 됩니다. 스스로의 관심 목록을 자유로이 적는 노트 한 장을 만들고, 한 걸음 물러나 주체적인 의사 결정을 하도록 주변의 자극 소음을 잠시 필터링해 볼 것을 제안합니다.";
      }

    } else if (hasKeyword(["친구", "다툼", "싸움", "오해", "인간관계", "왕따", "외톨이", "선생님", "학교생활", "소외", "소문"])) {
      analysis.sentiment = "좁은 교실 속 단절로 인한 외로움";
      analysis.concernType = "친구/대인관계";
      analysis.stressLevel = 80;
      analysis.stressAdvice = "대인관계 주파수가 어긋난 날엔 억지로 맞추기보단, 한 박자 한 귀로 듣고 한 귀로 조용히 흘려내어 영혼을 우선 보호하세요.";
      
      if (selectedTone === "warm") {
        analysis.advice = "교실이라는 아주 협소한 세계에서 누군가와 갈등이 생기거나 미묘하게 소외당한 감정은 마치 지구 끝 구덩이에 홀로 고립된 듯 가슴이 와르르 조여드는 외로움을 동반하곤 해요. 타인의 무신경한 오해나 말투로 상처를 안고 있을 터인데, 감정을 숨기느라 고단했을 마음에 진심 가득한 심리적 스킨십을 건넵니다. 당신은 오롯이 존재 자체로 아름답고 축복받을 소유입니다.";
      } else if (selectedTone === "friend") {
        analysis.advice = "헉, 친구 일로 오해가 있거나 사이가 서먹해져서 마음고생 진짜 많이 했나 보다... 속상해서 눈물 핑 돌 정도로 답답했을 텐데 안 울고 여기까지 참아낸 너 정말 기특하고 대단해! 그 친구들이 던진 상처 되는 가벼운 말이 네 소중한 매력을 결코 깎아내릴 순 절대 없어. 억지로 푸느라 비굴해질 필요 없고, 맛있는 거 먹으면서 네 편인 대화를 해주는 가족이나 반려인 등 따순 이들의 온기에 시선을 돌려봐!";
      } else {
        analysis.advice = "관계에서 발생한 거친 상호작용은 정신적인 피로도를 극심하게 발생시킵니다. 타인의 언동은 결국 외부 변수일 뿐, 그것이 당신 내면 본질의 존엄을 손상하도록 권한을 전적으로 양도하지 마십시오. 상황이 안정화될 때까지 일단 친구라는 소수의 테두리에서 심리적 정서 거리를 유지하고, 안전도가 검증된 성인 멘토 혹은 선생님과 자문을 교류하십시오.";
      }

    } else if (hasKeyword(["슬퍼", "우울", "힘들어", "외로", "짜증", "눈물", "스트레스", "죽고싶", "불안", "답답"])) {
      analysis.sentiment = "정서적 구름이 가득 메운 지치고 답답한 밤";
      analysis.concernType = "정서/심리";
      analysis.stressLevel = 85;
      analysis.stressAdvice = "스트레스 강도가 매우 무거운 정밀 주의 상태입니다. 부디 오늘 밤은 해야만 하는 모든 공부나 의무들을 방 한 구석에 잠시 밀쳐두고 잠을 포근히 취해주세요.";
      
      if (selectedTone === "warm") {
        analysis.advice = "마치 우중충한 비구름이 심장을 가득 메워서 숨이 자꾸만 턱턱 턱 막히는 슬픔과 고통이 글을 넘어 마음 깊숙이 전해져와요. 긴 이야기를 글로 직접 작성해 주는 것만으로도 살고자 하는 대단히 큰 심리적 치유의 용기입니다. 가슴 아픈 일을 이겨내려 애쓰느라 부서질 듯 지친 나날을 살았을 텐데, 오늘 밤은 그냥 '나 오늘 정말 많이 힘들었다'고 스스로 고백하며 온몸의 힘을 푹 누그러뜨려 보길 바라요.";
      } else if (selectedTone === "friend") {
        analysis.advice = "아... 너 너무 외롭고 답답해서 혼자 이불 속에서 긴 모진 소리를 삼킨 거 아니야? 기운 빠지고 눈물만 나고 머릿속이 복잡할 땐 그 감정을 참는 법은 아무런 정답이 아니야. 그냥 엉엉 울어도 되고, 마음 가는 대로 화내도 다 정당하니까. 부디 네 탓하지 마, 네 잘못이 절대로 아냐! 네가 힘든 고비를 헤쳐 나오는 이 공간에 내가 무조건적인 네 지원군이 되어서 너를 꼬옥 지지하고 있을게.";
      } else {
        analysis.advice = "정서 균형이 한쪽 방향으로 과압이 걸렸을 때는 모든 행동 반경을 축소하고 보호 기제로 즉각 전환하는 판단이 필요합니다. 지각되는 고단함 혹은 불안은 인체가 긴급 복구하라고 보내는 적색 경고 신호입니다. 어떤 판단이나 개선 지침도 중단한 채 침실의 불빛을 어둡게 하고 미지근한 물을 자주 섭취하며, 정서적 항상성 회복만을 최우선하여 쉼을 배치해야 합니다.";
      }

    } else {
      // 일반적인 자유 일기 대답
      if (selectedTone === "warm") {
        analysis.advice = "일기 안에 담긴 소소하고 잔잔한 생각의 강줄기가 참으로 귀하게 와닿네요. 자신의 하루를 글이라는 정교한 창문으로 바라보며 주체성을 지키시는 것은 아주 성숙한 휴식의 수단입니다. 걱정거리가 아직 옅은 안개에 불과할지라도 하루끝에 매번 마음의 먼지를 가볍게 털어내 가면서 밝게 미소 지을 날들을 응원하겠습니다. 평화로이 숨 쉬는 시간이 되세요.";
      } else if (selectedTone === "friend") {
        analysis.advice = "헐, 오늘도 파란만장한 고딩 라이프 사느라 진짜 고생 많았다! 대단한 특별한 일이 없더라도 이렇게 매일 너의 역사를 정성껏 남겨둔다는 거 엄청 낭만 있고 기특한 것 같아. 가끔 꿀꿀하거나 심심할 때 여기에 와서 수다 떨 듯 고민을 막 써질러 줘 ㅋㅋㅋ 든든한 친구로서 네 하소연은 얼마든지 열일 제쳐놓고 다 들어줄 거니까! 뿅!";
      } else {
        analysis.advice = "일기 작성을 통한 일관된 자아 모니터링은 심리학적으로 매우 가치 높은 예방 정화 작용 중 하나입니다. 특별히 과압 스트레스 징후가 감지되지 않는 평탄한 궤도를 달리고 있음이 관측되오니, 현재 수립하신 루틴과 가이드라인을 믿으며 균형 감각을 이어가시길 바랍니다. 일지란 삶의 기압에 마주할 튼튼한 방벽이 됩니다.";
      }
    }

    return analysis;
  }

  // 5. 서버 API 전송 및 분석 런칭 프로세서
  if (analyzeBtn && diaryInput) {
    analyzeBtn.addEventListener("click", async () => {
      const diaryText = diaryInput.value.trim();
      
      // 유효성 체크
      if (diaryText.length < 5) {
        alert("오늘 있었던 마음 이야기나 일기를 최소 5자 이상 자유롭게 나누어 주세요!");
        diaryInput.focus();
        return;
      }

      // 로딩 가동
      startLoading();

      try {
        // 실제 AI Server Endpoint POST 통신 시도 (선택한 톤도 함께 전달)
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ 
            diary: diaryText,
            tone: selectedTone
          })
        });

        if (!response.ok) {
          throw new Error("서버 감정 분석 시스템 연동에 실패했습니다.");
        }

        const data = await response.json();
        
        // 실시간 API에서 에러 폴백 응답을 가져온 경우 경고 고지 (예외 처리 대응)
        if (data._isErrorFallback) {
          alert("⚠️ 실시간 AI 연동 중 백엔드 시스템 오류가 발견되어, 안전한 예비 자아 성찰 모델의 분석 제안을 수신했습니다.");
        }

        // 렌더링
        renderResult(data, diaryText);

      } catch (err) {
        console.warn("API 연동 오류 또는 수립 불가 상태로 인해 내장형 정서 진단기로 즉각 롤백 진행합니다.", err);
        
        // API 호출 실패 시 사용자(학생)에게 다정한 안내 문구 출력 (수정 필수 조치)
        alert("⚠️ 실시간 AI 연동에 일시적인 지연이 있어, 마음로그 내장형 안전 진단기(시뮬레이션 분석 모델)가 긴급 등판했습니다! 귀하의 탐구 활동에는 아무 차질이 없으니 마음 놓고 계속 활용해 주세요. 🌱");
        
        // 내장 오프라인 연산 구동
        const fallbackData = runOfflineAnalysis(diaryText);
        setTimeout(() => {
          renderResult(fallbackData, diaryText);
        }, 1500); // 1.5초 정도 정성 가득한 가상 로딩 연출
      } finally {
        stopLoading();
      }
    });
  }

  // 6. 결과 렌더링 화면 연출
  function renderResult(data, originalText) {
    // 텍스트 매핑
    resultSentiment.textContent = data.sentiment;
    
    // 고민 유형 뱃지 그리기
    let icon = "🌱";
    if (data.concernType?.includes("학업")) icon = "✏️";
    else if (data.concernType?.includes("진로")) icon = "🗺️";
    else if (data.concernType?.includes("친구") || data.concernType?.includes("관계")) icon = "🤝";
    else if (data.concernType?.includes("정서") || data.concernType?.includes("심리")) icon = "❤️";
    else if (data.concernType?.includes("일")) icon = "🌼";
    
    resultConcern.textContent = `${icon} ${data.concernType || "일반 고민"}`;
    
    // 스트레스 게이지 렌더링
    const stressVal = Math.min(Math.max(parseInt(data.stressLevel) || 50, 0), 100);
    resultStress.textContent = `${stressVal}%`;
    stressBar.style.width = `${stressVal}%`;

    // 스트레스 구간별 텍스트 매치
    let barColorClass = "from-emerald-500/80-to-teal-600/80";
    let adviceMsg = "매우 양호하고 잔잔한 마음에 머물고 있어요. 훌륭히 잘 보듬으며 유지해 주면 좋겠어요.";
    
    if (stressVal > 80) {
      barColorClass = "from-rose-500-to-red-700";
      adviceMsg = "스트레스 축도가 대단히 높습니다! 오늘 할 일을 내려놓고, 누워서 좋아하는 음악이나 가벼운 산책으로 뇌에 정서 쉼표를 찍어주는 것이 긴급하게 권장됩니다.";
    } else if (stressVal > 55) {
      barColorClass = "from-amber-400-to-orange-600";
      adviceMsg = "어느 정도의 불편함이나 피로가 마음에 차올라 있네요. 억지로 이기려 들지 말고 차분하게 혼자만의 일기로 글 작성을 하거나 미지근한 물 한 잔으로 안정을 다독이세요.";
    } else if (stressVal > 30) {
      barColorClass = "from-sky-400-to-emerald-500/80";
      adviceMsg = "정상 범주의 약한 긴장이 엿보입니다. 친구나 가족과 맛있는 음식을 도란도란 섭취하고 나면 금세 산뜻한 활기가 깃들 테니 기지개를 켜보며 걱정을 툭 털어보세요.";
    }

    stressAdviceText.textContent = adviceMsg;
    
    // 스트레스 바 그라데이션 컬러 교정
    stressBar.className = "h-full rounded-full transition-all duration-1000 bg-gradient-to-r";
    const colors = barColorClass.split("-to-");
    if (colors.length === 2) {
      // Tailwind CSS에 직접 반영하기 위해 inline style 조력도 병행
      if (stressVal > 80) {
        stressBar.style.backgroundImage = "linear-gradient(to right, #f43f5e, #be123c)";
      } else if (stressVal > 55) {
        stressBar.style.backgroundImage = "linear-gradient(to right, #fbbf24, #ea580c)";
      } else {
        stressBar.style.backgroundImage = "linear-gradient(to right, #38bdf8, #10b981)";
      }
    }

    // AI 조언 매핑 (상담사 톤에 부합하도록 로컬에서 유연한 톤 변경 보탬)
    // 서버가 시뮬레이션되지 않았고 API 응답 원본이 있다면 그대로 매칭
    if (data.aiAdvice) {
      resultAdvice.textContent = data.aiAdvice;
    } else if (data.advice) {
      resultAdvice.textContent = data.advice;
    }
    
    if (data.counselingMessage) {
      resultCounseling.textContent = data.counselingMessage;
    } else if (data.counseling) {
      resultCounseling.textContent = data.counseling;
    }

    // 결과 숨김 해제하여 부드러운 스크롤 이동
    resultArea.classList.remove("hidden");
    
    setTimeout(() => {
      resultArea.scrollIntoView({ behavior: "smooth" });
    }, 150);
  }

  // 7. 결과 복사 기능 클립보드 이식
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const sentiment = resultSentiment.textContent;
      const concern = resultConcern.textContent;
      const stress = resultStress.textContent;
      const advice = resultAdvice.textContent;
      const counseling = resultCounseling.textContent;

      const formattedText = `[🌱 마음로그 (MindLog) - 자가 진단 및 공감 피드백]
      
* 오늘의 감정 결 요약: ${sentiment}
* 주된 고민 분류: ${concern}
* 정신 스트레스 지수: ${stress}

[💌 AI 마음지기가 건네는 따듯한 공감 한마디]
"${advice}"

[🛡️ 청소년 건강 자존감 마음 안전망]
${counseling}

---
* 마음로그는 영원히 당신을 기억하고 지지합니다. 혼자 고민하고 두려워 마세요.`;

      navigator.clipboard.writeText(formattedText)
        .then(() => {
          const originalHTML = copyBtn.innerHTML;
          copyBtn.innerHTML = '<i class="w-3.5 h-3.5" data-lucide="check"></i><span>클립보드 복사완료!</span>';
          copyBtn.classList.replace("bg-white", "bg-emerald-50");
          if (window.lucide) {
            window.lucide.createIcons();
          }
          
          setTimeout(() => {
            copyBtn.innerHTML = originalHTML;
            copyBtn.classList.replace("bg-emerald-50", "bg-white");
            if (window.lucide) {
              window.lucide.createIcons();
            }
          }, 2000);
        })
        .catch(err => {
          console.error("클립보드 이식 에러", err);
          alert("결과 내용 복사가 정상 구동되지 않았습니다. 분석 창 내용을 드래그해 복사해 보세요.");
        });
    });
  }
});
