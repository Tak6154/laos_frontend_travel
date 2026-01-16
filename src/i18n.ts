/**
 * i18next 라이브러리를 초기화하여 다국어 지원(internationalization)을 설정합니다.
 *
 * - `locales` 디렉토리에서 번역 리소스(en, ko, lo)를 가져옵니다.
 * - `initReactI18next`를 사용하여 React와 통합합니다.
 * - 브라우저 localStorage에 저장된 언어 설정을 우선적으로 로드하며, 없는 경우 'ko'를 기본으로 사용합니다.
 * - 개발 환경에서는 디버그 모드를 활성화합니다.
 */
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import type { Resource } from 'i18next'

import translationEn from './locales/en.json'
import translationKo from './locales/ko.json'
import translationLo from './locales/lo.json'

const resources: Resource = {
  en: { translation: translationEn },
  ko: { translation: translationKo },
  lo: { translation: translationLo },
}

i18n.use(initReactI18next).init({
  resources,
  fallbackLng: 'ko',
  debug: Boolean(import.meta.env.DEV),
  interpolation: { escapeValue: false },
  lng: (localStorage.getItem('lng') as string) || 'ko',
})

export default i18n

