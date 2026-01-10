import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// 중요: defineConfig 안을 화살표 함수 `({ mode }) => { ... }` 형태로 감싸야 합니다.
export default defineConfig(({ mode }) => {
  
  // 1. 이제 'mode' 변수를 사용하여 현재 환경설정을 불러올 수 있습니다.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      proxy: {
        // 예시: /api로 시작하는 요청을 env 파일에 있는 주소로 프록시
        '/api': {
          target: env.VITE_BASE_API_URL, // 여기에 .env 변수 사용
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  };
});