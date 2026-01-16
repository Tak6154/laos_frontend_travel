# MBTI 기반 여행지 추천 서비스 (교육용)

이 문서는 React와 TypeScript로 구축된 MBTI 기반 여행지 추천 웹 애플리케이션의 소스 코드를 교육용으로 설명합니다. 프로젝트의 전체적인 구조, 핵심 로직, 주요 파일의 역할에 대해 자세히 알아봅니다.

## 🚀 프로젝트 개요

이 프로젝트는 사용자가 간단한 MBTI 질문에 답변하면, 그 결과를 바탕으로 개인의 성향에 맞는 여행지를 추천해주는 서비스입니다. 사용자는 추가적으로 자연어 질문을 통해 더 구체적인 추천을 받을 수도 있습니다.

**주요 기능:**
-   로컬 이메일/비밀번호 회원가입 및 로그인
-   Google 소셜 로그인 (OAuth 2.0)
-   MBTI 성향 테스트 (4가지 질문)
-   MBTI 결과에 따른 페르소나 분석 및 여행지 추천
-   자연어 추가 질문을 통한 추천 결과 구체화
-   다국어 지원 (한국어, 영어, 라오어)

## 📂 폴더 구조

프로젝트의 소스 코드는 `src` 폴더 내에 다음과 같은 구조로 정리되어 있습니다.

```
src/
├── assets/         # 이미지, 폰트 등 정적 에셋
├── components/     # 재사용 가능한 UI 컴포넌트
│   ├── layout/     # 페이지 전체 레이아웃 (PageShell)
│   └── ui/         # 버튼, 카드, 입력창 등 개별 UI 요소
├── locales/        # 다국어 지원을 위한 번역 파일 (json)
├── pages/          # 애플리케이션의 각 페이지 컴포넌트
├── services/       # API 요청, 인증 등 외부 서비스 로직
├── storage/        # 웹 스토리지(LocalStorage, SessionStorage) 관리
├── types/          # 프로젝트 전반에서 사용되는 TypeScript 타입
├── App.tsx         # 최상위 라우팅 설정
├── main.tsx        # 애플리케이션 진입점
├── i18n.ts         # i18next (다국어) 설정
└── questions.ts    # MBTI 질문 데이터
```

---

## ✨ 핵심 로직 흐름

이 프로젝트는 크게 **인증**과 **MBTI 기반 추천**이라는 두 가지 핵심 흐름을 가지고 있습니다.

### 1. 인증 흐름 (Authentication Flow)

사용자 인증은 로컬 인증과 Google OAuth 2.0을 모두 지원하며, JWT(JSON Web Token)를 사용합니다.

1.  **로그인 시도 (LoginPage)**
    *   **로컬 로그인**: 사용자가 ID/비밀번호를 입력하면 `services/api.ts`의 `postLogin` 함수가 호출되어 백엔드(`/login`)로 요청을 보냅니다.
    *   **Google 로그인**: 'Google로 로그인' 버튼을 클릭하면 `/auth/start` 페이지로 이동합니다.

2.  **Google OAuth 2.0 시작 (AuthStartPage)**
    *   `services/authService.ts`의 `buildGoogleAuthorizeUrl` 함수를 호출하여 Google 인가 서버로 리디렉션할 URL을 생성합니다.
    *   이때 CSRF 공격 방지를 위한 `state` 값을 생성하여 세션 스토리지에 저장합니다.
    *   사용자는 생성된 URL로 리디렉션되어 Google 계정으로 로그인하고 권한을 부여합니다.

3.  **OAuth 콜백 처리 (AuthCallbackPage)**
    *   Google 로그인이 성공하면, 사용자는 `/auth/callback`으로 다시 리디렉션됩니다. URL에는 `code`와 `state` 값이 쿼리 파라미터로 포함됩니다.
    *   컴포넌트는 세션 스토리지에 저장된 `state`와 콜백으로 받은 `state`를 비교하여 요청의 유효성을 검증합니다.
    *   `services/authService.ts`의 `exchangeCodeForToken` 함수를 통해 백엔드에 `code`를 보내고, 백엔드는 이를 Google 서버에 전송하여 최종적으로 **Access Token**과 **Refresh Token**을 받아옵니다.

