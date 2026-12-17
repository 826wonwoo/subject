import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import { db } from './index';
import { comments, factVotes, qnaPosts } from './schema';
import { hashPin } from '../lib/auth';

const SEED_PIN_HASH = hashPin('1234');

const SEED_COMMENTS = [
  { targetKind: 'mbti', targetId: 'INTJ', authorMbti: 'INTJ', nickname: '새벽감성전략가', content: '연락 텀 긴 거 진짜 팩트임ㅋㅋㅋ 악의가 있는 게 아니라 내 할 일 끝내고 집중해서 답장하고 싶어서 그럼.', likes: 42 },
  { targetKind: 'mbti', targetId: 'INTJ', authorMbti: 'INTJ', nickname: '계획대로연애중', content: '데이트 코스 3안까지 짜오는데 상대가 갑자기 "아무거나" 하면 머릿속에서 회로 정지됨.', likes: 29 },
  { targetKind: 'mbti', targetId: 'INTP', authorMbti: 'INTP', nickname: '알고리즘노예', content: '카톡 읽고 머릿속으로 답장 다 해놓고 보낸 줄 아는 거 나만 그런 거 아니었구나...', likes: 51 },
  { targetKind: 'mbti', targetId: 'INTP', authorMbti: 'INTP', nickname: '새벽3시사색', content: '좋아하는 사람한테는 내가 본 재밌는 유튜브 영상 링크 보내줌. 그게 내 최선의 애정 표현임.', likes: 33 },
  { targetKind: 'mbti', targetId: 'ENTJ', authorMbti: 'ENTJ', nickname: '직진불도저', content: '썸 탈 때 재는 거 제일 싫어함. 마음에 들면 이번 주 토요일 시간 비우라고 바로 직진함.', likes: 24 },
  { targetKind: 'mbti', targetId: 'ENTP', authorMbti: 'ENTP', nickname: '티키타카장인', content: '좋아할수록 괜히 놀리고 장난치게 됨ㅋㅋ 정색하고 받아치면 살짝 당황함.', likes: 37 },
  { targetKind: 'mbti', targetId: 'INFJ', authorMbti: 'INFJ', nickname: '도어슬램장인', content: '겉으론 웃고 있어도 속으로 이미 서운함 스택 쌓는 중... 한 번 닫으면 다시 안 염.', likes: 64 },
  { targetKind: 'mbti', targetId: 'INFJ', authorMbti: 'INFJ', nickname: '새벽편지', content: '단답이나 읽씹 당하면 "내가 아까 한 말 때문에 기분 나빴나?" 혼자 100가지 시뮬레이션 돌림.', likes: 45 },
  { targetKind: 'mbti', targetId: 'INFP', authorMbti: 'INFP', nickname: '이불속몽상가', content: '싸울 때 팩트로 몰아붙이면 진짜 눈물부터 터짐ㅠㅠ 먼저 안아주고 공감해주면 5분 만에 풀리는데...', likes: 58 },
  { targetKind: 'mbti', targetId: 'INFP', authorMbti: 'INFP', nickname: '유리멘탈로맨티스트', content: '바쁜 건 아는데 1분만 시간 내서 보고 싶다고 해줄 수 있잖아... 나만 좋아하는 건가 싶음.', likes: 39 },
  { targetKind: 'mbti', targetId: 'ENFJ', authorMbti: 'ENFJ', nickname: '연애계리트리버', content: '남친 기분 안 좋아 보이면 바로 맛있는 거 사들고 달려감. 리액션 잘해주면 하루 종일 행복함.', likes: 31 },
  { targetKind: 'mbti', targetId: 'ENFP', authorMbti: 'ENFP', nickname: '텐션폭발댕댕이', content: '강아지 사진 찍어서 보내는 거 소름 돋았네요... 방금도 길고양이 찍어서 남친한테 보냈는데ㅋㅋ', likes: 48 },
  { targetKind: 'mbti', targetId: 'ENFP', authorMbti: 'ENFP', nickname: '금사빠직진', content: '티 안 내려고 노력하는데 이미 눈에서 하트 뿅뿅 나오는 중. 주변 친구들이 다 눈치챔.', likes: 27 },
  { targetKind: 'mbti', targetId: 'ISTJ', authorMbti: 'ISTJ', nickname: '소나무같은남자', content: '표현은 서툴러도 약속 시간 10분 전에 미리 나가 있고 기념일 절대 안 까먹음.', likes: 22 },
  { targetKind: 'mbti', targetId: 'ISFJ', authorMbti: 'ISFJ', nickname: '서운함적립중', content: '웬만하면 내가 참고 넘어가는데, 고맙다는 말 한마디 안 하면 진짜 서운함.', likes: 35 },
  { targetKind: 'mbti', targetId: 'ESTJ', authorMbti: 'ESTJ', nickname: '데이트플래너', content: '맛집 예약부터 주차장 위치까지 다 알아보고 감. 상대가 시간 약속 어기면 진짜 화남.', likes: 19 },
  { targetKind: 'mbti', targetId: 'ESFJ', authorMbti: 'ESFJ', nickname: '기념일요정', content: '점심 뭐 먹었는지 물어보는 거 완전 나잖아... 답장 단답으로 오면 하루 종일 신경 쓰임.', likes: 28 },
  { targetKind: 'mbti', targetId: 'ISTP', authorMbti: 'ISTP', nickname: '만능귀차니즘', content: '카톡으로 1시간 떠드는 것보다 만나서 밥 한 끼 먹는 게 백 배 나음. 읽씹 아니고 할 말 없어서 안 본 거.', likes: 55 },
  { targetKind: 'mbti', targetId: 'ISFP', authorMbti: 'ISFP', nickname: '침대밖은위험해', content: '거창한 데이트보다 그냥 같이 누워서 넷플릭스 보고 맛있는 거 시켜 먹는 게 최고.', likes: 41 },
  { targetKind: 'mbti', targetId: 'ESFP', authorMbti: 'ESFP', nickname: '오늘만사는연애', content: '싸워도 맛있는 거 먹으러 가자고 하면 10분 만에 풀림ㅋㅋ 심각한 분위기 너무 싫어!', likes: 26 },
];

