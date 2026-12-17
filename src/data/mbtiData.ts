export type MbtiGroup = 'NT' | 'NF' | 'SJ' | 'SP';

export type MbtiType =
  | 'INTJ'
  | 'INTP'
  | 'ENTJ'
  | 'ENTP'
  | 'INFJ'
  | 'INFP'
  | 'ENFJ'
  | 'ENFP'
  | 'ISTJ'
  | 'ISFJ'
  | 'ESTJ'
  | 'ESFJ'
  | 'ISTP'
  | 'ISFP'
  | 'ESTP'
  | 'ESFP';

export type SituationKey = 'contact' | 'fight' | 'flirting' | 'breakup';

export interface SituationGuide {
  innerThought: string;
  doAction: string;
  dontAction: string;
}

export interface MbtiStats {
  expressiveness: number;
  jealousy: number;
  contactFrequency: number;
  planOriented: number;
  empathy: number;
}

export interface MbtiMatch {
  type: MbtiType;
  reason: string;
}

export interface MbtiProfile {
  type: MbtiType;
  group: MbtiGroup;
  nickname: string;
  keywords: [string, string, string];
  summary: string;
  situations: Record<SituationKey, SituationGuide>;
  defaultStats: MbtiStats;
  bestMatch: MbtiMatch;
  worstMatch: MbtiMatch;
}

