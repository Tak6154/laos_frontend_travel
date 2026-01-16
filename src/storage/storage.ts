// 파일: src/storage/storage.ts
// 설명: Web Storage(localStorage, sessionStorage)와 상호작용하기 위한
//       JSON 직렬화/역직렬화 유틸리티 함수를 제공합니다.

/**
 * 스토리지에서 JSON 문자열을 안전하게 읽고 파싱합니다.
 * @template T - 파싱 후 기대되는 데이터 타입.
 * @param {Storage} storage - 사용할 스토리지 객체 (localStorage 또는 sessionStorage).
 * @param {string} key - 읽어올 데이터의 키.
 * @param {T} fallback - 키가 없거나 파싱에 실패했을 때 반환할 기본값.
 * @returns {T} - 파싱된 데이터 또는 기본값.
 */
export function readJson<T>(
  storage: Storage,
  key: string,
  fallback: T,
): T {
  const raw = storage.getItem(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/**
 * 주어진 값을 JSON 문자열로 변환하여 스토리지에 씁니다.
 * @param {Storage} storage - 사용할 스토리지 객체 (localStorage 또는 sessionStorage).
 * @param {string} key - 데이터를 저장할 키.
 * @param {unknown} value - 저장할 값 (JSON으로 변환 가능한 모든 타입).
 */
export function writeJson(storage: Storage, key: string, value: unknown) {
  storage.setItem(key, JSON.stringify(value))
}

