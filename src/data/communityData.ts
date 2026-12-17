import { MbtiType } from '@/src/data/mbtiData';

export interface MbtiComment {
  id: string;
  targetType: MbtiType;
  authorMbti: MbtiType;
  nickname: string;
  password: string;
  content: string;
  likes: number;
  createdAt: string;
}

export interface MbtiVoteCount {
  agree: number;
  disagree: number;
}

export const INITIAL_COMMENTS: MbtiComment[] = [
  {
    id: 'c-1',
    targetType: 'INTJ',
    authorMbti: 'INTJ',
    nickname: '새벽감성전략가',
    password: '1234',
    content: '연락 텀 긴 거 진짜 팩트임ㅋㅋㅋ 악의가 있는 게 아니라 내 할 일 끝내고 집중해서 답장하고 싶어서 그럼.',
    likes: 42,
    createdAt: '10분 전',
  },
  {
    id: 'c-2',
    targetType: 'ENFP',
    authorMbti: 'ENFP',
    nickname: '골든리트리버',
    password: '1234',
    content: '강아지 사진 찍어서 보내는 거 소름 돋았네요... 방금도 길고양이 찍어서 남친한테 보냈는데ㅋㅋ',
    likes: 38,
    createdAt: '24분 전',
  },
  {
    id: 'c-3',
    targetType: 'INFP',
    authorMbti: 'INFP',
    nickname: '이불속몽상가',
    password: '1234',
    content: '싸울 때 팩트로 몰아붙이면 진짜 눈물부터 터짐ㅠㅠ 먼저 안아주고 공감해주면 5분 만에 풀리는데...',
    likes: 31,
    createdAt: '1시간 전',
  },
  {
    id: 'c-4',
    targetType: 'ISTP',
    authorMbti: 'ISTP',
    nickname: '만능귀차니즘',
    password: '1234',
    content: '카톡으로 1시간 떠드는 것보다 만나서 밥 한 끼 먹는 게 백 배 나음. 읽씹 아니고 할 말 없어서 안 본 거.',
    likes: 27,
    createdAt: '2시간 전',
  },
  {
    id: 'c-5',
    targetType: 'ENTP',
    authorMbti: 'INFJ',
    nickname: '엔팁남친둔인프제',
    password: '1234',
    content: '엔팁 남친이랑 말싸움하면 논리에서 절대 못 이김ㅋㅋㅋ 그냥 내 기분 상했다고 말하는 게 직빵이에요.',
    likes: 19,
    createdAt: '3시간 전',
  },
  {
    id: 'c-6',
    targetType: 'ESFJ',
    authorMbti: 'ESFJ',
    nickname: '기념일요정',
    password: '1234',
    content: '점심 뭐 먹었는지 물어보는 거 완전 나잖아... 답장 단답으로 오면 하루 종일 신경 쓰임.',
    likes: 22,
    createdAt: '4시간 전',
  },
];

export const INITIAL_VOTES: Record<MbtiType, MbtiVoteCount> = {
  INTJ: { agree: 148, disagree: 22 },
  INTP: { agree: 132, disagree: 18 },
  ENTJ: { agree: 94, disagree: 15 },
  ENTP: { agree: 165, disagree: 29 },
  INFJ: { agree: 189, disagree: 21 },
  INFP: { agree: 210, disagree: 24 },
  ENFJ: { agree: 120, disagree: 14 },
  ENFP: { agree: 195, disagree: 19 },
  ISTJ: { agree: 112, disagree: 16 },
  ISFJ: { agree: 140, disagree: 17 },
  ESTJ: { agree: 88, disagree: 19 },
  ESFJ: { agree: 126, disagree: 15 },
  ISTP: { agree: 174, disagree: 20 },
  ISFP: { agree: 158, disagree: 18 },
  ESTP: { agree: 105, disagree: 16 },
  ESFP: { agree: 134, disagree: 21 },
};

export const HOT_TOPICS = [
  {
    type: 'INTJ' as MbtiType,
    title: '"의미 없는 안부 카톡, 진짜 읽기 싫나요?"',
    participants: 148,
  },
  {
    type: 'INFP' as MbtiType,
    title: '"싸울 때 팩트 체크 vs 무조건 공감, 뭐가 맞나요?"',
    participants: 210,
  },
  {
    type: 'ENTP' as MbtiType,
    title: '"좋아하면 일부러 놀리고 장난치는 거 팩트인가요?"',
    participants: 165,
  },
];
