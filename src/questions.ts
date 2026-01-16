/**
 * MBTI 테스트에 사용될 질문 목록을 정의하는 파일입니다.
 *
 * `getQuestions` 함수는 i18next의 번역 함수 `t`를 인자로 받아,
 * 현재 설정된 언어에 맞는 질문과 선택지가 포함된 `Question` 객체 배열을 반환합니다.
 * 이를 통해 질문의 다국어 지원이 가능해집니다.
 */
import type { Question } from './types/all'

export const getQuestions = (t: (key: string) => string): Question[] => [ //성향 테스트 질문지
  { 
    title: t("plannerPage.test.q0.title"), //E or I
    options: [t("plannerPage.test.q0.options.a"), t("plannerPage.test.q0.options.b")],
  },
  {
    title: t("plannerPage.test.q1.title"), //S or N
    options: [t("plannerPage.test.q1.options.a"), t("plannerPage.test.q1.options.b")],
  },
  {
    title: t("plannerPage.test.q2.title"), //T or F
    options: [t("plannerPage.test.q2.options.a"), t("plannerPage.test.q2.options.b")],
  },
  {
    title: t("plannerPage.test.q3.title"), //J or P
    options: [t("plannerPage.test.q3.options.a"), t("plannerPage.test.q3.options.b")],
  },
]