const SEED_QNA_POSTS = [
  {
    title: 'ISTP 썸남이 카톡을 6시간 만에 보는데 어장인가요?',
    content: '만나면 진짜 잘 챙겨주고 웃어주는데, 집에만 가면 카톡 답장이 기본 4~6시간 뒤에 와요. 이거 관심 없는 건가요 아니면 원래 이런가요?',
    authorMbti: 'ENFP',
    targetMbti: 'ISTP',
    nickname: '불안한엔프피',
    likes: 34,
  },
  {
    title: 'INTJ 남친이랑 싸웠는데 자꾸 팩트로만 말해서 서운해요',
    content: '나는 그냥 내 기분이 상했다고 위로받고 싶었을 뿐인데, 왜 내가 잘못했는지 조목조목 설명해요. 이럴 땐 어떻게 말해야 통할까요?',
    authorMbti: 'INFP',
    targetMbti: 'INTJ',
    nickname: '눈물많은인프피',
    likes: 28,
  },
  {
    title: 'INFJ가 갑자기 연락 텀이 길어지고 단답하면 도어슬램인가요?',
    content: '며칠 전까지 잘 지내다가 제가 사소한 약속을 한 번 미뤘는데 그 뒤로 분위기가 싸해요. 아직 기회는 있는 걸까요?',
    authorMbti: 'ESTP',
    targetMbti: 'INFJ',
    nickname: '눈치보는엣팁',
    likes: 41,
  },
  {
    title: 'ENTP 썸녀가 자꾸 저를 놀리고 장난치는데 호감 신호 맞나요?',
    content: '만날 때마다 제 말투 따라 하고 킹받게 장난치는데, 이게 친구로서 편해서 그런 건지 호감인지 헷갈립니다.',
    authorMbti: 'ISFJ',
    targetMbti: 'ENTP',
    nickname: '진지한잇프제',
    likes: 22,
  },
  {
    title: 'INFP 여친이 갑자기 혼자만의 시간이 필요하다고 하는데 기다려야 하나요?',
    content: '잘 지내다가 갑자기 동굴 들어가고 싶다는데 제가 뭘 잘못한 건지, 그냥 며칠 놔두면 돌아오는지 궁금합니다.',
    authorMbti: 'ESTJ',
    targetMbti: 'INFP',
    nickname: '답답한엣티제',
    likes: 19,
  },
  {
    title: 'ENFJ 남친이 모든 여자 사람 친구한테도 너무 친절해서 질투 나요',
    content: '저한테만 다정한 줄 알았는데 주변 사람들 다 챙겨주더라고요. 질투 난다고 솔직히 말하면 싫어할까요?',
    authorMbti: 'ISTJ',
    targetMbti: 'ENFJ',
    nickname: '속앓이잇티제',
    likes: 25,
  },
  {
    title: 'ISFP랑 썸 탈 때 진도는 어느 정도 속도로 나가는 게 좋나요?',
    content: '제가 성격이 급해서 빨리 고백하고 싶은데, 너무 들이대면 부담스러워할까 봐 걱정됩니다.',
    authorMbti: 'ENTJ',
    targetMbti: 'ISFP',
    nickname: '급한엔티제',
    likes: 17,
  },
  {
    title: 'INTP가 먼저 주말에 보자고 하는 건 엄청난 호감 맞죠?',
    content: '평소에 집 밖으로 절대 안 나가는 사람인데 먼저 전시회 보러 가자고 했어요! 이거 그린라이트 맞나요?',
    authorMbti: 'ESFJ',
    targetMbti: 'INTP',
    nickname: '설레는엣프제',
    likes: 31,
  },
];

const MBTI_TYPES = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP',
];

async function seed() {
  console.log('🌱 MBTI Lab 시드 데이터 삽입 시작...');

  // 1. 댓글 시드
  for (const c of SEED_COMMENTS) {
    await db.insert(comments).values({
      ...c,
      passwordHash: SEED_PIN_HASH,
    });
  }
  console.log(`✅ 댓글 ${SEED_COMMENTS.length}개 삽입 완료`);

  // 2. Q&A 게시글 시드
  for (const p of SEED_QNA_POSTS) {
    await db.insert(qnaPosts).values({
      ...p,
      passwordHash: SEED_PIN_HASH,
    });
  }
  console.log(`✅ Q&A 게시글 ${SEED_QNA_POSTS.length}개 삽입 완료`);

  // 3. 초기 팩트체크 투표 시드 (유형별 agree 3개, disagree 1개)
  for (const type of MBTI_TYPES) {
    const sampleVotes = [
      { mbtiType: type, guestUuid: `seed-agree-1-${type}`, voteType: 'agree' },
      { mbtiType: type, guestUuid: `seed-agree-2-${type}`, voteType: 'agree' },
      { mbtiType: type, guestUuid: `seed-agree-3-${type}`, voteType: 'agree' },
      { mbtiType: type, guestUuid: `seed-disagree-1-${type}`, voteType: 'disagree' },
    ];
    for (const v of sampleVotes) {
      await db.insert(factVotes).values(v).onConflictDoNothing();
    }
  }
  console.log('✅ 초기 팩트체크 투표 데이터 삽입 완료');
  console.log('🎉 모든 시드 작업이 완료되었습니다!');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ 시드 실행 중 오류 발생:', err);
    process.exit(1);
  });