4.  **토큰 저장 및 인증 완료**
    *   `storage/authStorage.ts`의 로직에 따라 Access Token은 **메모리에**, Refresh Token은 **LocalStorage**에 저장됩니다.
        *   **Access Token (메모리)**: 비교적 짧은 만료 기간을 가지며, API 요청 시 `Authorization` 헤더에 담겨 전송됩니다. XSS 공격에 상대적으로 안전합니다.
        *   **Refresh Token (LocalStorage)**: 긴 만료 기간을 가지며, Access Token이 만료되었을 때 새로운 Access Token을 발급받는 데 사용됩니다.
    *   인증이 완료되면 사용자는 `/planner` 페이지로 이동합니다.

5.  **자동 토큰 갱신 (Token Refresh)**
    *   `services/api.ts`에 설정된 `axios` 인터셉터는 API 요청에 대한 응답이 `401 Unauthorized`일 경우, 자동으로 Refresh Token을 사용하여 새로운 Access Token을 발급받고, 실패했던 원래 요청을 재시도합니다. 이를 통해 사용자는 로그아웃 없이 서비스를 계속 이용할 수 있습니다.

### 2. MBTI 추천 흐름

1.  **질문 시작 (PlannerPage)**
    *   사용자가 `/planner` 페이지에 진입하면 `questions.ts` 파일에서 MBTI 질문 목록을 가져와 순차적으로 보여줍니다.
    *   각 질문에 대한 사용자의 답변(`0` 또는 `1`)은 `useState`를 통해 배열에 저장됩니다.

2.  **MBTI 분석 요청**
    *   모든 질문에 대한 답변이 완료되면, `services/personaService.ts`의 `analyzePersonaAsync` 함수가 호출됩니다.
    *   이 함수는 답변 배열을 백엔드 API (`/mbti/test`)에 전송합니다.

3.  **페르소나 결과 수신 및 저장**
    *   백엔드는 답변을 기반으로 사용자의 MBTI 유형과 그에 따른 페르소나(성향 키워드, 설명, 태그 등)를 분석하여 반환합니다.
    *   `storage/personaStorage.ts`의 `setMbtiPersona` 함수를 통해 분석된 페르소나 데이터는 `sessionStorage`에 저장됩니다.

4.  **추가 질문 및 최종 추천 (FollowupQuestionPage)**
    *   사용자는 `/planner/question` 페이지로 이동하여, 자신의 성향에 더해 여행지에 대한 추가적인 요구사항(예: "조용한 휴양지로 가고 싶어")을 자연어로 입력할 수 있습니다.
    *   이 질문은 `/question` 엔드포인트로 전송되며, 백엔드는 기존 MBTI 분석 결과와 이 질문을 종합하여 최종 여행지 목록을 반환합니다.
    *   만약 사용자가 추가 질문 없이 '건너뛰기'를 선택하면, 기존 MBTI 페르소나만으로 추천이 진행됩니다.

5.  **결과 표시 (ResultPage)**
    *   최종적으로 추천된 여행지 목록과 페르소나 분석 결과가 `sessionStorage`에서 `getPersona` 함수를 통해 로드되어 사용자에게 표시됩니다.

---

## 📄 주요 파일 및 컴포넌트 설명

### `src/pages/`

