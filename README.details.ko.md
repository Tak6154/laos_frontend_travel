# MT 프로젝트 파일 상세 설명

이 문서는 `MT` 프로젝트의 각 파일과 디렉터리의 역할 및 주요 로직을 설명합니다.

##  프로젝트 개요

`MT`는 MBTI 기반 여행지 추천 서비스입니다. 사용자는 간단한 MBTI 테스트를 통해 자신의 성향을 파악하고, 추가적인 질문을 통해 더 개인화된 여행지를 추천받을 수 있습니다.

**주요 기술 스택**

*   **프레임워크**: React (Vite)
*   **언어**: TypeScript
*   **스타일링**: Tailwind CSS
*   **상태 관리**: React Hooks & Context API
*   **라우팅**: React Router
*   **API 클라이언트**: Axios
*   **국제화**: i18next

---

##  파일 및 디렉터리 구조

###  `src`

애플리케이션의 핵심 소스 코드가 위치하는 디렉터리입니다.

####  `src/App.tsx`

*   **역할**: 애플리케이션의 최상위 컴포넌트로, 전체적인 라우팅 구조를 정의합니다.
*   **주요 로직**:
    *   `react-router-dom`의 `Routes`와 `Route`를 사용하여 각 페이지 컴포넌트와 URL 경로를 매핑합니다.
    *   `RequireAuth` 컴포넌트를 통해 특정 라우트(예: `/planner`, `/result`)에 접근하기 전 사용자의 인증 상태를 확인합니다. 인증되지 않은 사용자는 `/login` 페이지로 리디렉션됩니다.
    *   정의되지 않은 모든 경로는 `/login`으로 리디렉션하여 예외를 처리합니다.

####  `src/main.tsx`

*   **역할**: 애플리케이션의 진입점(Entry Point)입니다. React 앱을 DOM에 렌더링하고, 라우터와 세션 복원 로직을 초기화합니다.
*   **주요 로직**:
    *   `ReactDOM.createRoot`를 사용하여 React의 루트를 생성합니다.
    *   애플리케이션을 렌더링하기 전에 즉시 실행 함수 `(async () => { ... })()` 내에서 `restoreSession()`을 호출합니다.
    *   `restoreSession()`: 페이지 새로고침 시 `localStorage`에 저장된 Refresh Token을 사용해 새로운 Access Token을 발급받아 세션을 복원합니다. 이를 통해 사용자는 로그인 상태를 유지할 수 있습니다.
    *   `BrowserRouter`로 `App` 컴포넌트를 감싸 라우팅 기능을 활성화합니다.
    *   `i18n.ts`를 임포트하여 다국어 지원 설정을 로드합니다.

####  `src/i18n.ts`

*   **역할**: `i18next` 라이브러리를 설정하여 애플리케이션의 다국어 지원(Internationalization, i18n)을 담당합니다.
*   **주요 로직**:
    *   `locales` 디렉터리에 있는 `ko.json`, `en.json`, `lo.json` 번역 파일을 리소스로 가져옵니다.
    *   `localStorage`에 저장된 언어 설정(`lng`)을 우선적으로 사용하며, 값이 없을 경우 한국어(`ko`)를 기본 언어로 설정합니다.
    *   React와 통합하기 위해 `initReactI18next` 플러그인을 사용합니다.

####  `src/questions.ts`

*   **역할**: MBTI 테스트에 사용되는 질문 목록을 다국어로 제공합니다.
*   **주요 로직**:
    *   `getQuestions` 함수는 `i18next`의 번역 함수 `t`를 인자로 받습니다.
    *   현재 설정된 언어에 맞춰 번역된 질문 제목과 선택지 텍스트를 포함하는 객체 배열을 반환합니다. 이를 통해 동적으로 언어가 변경되어도 올바른 질문을 표시할 수 있습니다.

####  `src/components`

재사용 가능한 UI 컴포넌트가 위치합니다.

*    `layout`: 페이지 전체의 구조를 잡는 레이아웃 컴포넌트
    *    `PageShell.tsx`: 모든 페이지의 공통적인 외부 뼈대(Shell)를 제공합니다. 중앙 정렬된 컨텐츠 영역과 기본 배경 스타일을 적용합니다.