export const MBTI_DATA: Record<MbtiType, MbtiProfile> = {
  INTJ: {
    type: 'INTJ',
    group: 'NT',
    nickname: '용의주도한 전략가',
    keywords: ['#연애도계획대로', '#겉바속촉직진', '#의미없는연락질색'],
    summary:
      '연애를 시작하기 전까지 머릿속으로 수많은 시뮬레이션을 돌려봅니다. 한 번 내 사람이라고 판단하면 누구보다 진지하고 헌신적으로 미래를 함께 설계해요. 감정적인 애교나 빈말은 서툴지만, 행동과 해결책으로 사랑을 증명하는 타입입니다. 다만 혼자만의 동굴 시간이 꼭 필요해서 연락이 뜸해질 때가 있습니다.',
    situations: {
      contact: {
        innerThought: '지금 할 말도 없는데 굳이 카톡을 계속 이어가야 하나? 내 할 일부터 끝내고 밤에 몰아서 답장해야지.',
        doAction: '용건이나 공유할 흥미로운 주제를 던져주고, 답장이 늦어도 쿨하게 기다려주기.',
        dontAction: '10분 간격으로 "뭐해?", "바빠?", "자?" 같은 의미 없는 연속 카톡 보내기.',
      },
      fight: {
        innerThought: '지금 서로 감정만 격해졌네. 팩트로 정리해서 해결해야지, 왜 자꾸 서운한 감정 얘기만 하는 걸까.',
        doAction: '잠시 생각 정리할 시간을 준 뒤, 논리적이고 차분하게 문제의 원인과 해결책을 이야기하기.',
        dontAction: '감정에 호소하며 울거나 "그냥 내가 다 잘못했네"라며 논점을 흐리기.',
      },
      flirting: {
        innerThought: '이 사람 나랑 가치관도 맞고 괜찮은데? 데이트 동선까지 완벽하게 짜서 호감을 어필해봐야겠다.',
        doAction: '지적인 대화를 나누거나 본인의 확실한 매력과 목표의식을 자연스럽게 보여주기.',
        dontAction: '밀당한다고 일부러 답장을 늦추거나 애매한 태도로 헷갈리게 하기.',
      },
      breakup: {
        innerThought: '이미 머릿속으로 수십 번 이별 시뮬레이션을 끝냈다. 더 이상 발전 가능성이 보이지 않아.',
        doAction: '구차하게 매달리기보다 담백하게 이유를 묻고 깔끔하게 정리하기.',
        dontAction: '감정적으로 매달리거나 주변 지인들을 동원해 설득하려고 하기.',
      },
    },
    defaultStats: {
      expressiveness: 28,
      jealousy: 35,
      contactFrequency: 30,
      planOriented: 95,
      empathy: 42,
    },
    bestMatch: {
      type: 'ENFP',
      reason: 'INTJ의 딱딱한 일상에 ENFP의 밝은 에너지가 활력을 불어넣어 주고, 서로의 다름을 매력으로 느낍니다.',
    },
    worstMatch: {
      type: 'ESFP',
      reason: '즉흥적이고 감정 표현이 풍부한 ESFP와 계획적이고 혼자만의 시간이 필요한 INTJ는 템포가 정반대예요.',
    },
  },
  INTP: {
    type: 'INTP',
    group: 'NT',
    nickname: '호기심 많은 사색가',
    keywords: ['#알고리즘연애', '#귀차니즘만렙', '#진지한덕질공유'],
    summary:
      '연애에 큰 관심이 없어 보이지만, 막상 호기심이 생기는 상대를 만나면 밤새워 대화할 만큼 빠져듭니다. 구속받거나 통제당하는 걸 극도로 싫어해서 서로의 개인 시간을 존중해 주는 연애를 선호해요. 표현은 서툴러도 내가 좋아하는 밈이나 흥미로운 지식을 공유한다면 그게 바로 애정 표현입니다.',
    situations: {
      contact: {
        innerThought: '아 카톡 왔네. 읽고 머릿속으로 답장했는데 보낸 줄 알았다... 미안하지만 지금 유튜브 알고리즘이 너무 재밌어.',
        doAction: '답장이 늦어도 악의가 없음을 이해하고, 흥미로운 짤이나 토론 주제를 던져주기.',
        dontAction: '"나한테 식었어?"라며 연락 빈도로 애정도를 테스트하기.',
      },
      fight: {
        innerThought: '이 상황의 인과관계가 이해가 안 가는데? 내가 뭘 잘못했는지 논리적으로 설명해 주면 고칠 텐데.',
        doAction: '돌려 말하지 말고 내가 왜 서운했는지 구체적인 이유를 직설적으로 말해주기.',
        dontAction: '"몰라서 물어?"라며 침묵 시위를 하거나 감정적으로 몰아붙이기.',
      },
      flirting: {
        innerThought: '이 사람 생각하는 게 꽤 흥미롭네. 나랑 밤새 이런 주제로 떠들 수 있을까?',
        doAction: '지적 호기심을 자극하는 대화를 나누고, 편한 친구처럼 자연스럽게 다가가기.',
        dontAction: '너무 빠른 스킨십이나 과도한 로맨틱 이벤트로 부담 주기.',
      },
      breakup: {
        innerThought: '관계에 드는 에너지가 너무 크다. 혼자 있는 게 훨씬 편하고 자유로울 것 같아.',
        doAction: '서로의 생각 차이를 담담하게 인정하고 각자의 시간을 존중하며 마무리하기.',
        dontAction: '끝없이 해명을 요구하거나 감정적인 죄책감을 심어주기.',
      },
    },
    defaultStats: {
      expressiveness: 22,
      jealousy: 25,
      contactFrequency: 24,
      planOriented: 45,
      empathy: 38,
    },
    bestMatch: {
      type: 'ENTJ',
      reason: '우유부단한 INTP를 ENTJ가 든든하게 이끌어주고, INTP의 기발한 아이디어를 ENTJ가 높이 사줍니다.',
    },
    worstMatch: {
      type: 'ESFJ',
      reason: '세심한 감정 교류와 잦은 연락을 원하는 ESFJ에게 INTP의 무심한 태도는 큰 상처가 될 수 있어요.',
    },
  },
  ENTJ: {
    type: 'ENTJ',
    group: 'NT',
    nickname: '대담한 통솔자',
    keywords: ['#직진불도저', '#효율적데이트', '#성장하는연애'],
    summary:
      '마음에 드는 사람이 생기면 잴 것 없이 바로 직진해서 쟁취하는 스타일입니다. 연애에서도 목표 지향적이라 서로 발전하고 시너지를 낼 수 있는 관계를 이상적으로 여겨요. 데이트 코스도 효율적으로 완벽하게 짜오는 편이지만, 가끔 연인의 감정을 논리로 해결하려다 서운함을 사기도 합니다.',
    situations: {
      contact: {
        innerThought: '할 일 다 끝내고 전화로 10분 만에 핵심만 얘기하는 게 카톡 100개보다 낫지 않나?',
        doAction: '바쁠 때는 쿨하게 배려해 주고, 통화할 때 짧고 굵게 애정을 표현해 주기.',
        dontAction: '약속 시간이나 계획을 자꾸 번복하며 비효율적으로 굴기.',
      },
      fight: {
        innerThought: '그래서 결론이 뭔데? 누가 잘못했는지 따지고 앞으로 안 그러면 되는 거 아니야?',
        doAction: '감정을 먼저 가라앉힌 뒤, 현실적인 대안과 재발 방지책을 함께 논의하기.',
        dontAction: '논리 없이 떼쓰거나 자존심을 건드리며 명령조로 말하기.',
      },
      flirting: {
        innerThought: '시간 낭비할 필요 없다. 이번 주말에 시간 비워두라고 하고 바로 데이트 신청해야지.',
        doAction: '당당하고 자신감 있는 태도를 보이고, 본인의 일이나 학업에 열정적인 모습 어필하기.',
        dontAction: '우유부단하게 결정 장애를 보이거나 수동적으로 끌려다니기.',
      },
      breakup: {
        innerThought: '이 관계는 더 이상 미래가 없다. 시간 낭비하기 전에 오늘 확실히 끝내야겠다.',
        doAction: '구질구질하게 붙잡지 말고 쿨하고 단호하게 이별을 받아들이기.',
        dontAction: '감정적으로 매달리거나 뒷담화로 명예를 훼손하기.',
      },
    },
    defaultStats: {
      expressiveness: 62,
      jealousy: 48,
      contactFrequency: 52,
      planOriented: 92,
      empathy: 36,
    },
    bestMatch: {
      type: 'INFP',
      reason: '강한 추진력의 ENTJ와 따뜻한 감성의 INFP가 만나 서로에게 없는 부분을 완벽히 채워줍니다.',
    },
    worstMatch: {
      type: 'ISFP',
      reason: '계획과 성장을 중시하는 ENTJ가 여유롭고 현실 안주적인 ISFP를 답답해할 수 있습니다.',
    },
  },
  ENTP: {
    type: 'ENTP',
    group: 'NT',
    nickname: '뜨거운 논쟁가',
    keywords: ['#장난꾸러기연애', '#티키타카장인', '#권태기주의보'],
    summary:
      '재치 있는 입담과 유쾌한 티키타카로 연애 초반의 텐션을 폭발시키는 타입입니다. 좋아하는 사람일수록 괜히 장난치고 놀리면서 반응을 보는 걸 즐겨요. 새로운 자극과 대화를 좋아해서 지루할 틈이 없지만, 익숙해지면 금방 권태감을 느끼거나 논쟁에서 지기 싫어하는 면이 있습니다.',
    situations: {
      contact: {
        innerThought: '와 방금 개웃긴 짤 찾았다! 바로 보내서 반응 봐야지. 근데 내가 할 말만 하고 답장은 까먹을 수도 있음.',
        doAction: '재밌는 드립에 재치 있게 받아쳐 주고, 자유로운 대화 텐션을 유지하기.',
        dontAction: '장난을 너무 진지하게 받아들이고 정색하거나 연락을 일일이 통제하기.',
      },
      fight: {
        innerThought: '어? 네 말에 논리적 허점이 있는데? 잠깐만, 내가 이 부분은 짚고 넘어가야겠어.',
        doAction: '말싸움으로 이기려 들지 말고 "네 논리는 알겠는데 내 기분이 이래"라고 감정선 짚어주기.',
        dontAction: '무조건 내 말이 맞다고 우기거나 대화 자체를 회피해 버리기.',
      },
      flirting: {
        innerThought: '이 사람 반응 너무 재밌는데? 살짝 도발해서 어떤 표정 짓는지 보고 싶다.',
        doAction: '유머 코드를 맞추고 가벼운 장난을 센스 있게 받아치며 호기심 자극하기.',
        dontAction: '너무 뻔하고 진부한 멘트나 무거운 분위기로 압박하기.',
      },
      breakup: {
        innerThought: '더 이상 설렘도 없고 대화도 안 통하네. 새로운 자극이 필요한 시점인 것 같아.',
        doAction: '쿨하게 인정하고 서로의 앞날을 응원하며 깔끔하게 돌아서기.',
        dontAction: '억지로 붙잡으려고 감정적 협박을 하거나 비꼬기.',
      },
    },
    defaultStats: {
      expressiveness: 70,
      jealousy: 40,
      contactFrequency: 55,
      planOriented: 30,
      empathy: 44,
    },
    bestMatch: {
      type: 'INFJ',
      reason: 'ENTP의 톡톡 튀는 아이디어를 INFJ가 깊이 있게 받아주고, 서로 끝없는 대화를 나눌 수 있어요.',
    },
    worstMatch: {
      type: 'ISFJ',
      reason: '안정과 규칙을 중시하는 ISFJ에게 변화무쌍하고 장난기 많은 ENTP는 불안감을 줍니다.',
    },
  },
  INFJ: {
    type: 'INFJ',
    group: 'NF',
    nickname: '선의의 옹호자',
    keywords: ['#영혼의단짝추구', '#속마음은비밀', '#조용한직진'],
    summary:
      '겉으로는 다정하고 차분해 보이지만, 속으로는 상대방의 사소한 말투와 표정까지 모두 분석하는 섬세한 타입입니다. 가벼운 썸보다는 깊은 정신적 교감을 나누는 진지한 연애를 원해요. 한 번 마음을 열면 아낌없이 주지만, 실망이 쌓이면 말없이 마음의 문을 닫아버리는 "도어슬램"을 조심해야 합니다.',
    situations: {
      contact: {
        innerThought: '방금 카톡 말투가 평소랑 좀 다른데... 내가 아까 한 말 때문에 기분 상했나? (혼자 100가지 생각 중)',
        doAction: '다정하고 일관된 말투로 안심시켜 주고, 진심이 담긴 장문의 카톡으로 마음 전하기.',
        dontAction: '단답이나 읽씹으로 괜한 오해를 사게 만들거나 성의 없이 답장하기.',
      },
      fight: {
        innerThought: '지금 말하면 상처 줄 것 같아. 일단 참았다가 혼자 생각 정리하고 얘기해야지.',
        doAction: '부드러운 분위기에서 속마음을 털어놓을 수 있도록 먼저 손을 내밀어 주기.',
        dontAction: '목소리를 높이거나 인신공격성 발언으로 깊은 상처를 남기기.',
      },
      flirting: {
        innerThought: '이 사람 내면이 참 따뜻하네. 나랑 가치관이 통하는지 조금만 더 지켜봐야겠다.',
        doAction: '진솔한 대화로 내면의 이야기를 나누고, 사소한 부분까지 기억해 주는 섬세함 보이기.',
        dontAction: '가벼운 농담이나 스킨십으로 들이대며 진정성을 의심받게 하기.',
      },
      breakup: {
        innerThought: '이미 수백 번 기회를 줬어. 이제는 정말 끝이야. 미련 없이 마음의 문을 닫을게.',
        doAction: '이미 마음을 정리했다면 붙잡기 어렵다는 걸 인정하고 조용히 물러나기.',
        dontAction: '갑작스러운 태도 변화에 화를 내며 집착하거나 억지로 이유를 캐묻기.',
      },
    },
    defaultStats: {
      expressiveness: 55,
      jealousy: 52,
      contactFrequency: 60,
      planOriented: 78,
      empathy: 94,
    },
    bestMatch: {
      type: 'ENTP',
      reason: 'ENTP의 유쾌함이 INFJ의 무거운 생각을 덜어주고, INFJ의 깊이가 ENTP를 매료시킵니다.',
    },
    worstMatch: {
      type: 'ESTP',
      reason: '현실적이고 직설적인 ESTP의 화법이 섬세한 INFJ에게 쉽게 상처를 줄 수 있어요.',
    },
  },
  INFP: {
    type: 'INFP',
    group: 'NF',
    nickname: '열정적인 중재자',
    keywords: ['#로맨틱몽상가', '#감정기복주의', '#나만의작은우주'],
    summary:
      '영화나 드라마 같은 운명적인 사랑을 꿈꾸는 낭만파입니다. 사랑하는 사람에게는 세상에서 가장 다정하고 헌신적인 연인이 되지만, 혼자만의 상상에 빠져 서운해하거나 눈물이 많아질 때도 있어요. 상처받는 걸 두려워해 먼저 다가가지 못하지만, 진심이 통하면 누구보다 깊은 사랑을 합니다.',
    situations: {
      contact: {
        innerThought: '바쁜 건 아는데... 그래도 1분만 시간 내서 보고 싶다고 해줄 수 있잖아. 나만 좋아하는 건가?',
        doAction: '사소한 일상도 자주 공유해 주고, "보고 싶다", "좋아해" 같은 애정 표현을 아끼지 않기.',
        dontAction: '이유 설명 없이 연락 두절되거나 차갑고 건조하게 답장하기.',
      },
      fight: {
        innerThought: '너무 속상해서 눈물만 나... 내가 또 예민하게 구는 건가? 근데 진짜 서운한 걸 어떡해.',
        doAction: '옳고 그름을 따지기 전에 먼저 안아주며 감정을 충분히 공감해 주기.',
        dontAction: '차갑게 팩트로 몰아붙이거나 "왜 또 울어?"라며 감정을 무시하기.',
      },
      flirting: {
        innerThought: '오늘 눈 마주친 거 설마 나한테 관심 있는 건가? 집 가서 이불 킥하면서 100번 생각해야지.',
        doAction: '은근한 다정함과 따뜻한 눈빛으로 먼저 다가가 마음을 열어주기.',
        dontAction: '장난스럽게 놀리거나 진심인지 헷갈리게 하는 애매한 태도 보이기.',
      },
      breakup: {
        innerThought: '이 사람 없는 내일이 상상이 안 돼... 내가 더 잘했으면 달라졌을까?',
        doAction: '충분히 슬퍼할 시간을 존중해 주고, 단호하지만 상처 주지 않는 말로 정리하기.',
        dontAction: '희망 고문을 하거나 차가운 말로 자존감을 깎아내리기.',
      },
    },
    defaultStats: {
      expressiveness: 68,
      jealousy: 65,
      contactFrequency: 72,
      planOriented: 35,
      empathy: 96,
    },
    bestMatch: {
      type: 'ENFJ',
      reason: 'ENFJ의 따뜻한 리더십과 넘치는 애정 표현이 유리멘탈 INFP에게 완벽한 안정감을 줍니다.',
    },
    worstMatch: {
      type: 'ESTJ',
      reason: '현실적이고 직설적인 ESTJ의 말투에 감성적인 INFP가 매일 상처받을 수 있습니다.',
    },
  },
  ENFJ: {
    type: 'ENFJ',
    group: 'NF',
    nickname: '정의로운 사회운동가',
    keywords: ['#퍼주는사랑', '#리액션부자', '#연애계골든리트리버'],
    summary:
      '사랑하는 사람에게 아낌없이 퍼주고, 상대방이 행복해하는 모습을 보며 에너지를 얻는 타입입니다. 공감 능력이 뛰어나 연인의 기분을 귀신같이 알아채고 먼저 챙겨줘요. 다만 상대방도 나만큼 표현해 주길 기대하다가 혼자 서운해하거나, 모두에게 친절해서 연인의 질투를 유발할 때가 있습니다.',
    situations: {
      contact: {
        innerThought: '오늘 힘든 일 있었나? 빨리 전화해서 목소리 듣고 응원해 주고 싶다!',
        doAction: 'ENFJ의 다정한 연락에 밝고 고마운 리액션으로 화답해 주기.',
        dontAction: '성의 없는 단답이나 당연하다는 듯이 호의를 받기만 하기.',
      },
      fight: {
        innerThought: '우리가 싸우는 게 너무 힘들어. 내가 먼저 사과하고 빨리 풀고 싶다.',
        doAction: '서로의 감정을 솔직하게 나누고, 고마운 점과 미안한 점을 진심으로 표현하기.',
        dontAction: '대화를 거부하고 동굴로 들어가 버리거나 차갑게 선 긋기.',
      },
      flirting: {
        innerThought: '이 사람 챙겨주고 싶다! 맛있는 거 사주고 칭찬 폭격 날려야지.',
        doAction: 'ENFJ의 호의에 진심으로 고마워하고, 나 역시 당신에게 관심이 있음을 확실히 표현하기.',
        dontAction: '어장관리로 오해하게 만들거나 철벽 치며 밀어내기.',
      },
      breakup: {
        innerThought: '내가 이렇게까지 노력했는데 안 되는 거구나... 그래도 좋은 사람으로 남고 싶어.',
        doAction: '그동안의 노력을 인정해 주고 진심을 담아 고마웠다고 인사하기.',
        dontAction: '상대방의 진심을 폄하하거나 나쁜 사람으로 몰아가기.',
      },
    },
    defaultStats: {
      expressiveness: 92,
      jealousy: 58,
      contactFrequency: 88,
      planOriented: 76,
      empathy: 95,
    },
    bestMatch: {
      type: 'INFP',
      reason: '서로의 감정을 깊이 이해하고 아껴주며, 영화 같은 로맨틱한 연애를 할 수 있는 최고의 궁합입니다.',
    },
    worstMatch: {
      type: 'ISTP',
      reason: '표현이 많고 교감을 원하는 ENFJ와 무뚝뚝하고 혼자만의 시간이 필요한 ISTP는 서로 지치기 쉬워요.',
    },
  },
  ENFP: {
    type: 'ENFP',
    group: 'NF',
    nickname: '재기발랄한 활동가',
    keywords: ['#금사빠직진녀남', '#텐션폭발', '#애교장착완료'],
    summary:
      '사랑에 빠지면 온 세상이 핑크빛으로 변하는 열정적인 로맨티스트입니다. 애정 표현에 거침이 없고, 기발한 데이트 아이디어로 연인을 웃게 만드는 매력쟁이예요. 하지만 감정 기복이 심하고 혼자서 상상의 나래를 펼치다 토라지기도 하며, 구속받는 느낌이 들면 금방 답답해합니다.',
    situations: {
      contact: {
        innerThought: '헐 대박! 지금 길 가다가 완전 귀여운 강아지 봤어! 바로 사진 찍어서 보내야지ㅋㅋㅋ',
        doAction: 'ENFP의 엉뚱하고 밝은 TMI를 즐겁게 받아주고 리액션해 주기.',
        dontAction: '"그래서?" 같은 영혼 없는 리액션으로 텐션 떨어뜨리기.',
      },
      fight: {
        innerThought: '아 짜증나고 서운해! 근데 잠깐만, 맛있는 거 먹으면 좀 풀릴 것 같기도 하고...',
        doAction: '일단 기분을 풀어준 뒤, 차분하게 핵심만 짚어서 화해하기.',
        dontAction: '심각한 분위기를 너무 오래 끌거나 논리적으로 따지며 가르치려 들기.',
      },
      flirting: {
        innerThought: '이 사람 너무 좋아! 티 안 내려고 했는데 이미 내 눈에서 하트 뿅뿅 나오는 중...',
        doAction: '함께 웃고 떠들며 긍정적인 에너지를 공유하고, 솔직하게 호감을 표현하기.',
        dontAction: '너무 진지하고 무거운 태도로 부담을 주거나 흥미를 꺾기.',
      },
      breakup: {
        innerThought: '더 이상 설레지 않고 나답게 못 있는 것 같아. 슬프지만 이젠 놓아줄 때야.',
        doAction: '감정이 휘몰아칠 때 다독여 주고, 좋은 추억으로 남길 수 있게 배려하기.',
        dontAction: '차갑게 돌변해서 그동안의 진심을 부정하기.',
      },
    },
    defaultStats: {
      expressiveness: 95,
      jealousy: 55,
      contactFrequency: 85,
      planOriented: 25,
      empathy: 88,
    },
    bestMatch: {
      type: 'INTJ',
      reason: 'ENFP의 통통 튀는 매력을 INTJ가 귀엽게 바라보고, INTJ가 중심을 잡아주어 안정적인 연애가 됩니다.',
    },
    worstMatch: {
      type: 'ISTJ',
      reason: '규칙과 현실을 중시하는 ISTJ에게 자유분방한 ENFP는 감당하기 벅찰 수 있어요.',
    },
  },
  ISTJ: {
    type: 'ISTJ',
    group: 'SJ',
    nickname: '청렴결백한 논리주의자',
    keywords: ['#한결같은소나무', '#약속은목숨', '#표현은서툴러도진심'],
    summary:
      '화려한 이벤트나 달콤한 말은 못 하지만, 한 번 내 사람으로 정하면 끝까지 책임지는 든든한 타입입니다. 약속 시간, 기념일 등 기본적인 신뢰를 목숨처럼 여기며 안정적인 연애를 추구해요. 변화나 돌발 상황을 싫어해서 데이트도 검증된 맛집이나 익숙한 코스를 선호합니다.',
    situations: {
      contact: {
        innerThought: '일하는 중이라 카톡 못 보는데, 퇴근하고 나서 정확히 답장해야지.',
        doAction: '일과 시간에는 연락을 재촉하지 말고, 일정한 패턴으로 꾸준히 연락하기.',
        dontAction: '아무 이유 없이 연락을 씹거나 밤늦게 갑작스러운 호출하기.',
      },
      fight: {
        innerThought: '갑자기 화를 내면 당황스러운데... 무엇 때문에 화가 났는지 차근차근 말해줬으면 좋겠어.',
        doAction: '감정적인 비난 대신, 사실 관계를 바탕으로 차분하게 대화하기.',
        dontAction: '과거의 잘못까지 다 끄집어내며 감정적으로 몰아붙이기.',
      },
      flirting: {
        innerThought: '이 사람 성실하고 예의 바르네. 천천히 알아가면서 믿을 만한 사람인지 봐야겠다.',
        doAction: '약속을 잘 지키고 성실한 모습을 보여주며 신뢰감을 쌓아가기.',
        dontAction: '가벼운 농담이나 잦은 약속 변경으로 신뢰를 깨뜨리기.',
      },
      breakup: {
        innerThought: '더 이상 서로에게 맞지 않는다는 결론이 났다. 감정은 접고 현실적으로 정리하자.',
        doAction: '깔끔하고 예의 바르게 마지막 인사를 나누고 각자의 길을 가기.',
        dontAction: '질질 끌면서 애매한 여지를 남기거나 감정 소모하기.',
      },
    },
    defaultStats: {
      expressiveness: 30,
      jealousy: 42,
      contactFrequency: 45,
      planOriented: 94,
      empathy: 48,
    },
    bestMatch: {
      type: 'ESFP',
      reason: '무뚝뚝한 ISTJ를 ESFP가 밝게 웃게 만들어 주고, ISTJ가 ESFP의 현실적인 부분을 챙겨줍니다.',
    },
    worstMatch: {
      type: 'ENFP',
      reason: '즉흥적이고 예측 불가능한 ENFP의 행동 패턴에 ISTJ가 큰 스트레스를 받을 수 있어요.',
    },
  },
  ISFJ: {
    type: 'ISFJ',
    group: 'SJ',
    nickname: '용감한 수호자',
    keywords: ['#세심한내조왕', '#거절못하는착한연인', '#서운함적립중'],
    summary:
      '연인의 사소한 취향과 말 한마디까지 모두 기억해 두었다가 챙겨주는 따뜻한 타입입니다. 갈등을 싫어해서 웬만한 서운함은 혼자 꾹 참고 넘기는 편이에요. 하지만 참다 참다 한계에 달하면 조용히 폭발하거나 마음을 정리해 버리니, 평소에 마음을 잘 살펴주는 것이 중요합니다.',
    situations: {
      contact: {
        innerThought: '오늘 날씨 추운데 따뜻하게 입고 나갔나? 먼저 연락해서 챙겨줘야겠다.',
        doAction: 'ISFJ의 세심한 배려에 고마움을 자주 표현하고, 안부 연락을 잘 챙겨주기.',
        dontAction: '배려를 당연하게 여기거나 무심한 태도로 일관하기.',
      },
      fight: {
        innerThought: '내가 그냥 참으면 넘어갈 일인데... 근데 이번엔 진짜 조금 서운하네.',
        doAction: '먼저 다가가서 서운한 점이 없었는지 부드럽게 물어보고 귀 기울여 주기.',
        dontAction: '큰소리를 내거나 "별것도 아닌 걸로 왜 그래"라며 무시하기.',
      },
      flirting: {
        innerThought: '이 사람한테 필요한 게 뭐가 있을까? 티 안 나게 슬쩍 챙겨줘야지.',
        doAction: '작은 호의에도 크게 고마워하고, 안정적이고 다정한 태도로 다가가기.',
        dontAction: '과도한 밀당이나 장난으로 마음을 불안하게 만들기.',
      },
      breakup: {
        innerThought: '내가 참을 수 있는 선을 넘었어. 이제는 나를 위해서라도 그만해야겠다.',
        doAction: '그동안의 배려에 진심으로 감사함을 표하고 조용히 정리하기.',
        dontAction: '끝까지 이기적인 태도로 상처 주거나 억지로 붙잡기.',
      },
    },
    defaultStats: {
      expressiveness: 58,
      jealousy: 50,
      contactFrequency: 74,
      planOriented: 82,
      empathy: 90,
    },
    bestMatch: {
      type: 'ESTP',
      reason: '조용한 ISFJ를 ESTP가 재미있게 이끌어주고, ISFJ가 ESTP의 빈틈을 따뜻하게 채워줍니다.',
    },
    worstMatch: {
      type: 'ENTP',
      reason: '장난과 논쟁을 즐기는 ENTP의 태도가 안정 지향적인 ISFJ에게 불안감을 줄 수 있어요.',
    },
  },
  ESTJ: {
    type: 'ESTJ',
    group: 'SJ',
    nickname: '엄격한 관리자',
    keywords: ['#현실주의리더', '#데이트플래너', '#책임감끝판왕'],
    summary:
      '연애에서도 현실적이고 책임감이 강한 든든한 리더 타입입니다. 데이트 코스부터 맛집 예약까지 빈틈없이 준비해 오며, 내 사람이라고 생각하면 현실적인 조언과 도움을 아끼지 않아요. 다만 옳고 그름이 뚜렷해서 연인의 감정적인 투정을 이해하지 못하거나 잔소리가 많아질 수 있습니다.',
    situations: {
      contact: {
        innerThought: '지금 회의 중이니까 끝나고 바로 전화해야지. 연락은 제때제때 하는 게 기본이지.',
        doAction: '약속과 연락 시간 등 기본적인 예의를 잘 지키고, 명확하게 의사소통하기.',
        dontAction: '이유 없이 연락을 피하거나 두루뭉술하게 말 돌리기.',
      },
      fight: {
        innerThought: '잘못한 건 인정하고 고치면 되지, 왜 자꾸 감정적으로만 얘기하는 거야?',
        doAction: '잘못을 깔끔하게 인정하고, 앞으로 어떻게 할지 현실적인 해결책을 제시하기.',
        dontAction: '논리 없이 감정만 앞세우거나 책임을 회피하기.',
      },
      flirting: {
        innerThought: '이 사람 자기 관리도 잘하고 성실하네. 호감 있으니 바로 직진해서 물어봐야겠다.',
        doAction: '성실하고 예의 바른 모습을 보여주며, 데이트 리드에 적극적으로 호응하기.',
        dontAction: '게으르거나 무책임한 모습을 보여 신뢰를 떨어뜨리기.',
      },
      breakup: {
        innerThought: '기본적인 신뢰와 존중이 깨졌다면 더 만날 이유가 없다. 깔끔하게 끝내자.',
        doAction: '감정 싸움으로 번지지 않게 이성적으로 마무리하기.',
        dontAction: '구질구질하게 매달리거나 자존심을 건드리는 말 하기.',
      },
    },
    defaultStats: {
      expressiveness: 54,
      jealousy: 45,
      contactFrequency: 62,
      planOriented: 96,
      empathy: 34,
    },
    bestMatch: {
      type: 'ISFP',
      reason: '강단 있는 ESTJ와 부드러운 ISFP가 만나 서로의 강점을 살려주는 안정적인 커플이 됩니다.',
    },
    worstMatch: {
      type: 'INFP',
      reason: '직설적이고 현실적인 ESTJ의 말투가 감수성 풍부한 INFP에게 큰 상처가 될 수 있어요.',
    },
  },
  ESFJ: {
    type: 'ESFJ',
    group: 'SJ',
    nickname: '사교적인 외교관',
    keywords: ['#다정다감끝판왕', '#기념일챙기기', '#인싸연애'],
    summary:
      '연인을 세상에서 가장 소중하게 대하고, 주변 사람들에게도 자랑하고 싶어 하는 사랑꾼입니다. 기념일이나 이벤트를 꼼꼼히 챙기며, 상대방의 기분을 맞추기 위해 노력해요. 하지만 상대방의 반응이 미지근하면 쉽게 서운해하고, 남들의 시선을 조금 의식하는 편입니다.',
    situations: {
      contact: {
        innerThought: '오늘 점심 뭐 먹었는지 궁금하다! 사진 찍어서 보내달라고 해야지.',
        doAction: '일상을 자주 공유하고, 다정한 말투로 애정을 듬뿍 표현해 주기.',
        dontAction: '무뚝뚝한 단답이나 연락 텀이 너무 길어져 불안하게 만들기.',
      },
      fight: {
        innerThought: '싸우는 분위기 너무 싫어... 빨리 풀고 예전처럼 알콩달콩 지내고 싶다.',
        doAction: '서로의 입장을 충분히 들어주고 따뜻한 말로 화해의 손길 내밀기.',
        dontAction: '냉전 상태를 오래 끌거나 차갑게 무시하기.',
      },
      flirting: {
        innerThought: '이 사람 주변 사람들도 다 좋은 사람들이네! 같이 있으면 너무 즐겁다.',
        doAction: '밝은 리액션과 칭찬으로 기분을 띄워주고, 주변 지인들에게도 좋은 인상 남기기.',
        dontAction: '눈치 없이 분위기 깨거나 지나치게 개인주의적인 태도 보이기.',
      },
      breakup: {
        innerThought: '내가 이렇게 잘해줬는데 결국 이렇게 되네... 주변 사람들한테 뭐라고 말하지?',
        doAction: '그동안의 정성을 인정해 주고, 서로 좋은 기억만 남기며 정리하기.',
        dontAction: '상대방의 험담을 하고 다니거나 차갑게 돌변하기.',
      },
    },
    defaultStats: {
      expressiveness: 88,
      jealousy: 62,
      contactFrequency: 90,
      planOriented: 80,
      empathy: 86,
    },
    bestMatch: {
      type: 'ISFP',
      reason: '다정한 ESFJ의 챙김을 ISFP가 기분 좋게 받아주고, 평화롭고 따뜻한 연애를 이어갑니다.',
    },
    worstMatch: {
      type: 'INTP',
      reason: '잦은 연락과 감정 교류를 원하는 ESFJ에게 무심한 INTP는 너무 외로운 연인이 될 수 있어요.',
    },
  },
  ISTP: {
    type: 'ISTP',
    group: 'SP',
    nickname: '만능 재주꾼',
    keywords: ['#쿨내진동', '#귀찮은거딱질색', '#행동으로보여줌'],
    summary:
      '말보다는 행동으로, 감정보다는 현실적인 해결책으로 사랑을 표현하는 시크한 타입입니다. 서로의 사생활을 존중하며 쿨하고 담백한 연애를 선호해요. 구속하거나 집착하는 걸 가장 싫어하지만, 내 사람이 위기에 처했을 때는 누구보다 빠르게 달려와 해결해 주는 든든한 면이 있습니다.',
    situations: {
      contact: {
        innerThought: '할 말 없으면 굳이 카톡 안 해도 되는 거 아닌가? 만나서 얘기하면 되지.',
        doAction: '연락 빈도에 집착하지 말고, 만났을 때의 시간에 집중하며 쿨하게 대하기.',
        dontAction: '"왜 답장 안 해?", "어디야?"라며 쉴 새 없이 위치 추적하기.',
      },
      fight: {
        innerThought: '아 피곤해... 싸우기 싫은데 일단 자리 피했다가 나중에 얘기하자.',
        doAction: '감정이 격해졌을 땐 잠시 혼자만의 시간을 준 뒤, 짧고 간결하게 대화하기.',
        dontAction: '도망가지 말라며 끝까지 붙잡고 잔소리 폭격하기.',
      },
      flirting: {
        innerThought: '굳이 티 낼 필요 있나? 그냥 같이 밥 먹고 놀다가 자연스럽게 사귀는 거지.',
        doAction: '부담스럽지 않게 취미나 액티비티를 함께 즐기며 자연스럽게 가까워지기.',
        dontAction: '억지스러운 로맨틱 이벤트나 과도한 감정 고백으로 부담 주기.',
      },
      breakup: {
        innerThought: '안 맞으면 헤어지는 거지. 구질구질하게 끌 필요 없어.',
        doAction: '쿨하게 인정하고 깔끔하게 각자의 생활로 돌아가기.',
        dontAction: '울고불고 매달리거나 이유를 끝없이 캐묻기.',
      },
    },
    defaultStats: {
      expressiveness: 25,
      jealousy: 30,
      contactFrequency: 22,
      planOriented: 38,
      empathy: 40,
    },
    bestMatch: {
      type: 'ESFJ',
      reason: '무뚝뚝한 ISTP를 ESFJ가 따뜻하게 감싸주고, ISTP가 ESFJ에게 현실적인 든든함을 줍니다.',
    },
    worstMatch: {
      type: 'ENFJ',
      reason: '끊임없는 애정 확인과 감정 교류를 원하는 ENFJ와 개인주의적인 ISTP는 부딪히기 쉬워요.',
    },
  },
  ISFP: {
    type: 'ISFP',
    group: 'SP',
    nickname: '호기심 많은 예술가',
    keywords: ['#침대밖은위험해', '#평화주의자', '#소소한힐링연애'],
    summary:
      '자극적인 연애보다는 함께 맛있는 걸 먹고, 누워서 영화를 보는 소소하고 평화로운 연애를 좋아합니다. 배려심이 깊고 거절을 잘 못해서 상대방에게 맞춰주는 편이지만, 속으로는 스트레스를 받을 수 있어요. 내 공간과 시간을 침범당하지 않으면서도 따뜻하게 안아주는 연인을 원합니다.',
    situations: {
      contact: {
        innerThought: '카톡 온 건 아는데 지금 이불 속이 너무 따뜻해서 답장하기 귀찮아... 조금만 있다 해야지.',
        doAction: '여유로운 템포를 이해해 주고, 예쁜 풍경이나 맛있는 음식 사진을 공유하기.',
        dontAction: '답장이 조금 늦었다고 서운해하며 다그치기.',
      },
      fight: {
        innerThought: '싸우는 거 너무 기빨려... 내가 잘못한 건가? 그냥 빨리 지나갔으면 좋겠다.',
        doAction: '부드러운 말투로 안심시켜 주며 차분하게 대화로 풀어가기.',
        dontAction: '날카롭게 따지거나 큰소리로 압박하기.',
      },
      flirting: {
        innerThought: '이 사람 느낌 좋다. 같이 있으면 편하고 시간 가는 줄 모르겠네.',
        doAction: '편안한 분위기를 만들어 주고, 센스 있는 칭찬으로 호감 표현하기.',
        dontAction: '너무 급하게 진도를 나가려 하거나 부담스럽게 대시하기.',
      },
      breakup: {
        innerThought: '이젠 같이 있어도 편하지가 않아. 조용히 정리하고 혼자 쉬고 싶다.',
        doAction: '서로의 다름을 인정하고 상처 주지 않는 선에서 담백하게 마무리하기.',
        dontAction: '강압적으로 붙잡거나 감정을 강요하기.',
      },
    },
    defaultStats: {
      expressiveness: 52,
      jealousy: 44,
      contactFrequency: 48,
      planOriented: 22,
      empathy: 84,
    },
    bestMatch: {
      type: 'ESTJ',
      reason: '결단력 있는 ESTJ가 ISFP를 잘 이끌어주고, ISFP의 온화함이 ESTJ의 날카로움을 녹여줍니다.',
    },
    worstMatch: {
      type: 'ENTJ',
      reason: '끊임없이 목표와 성장을 요구하는 ENTJ 옆에서 여유로운 ISFP가 숨 막혀 할 수 있어요.',
    },
  },
  ESTP: {
    type: 'ESTP',
    group: 'SP',
    nickname: '모험을 즐기는 사업가',
    keywords: ['#오늘만사는연애', '#직진스킨십', '#짜릿한텐션'],
    summary:
      '재는 것 없이 화끈하고 스릴 넘치는 연애를 즐기는 타입입니다. 마음에 드는 이성이 있으면 거침없이 다가가고, 데이트도 액티비티나 핫플레이스 위주로 역동적으로 즐겨요. 뒤끝이 없고 쿨해서 싸워도 금방 풀리지만, 진지한 미래 얘기나 구속에는 약한 모습을 보입니다.',
    situations: {
      contact: {
        innerThought: '카톡으로 길게 쓰기 귀찮은데 그냥 지금 만나서 놀자고 할까?',
        doAction: '텍스트로 길게 끌기보다 직접 만나서 재밌게 노는 데이트를 즐기기.',
        dontAction: '사소한 카톡 말투나 이모티콘 하나로 의미 부여하며 서운해하기.',
      },
      fight: {
        innerThought: '아 됐고, 맛있는 거 먹으러 가면서 풀자! 왜 이렇게 심각하게 굴어?',
        doAction: '뒤끝 없이 쿨하게 할 말만 딱 하고 빠르게 화해하기.',
        dontAction: '과거 일까지 들춰내며 며칠씩 꿍해 있기.',
      },
      flirting: {
        innerThought: '이 사람 매력 있네! 오늘 바로 번호 따고 주말에 드라이브 가자고 해야지.',
        doAction: '자신감 있고 유쾌하게 받아치며 텐션을 맞춰주기.',
        dontAction: '너무 내숭 떨거나 소극적으로 피하기만 하기.',
      },
      breakup: {
        innerThought: '재미가 없어졌어. 쿨하게 헤어지고 새로운 사람 만나는 게 낫지.',
        doAction: '미련 없이 깔끔하게 돌아서기.',
        dontAction: '감정적으로 매달리며 질척거리기.',
      },
    },
    defaultStats: {
      expressiveness: 78,
      jealousy: 46,
      contactFrequency: 58,
      planOriented: 20,
      empathy: 42,
    },
    bestMatch: {
      type: 'ISFJ',
      reason: '화끈한 ESTP와 다정한 ISFJ가 만나 서로의 부족한 부분을 채워주며 의외의 꿀케미를 자랑합니다.',
    },
    worstMatch: {
      type: 'INFJ',
      reason: '깊은 내면의 교감을 원하는 INFJ에게 가볍고 즉흥적인 ESTP는 상처가 될 수 있어요.',
    },
  },
  ESFP: {
    type: 'ESFP',
    group: 'SP',
    nickname: '자유로운 영혼의 연예인',
    keywords: ['#핵인싸커플', '#현재충실형', '#애교폭발'],
    summary:
      '연인과 함께하는 매 순간을 축제처럼 즐기는 밝고 에너지 넘치는 타입입니다. 스킨십과 애정 표현이 풍부해서 연인을 늘 사랑받는 기분이 들게 해줘요. 심각하고 무거운 분위기를 싫어하며, 즉흥적인 데이트를 즐기지만 혼자 있는 걸 외로워해 연락이 잦은 편입니다.',
    situations: {
      contact: {
        innerThought: '심심해 죽겠네! 지금 뭐해? 빨리 나랑 놀자고 해줘!!',
        doAction: '자주 연락하고 밝은 리액션으로 함께 즐거운 분위기를 만들어 주기.',
        dontAction: '차갑게 무시하거나 혼자만의 동굴에 너무 오래 들어가 있기.',
      },
      fight: {
        innerThought: '우울하고 무거운 분위기 너무 싫어... 나 맛있는 거 사주면 바로 풀릴 텐데.',
        doAction: '심각하게 몰아붙이지 말고, 기분을 먼저 풀어준 뒤 가볍게 이야기하기.',
        dontAction: '논리적으로 따지며 자존심을 꺾으려 들기.',
      },
      flirting: {
        innerThought: '오늘 착장 완전 찰떡인데? 이 사람 앞에서 내 매력 다 보여줘야지!',
        doAction: '적극적으로 호응해 주고 칭찬을 아끼지 않으며 즐거운 시간 보내기.',
        dontAction: '무표정으로 일관하거나 텐션을 꺾는 진지한 태도 보이기.',
      },
      breakup: {
        innerThought: '더 이상 같이 있어도 행복하지가 않아. 슬프지만 친구들 만나서 풀어야겠다.',
        doAction: '충분히 감정 표현을 할 수 있게 두고, 좋았던 추억으로 남기기.',
        dontAction: '차가운 말로 비수를 꽂거나 억지로 붙잡기.',
      },
    },
    defaultStats: {
      expressiveness: 94,
      jealousy: 60,
      contactFrequency: 86,
      planOriented: 18,
      empathy: 82,
    },
    bestMatch: {
      type: 'ISTJ',
      reason: '진지한 ISTJ에게 ESFP가 웃음을 선물하고, ISTJ가 ESFP의 즉흥성을 든든하게 받쳐줍니다.',
    },
    worstMatch: {
      type: 'INTJ',
      reason: '조용하고 계획적인 INTJ와 시끌벅적하고 즉흥적인 ESFP는 연애 스타일이 정반대예요.',
    },
  },
};

export const MBTI_LIST: MbtiProfile[] = Object.values(MBTI_DATA);
