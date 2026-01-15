// 중앙에서 사용하는 로컬/세션 스토리지 키 모음
// 변경 시 기존 저장값과의 호환성에 주의하세요.
export const STORAGE_KEYS = {
  email: 'mt_email',
  userNum: 'mt_user_num',
  accessToken: 'mt_accesstoken',
  refreshToken: 'mt_refreshtoken',
  mbtiPersona: 'mt_mbti_persona',
  users: 'mt_users',
  persona: 'mt_persona',
  answers: 'mt_answers',
  favorites: 'mt_favorites',
  history: 'mt_history',
} as const
