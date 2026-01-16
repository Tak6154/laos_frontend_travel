// 파일: src/storage/keys.ts
// 설명: 애플리케이션 전체에서 사용되는 LocalStorage 및 SessionStorage 키를 중앙에서 관리합니다.
// 이 접근 방식은 '매직 문자열' 사용을 방지하여 코드 유지보수성을 높이고,
// 키 이름 변경 시 발생할 수 있는 오류를 줄여줍니다.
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