*    `ui`: 버튼, 카드, 입력 필드 등 기본적인 UI 요소
    *    `Alert.tsx`: 성공, 오류, 경고 등 다양한 상태를 나타내는 알림 메시지 컴포넌트.
    *    `Badge.tsx`: 키워드나 태그를 표시하기 위한 작은 배지 컴포넌트.
    *    `Button.tsx`: 다양한 스타일(primary, secondary, outline)과 크기를 지원하는 버튼.
    *    `Card.tsx`: 컨텐츠를 감싸는 그림자가 있는 카드 UI.
    *    `ChatMessage.tsx`: 시스템 또는 사용자 메시지를 구분하여 보여주는 채팅 버블 컴포넌트.
    *    `Divider.tsx`: 컨텐츠를 시각적으로 나누는 구분선. 텍스트를 포함할 수 있습니다.
    *    `HeartButton.tsx`: '좋아요' 기능을 위한 하트 아이콘 버튼.
    *    `Input.tsx`: 라벨, 에러 메시지, 도움말 텍스트를 포함하는 입력 필드.
    *    `ProgressBar.tsx`: 테스트 진행률을 시각적으로 보여주는 프로그레스 바.
    *    `SettingsModal.tsx`: 언어 변경, 로그아웃, 회원 탈퇴 기능을 제공하는 설정 모달.
    *    `Spinner.tsx`: 데이터 로딩 중임을 나타내는 스피너 아이콘.
    *    `ToggleTabs.tsx`: 두 가지 옵션 중 하나를 선택할 수 있는 탭 UI.

####  `src/pages`

애플리케이션의 각 페이지를 구성하는 컴포넌트입니다.

*    `LoginPage.tsx`: 사용자가 아이디/비밀번호로 로그인하거나 회원가입할 수 있는 페이지. 소셜 로그인(Google) 시작 기능도 포함합니다.
*    `AuthStartPage.tsx`: Google OAuth 인증 프로세스를 시작하는 페이지. 사용자를 Google 로그인 화면으로 리디렉션합니다.
*    `AuthCallbackPage.tsx`: Google 로그인 성공 후 리디렉션되는 콜백 페이지. URL에서 받은 `code`를 백엔드에 보내 Access Token과 Refresh Token을 발급받고, 로그인 상태를 완료합니다.
*    `PlannerPage.tsx`: MBTI 질문을 순차적으로 제시하고 사용자의 답변을 수집하는 핵심 페이지. 모든 답변이 완료되면 페르소나 분석을 요청합니다.
*    `FollowupQuestionPage.tsx`: MBTI 테스트 후, 사용자에게 추가적인 요구사항(예: "연인과 함께 갈 조용한 여행지")을 입력받는 페이지. '건너뛰기'도 가능합니다.
*    `ResultPage.tsx`: 분석된 페르소나(MBTI 결과)와 추천 여행지 목록을 최종적으로 보여주는 페이지.

####  `src/services`

외부 서비스(주로 백엔드 API)와의 통신을 담당하는 로직이 위치합니다.

*    `api.ts`: **(매우 중요)**
    *   **역할**: Axios를 기반으로 하는 중앙 API 클라이언트입니다.
    *   **주요 로직**:
        *   `apiRequest` 함수: 모든 HTTP 요청을 감싸는 래퍼 함수. 요청 헤더에 자동으로 Access Token을 추가합니다.
        *   **자동 토큰 갱신**: 응답 인터셉터를 사용하여 API 요청이 `401 Unauthorized` 에러를 반환했을 때, `localStorage`의 Refresh Token을 사용해 자동으로 새로운 Access Token을 발급받고, 실패했던 원래 요청을 재시도합니다. 이 로직 덕분에 사용자는 Access Token이 만료되어도 재로그인 없이 서비스를 계속 이용할 수 있습니다.
        *   로그인, 회원가입, 페르소나 분석 등 각 API 엔드포인트에 맞는 요청 함수들( `postLogin`, `postRegister` 등)을 제공합니다.