-   **`LoginPage.tsx`**: 로컬 로그인/회원가입 UI와 소셜 로그인 시작점을 제공합니다. `onSubmitLogin`, `onSubmitSignup` 함수에서 각각 폼 데이터를 처리하여 API를 호출합니다.
-   **`PlannerPage.tsx`**: MBTI 질문을 순차적으로 보여주는 채팅 형태의 UI입니다. 사용자의 답변을 관리하고, 모든 답변이 완료되면 페르소나 분석을 요청합니다.
-   **`FollowupQuestionPage.tsx`**: MBTI 분석 후 추가 질문을 입력받는 페이지입니다. `normalizeQuestionResponse` 함수는 백엔드로부터 받은 복잡한 JSON 응답을 프론트엔드에서 사용하기 쉬운 `Persona` 객체 형태로 정규화하는 중요한 역할을 합니다.
-   **`ResultPage.tsx`**: 최종 분석 결과와 추천 여행지 목록을 사용자에게 보여줍니다. `sessionStorage`에 데이터가 없으면 `/planner` 페이지로 리디렉션하여 테스트를 다시 시작하도록 유도합니다.

### `src/components/`

-   **`layout/PageShell.tsx`**: 모든 페이지의 공통적인 외부 뼈대(배경색, 중앙 정렬, 최대 너비)를 제공하여 일관된 UI를 유지합니다.
-   **`ui/Button.tsx`**: 다양한 스타일(`variant`), 크기(`size`)를 지원하는 범용 버튼입니다. 프로젝트 전반에서 재사용됩니다.
-   **`ui/Card.tsx`**: 컨텐츠를 감싸는 흰색 카드 형태의 컨테이너로, 그림자와 둥근 모서리 스타일이 적용되어 있습니다.
-   **`ui/ChatMessage.tsx`**: `PlannerPage`에서 사용되며, 메시지 주체(`system` 또는 `user`)에 따라 다른 스타일(색상, 정렬)을 적용하여 채팅 UI를 구현합니다.
-   **`ui/SettingsModal.tsx`**: 언어 변경, 로그아웃, 회원 탈퇴 기능을 제공하는 모달 창입니다. `i18next`와 연동하여 언어 설정을 변경하고, `authStorage`를 비워 로그아웃을 처리합니다.

### `src/services/`

-   **`api.ts`**: `axios`를 기반으로 하는 중앙 API 클라이언트입니다. 모든 HTTP 요청은 `apiRequest` 래퍼 함수를 통해 이루어집니다. 가장 중요한 특징은 **자동 토큰 갱신 인터셉터**로, Access Token 만료 시 자동으로 갱신을 시도하여 사용자 경험을 향상시킵니다.
-   **`authService.ts`**: Google OAuth 인증과 관련된 모든 로직을 담당합니다. (URL 생성, 콜백 처리, 세션 복원 등)
-   **`personaService.ts`**: MBTI 답변을 API 서버로 보내 페르소나 분석을 요청하는 함수를 제공합니다.

### `src/storage/`

-   **`storage.ts`**: `localStorage`와 `sessionStorage`에 JSON 데이터를 안전하게 읽고 쓰는 `readJson`, `writeJson` 유틸리티 함수를 제공합니다.
-   **`keys.ts`**: 스토리지 키를 상수로 중앙에서 관리하여 '매직 문자열'을 방지하고 코드의 유지보수성을 높입니다.
-   **`authStorage.ts`**: 인증 토큰(Access/Refresh)을 관리합니다.
-   **`personaStorage.ts`**: 페르소나 및 MBTI 답변 데이터를 `sessionStorage`에 저장하고 관리합니다.

---

## ⚙️ 실행 방법

1.  **프로젝트 복제 및 종속성 설치**
    ```bash
    git clone <저장소_URL>
    cd <프로젝트_폴더>
    npm install
    ```

2.  **환경 변수 설정**
    프로젝트 루트에 `.env.local` 파일을 생성하고, 백엔드 API와 Google OAuth 클라이언트 ID 등 필요한 환경 변수를 설정합니다.
    ```
    VITE_API_BASE_URL=http://localhost:3000
    VITE_GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
    ```

3.  **개발 서버 실행**
    ```bash
    npm run dev
    ```

4.  **빌드**
    ```bash
    npm run build
    ```
