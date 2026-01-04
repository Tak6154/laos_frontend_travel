export type Question = {
  title: string
  options: [string, string]
}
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
