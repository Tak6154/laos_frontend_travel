import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import translationEn from "./locales/en.json";
import translationKo from "./locales/ko.json";
import translationLo from "./locales/lo.json";

const resources = {
  en: {
    translation: translationEn,
  },
  ko: {
    translation: translationKo,
  },
  lo:{
    translation: translationLo
  }
};

i18n.use(initReactI18next).init({ 
  resources,
  fallbackLng: "ko",
  debug: true,
  interpolation: {
    escapeValue: false, // react already safes from xss
  },
  lng: localStorage.getItem("lng") || "ko",
});

export default i18n;