*    `authService.ts`: 인증과 관련된 보조 함수들을 제공합니다.
    *   `buildGoogleAuthorizeUrl`: Google OAuth 인증을 시작하기 위한 URL을 생성합니다.
    *   `exchangeCodeForToken`: OAuth 콜백에서 받은 `code`를 백엔드 API를 통해 실제 토큰으로 교환합니다.
    *   `restoreSession`: 앱이 로드될 때 Refresh Token으로 세션을 복원하는 로직을 담당합니다.
*    `personaService.ts`: 페르소나 분석과 관련된 API 호출을 담당합니다.
    *   `analyzePersonaAsync`: `PlannerPage`에서 수집된 MBTI 답변을 서버에 보내 페르소나 분석을 요청합니다.

####  `src/storage`

웹 스토리지(localStorage, sessionStorage)를 안전하고 일관성 있게 사용하기 위한 함수들이 위치합니다.

*    `storage.ts`: `localStorage`와 `sessionStorage`에 JSON 데이터를 안전하게 읽고 쓰는 `readJson`과 `writeJson` 유틸리티 함수를 제공합니다.
*    `keys.ts`: 스토리지에서 사용되는 모든 키를 상수로 정의하여, 오타나 중복으로 인한 버그를 방지합니다.
*    `authStorage.ts`: 인증 토큰 관리를 전담합니다.
    *   **Access Token**: XSS(Cross-Site Scripting) 공격의 위험을 줄이기 위해 자바스크립트 변수(`inMemoryAccessToken`)에만 저장됩니다. 이 때문에 페이지를 새로고침하면 사라집니다.
    *   **Refresh Token**: 세션을 유지하기 위해 `localStorage`에 저장됩니다. 이를 통해 `restoreSession` 함수가 새 Access Token을 발급받을 수 있습니다.
*    `personaStorage.ts`: 페르소나 분석 결과(`Persona`)와 사용자의 MBTI 답변을 `sessionStorage`에 저장하고 관리합니다. 페이지를 이동해도 테스트 중간 결과나 최종 결과를 유지할 수 있게 합니다.

####  `src/types`

애플리케이션 전반에서 사용되는 TypeScript 타입 정의가 위치합니다.

*    `all.ts`: API 응답, 데이터 모델( `Persona`, `Question`), UI 컴포넌트의 `Props` 등 모든 공용 타입을 한 곳에서 정의하여 관리합니다.

####  `src/locales`

다국어 지원을 위한 번역 파일이 위치합니다.

*    `ko.json`: 한국어 번역
*    `en.json`: 영어 번역
*    `lo.json`: 라오어 번역

---

###  루트 디렉터리 설정 파일

프로젝트의 빌드, 개발 환경, 코드 스타일 등을 설정하는 파일들입니다.

*    `package.json`: 프로젝트의 의존성 라이브러리 목록과 실행 가능한 스크립트(`dev`, `build`, `lint`)를 정의합니다.
*    `vite.config.ts`: Vite 빌드 도구의 설정 파일입니다.
    *   React 플러그인을 설정합니다.
    *   개발 서버에서 `/api`로 시작하는 요청을 백엔드 서버(`VITE_BASE_API_URL`)로 전달하는 프록시(Proxy)를 설정합니다. 이는 CORS(Cross-Origin Resource Sharing) 문제를 해결하기 위함입니다.
*    `tailwind.config.cjs`: Tailwind CSS의 설정 파일. 테마, 플러그인, 그리고 스타일을 적용할 파일 범위를 지정합니다.
*    `postcss.config.cjs`: PostCSS 설정 파일. `tailwindcss`와 `autoprefixer`(브라우저 호환성을 위한 접두사 자동 추가) 플러그인을 로드합니다.
*    `eslint.config.js`: ESLint 설정 파일. 코드의 문법 오류를 잡고 일관된 코딩 스타일을 유지하도록 규칙을 설정합니다.
*    `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`: TypeScript 컴파일러 설정 파일. 타입스크립트 코드를 자바스크립트로 컴파일하는 방식과 규칙을 정의합니다.
