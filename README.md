# KOrigin

[데스크톱 화면](docs/previews/ja1440.webp) · [모바일 화면](docs/previews/ja390.webp)

React와 TypeScript로 HTML을 사전 렌더링하고 Vite로 스타일과 브라우저 스크립트를 빌드합니다. 별도 DB, 서버 API, 결제 기능은 없습니다. 일본어 홈은 `/`, 영어는 `/en/`, 한국어는 `/ko/`입니다. 각 언어의 `products/{slug}/`에 독립적인 상품 페이지를 생성합니다.

## 로컬 실행

Node.js 24와 npm을 사용합니다.

```sh
npm ci
npm run dev
```

표시된 주소(기본 http://localhost:4173/)를 엽니다. dev는 빌드 후 정적 결과를 제공합니다. 수정 시 별도 터미널에서 npm run build 후 새로고침하세요. 기존 결과만 확인하려면 npm run preview를 사용합니다.

```sh
npm run build
npm test
```

검사에는 Chromium이 필요합니다. 기본 경로는 /usr/bin/chromium입니다. 다른 환경에서는 CHROMIUM_PATH에 실행 파일 경로를 지정하세요. Playwright로 3개 언어의 홈과 8개 상품, 모바일 메뉴, 이미지, 언어 링크, 내부 앵커, 상담 상품 선택, 파일 저장, 6개 화면 폭과 axe 접근성을 검사합니다. 상품 수가 바뀌면 scripts/test.mjs의 예상 건수도 수정합니다.

## 정적 배포

- 독립 도메인 및 Cloudtype 등의 정적 호스팅에서는 SITE_ORIGIN에 실제 https 원점을 지정하고 BASE_PATH는 /로 둡니다. npm ci 후 npm run build를 실행하고 dist/ 내용만 게시하세요. 디렉터리별 index.html을 제공하는 설정이 필요합니다.
- GitHub Pages 프로젝트 경로를 사용하는 경우 다음과 같이 빌드한 뒤 dist를 Pages 아티팩트로 업로드합니다. 예시는 배포 명령을 실행하지 않습니다.

```sh
export SITE_ORIGIN=https://openentry921.github.io
export BASE_PATH=/korigin/
npm run build
npm test
```

- BASE_PATH는 앞뒤 슬래시를 포함하고 빌드와 미리보기, 검사에 같은 값을 사용합니다. SITE_ORIGIN은 경로를 제외한 원점입니다. 미지정 시 메타데이터는 로컬 주소를 사용하며 검색 노출을 막기 위해 noindex를 설정합니다. 실제 게시 전에 canonical, hreflang, OG, robots.txt와 sitemap.xml을 확인하세요.
- 환경 변수는 셸이나 호스팅 빌드 설정에서 지정합니다. CONTACT_EMAIL을 비워 두면 문의 파일만 사용자 기기에 저장합니다. 공개 승인된 수신 주소를 지정하면 메일 앱에서 초안을 열고 사용자가 발송합니다. 자동 전송이나 수신 확인은 하지 않습니다. 서버 연동 시 src/main.ts의 제출 처리를 교체하고 서버 검증, 개인정보 동의 및 보관 정책, 스팸 방지와 실제 접수 응답을 구현하세요. 비밀키를 클라이언트에 넣지 마세요.

## 콘텐츠 관리

- src/data/categories.ts에서 공개 가능한 상품군을 정의합니다. 현재 막걸리만 상품 목록에 있습니다. 식품은 발굴 상담을 소개합니다.
- src/data/manufacturers.ts의 제조사와 src/data/products.ts의 고유 slug, 용량, 도수, 원재료, 세 언어의 상품명·소개·풍미·추천 요리, 사진 경로를 함께 관리합니다. 사진 속성명은 photo이며 public 기준 상대 경로입니다. 사진은 라벨을 변경하지 않고 원본 비율로 표시합니다.
- src/locales/index.ts는 언어별 카피, scripts/render.tsx는 공통 화면과 정적 페이지 생성, src/styles/site.css는 반응형 레이아웃을 담당합니다.
- public/images/products와 manufacturers는 제공 자료의 제품 4종과 양조장 외관·제조 과정입니다. food-pairing은 제공된 한식·스시·스테이크 사진입니다. 원본 문서에서 삽입 이미지 파일을 추출해 웹용으로 변환했습니다. brand/table.webp는 OpenAI ImageGen으로 만든 식탁 연출 컷입니다. korigin.webp, share.jpg, favicon.png, apple-touch-icon.png는 제공받은 공식 로고에서 변환했습니다. 제품 병이나 제조 현장을 생성하지 않았습니다. 폰트는 Fontsource에서 제공하는 Inter와 Noto Sans JP/KR을 자체 호스팅합니다.
- 특정 거래처 제안은 별도 비공개 저장소와 인증·권한 검사가 있는 서비스로 운영합니다. 공개 빌드나 숨겨진 주소에 비공개 자료를 넣지 않습니다.

[공개 전 확인 목록](RELEASE.md)

## 솔래원

2026년 회사소개서의 제품표(27쪽)와 상세 설명(맑은강원 34쪽, 맑은송이 40쪽, 자연송이주 44쪽, DMZ 48쪽)을 대조했습니다. public/images/solraewon에는 해당 제품 사진과 공장(8쪽), 숲속 맑은송이(39쪽), 송이(44쪽) 사진을 사용했습니다. 음식 조합은 KOrigin의 제안입니다. CAPTURE=1 npm test로 /tmp/caps에 검토용 화면을 저장합니다.

## 첫 화면 제품 슬라이드

`src/data/showcase.ts`의 sequence 배열 순서가 표시 순서입니다. 기존 상품의 slug와 배경색 tone, 세 언어 문구를 추가하거나 해당 항목을 빼면 됩니다. 노출 시간 ms는 밀리초 단위이며 생략하면 5초입니다. 첫 항목인 맑은송이는 7000으로 설정했습니다. scene은 public/images 기준 확장자를 뺀 WebP 사진 경로입니다. 생략하면 원래 제품 사진을 표시합니다. hero/ 아래의 세로 사진은 전체 병이 보이게 표시합니다. 제품명과 주소는 상품 데이터에서 가져옵니다. 상품 수 변경 시 scripts/test.mjs와 scripts/slider.mjs의 예상 건수와 시간 검증도 갱신하세요.

맑은강원과 DMZ 사진은 솔래원 2026 소개서 33·47쪽에서 추출했습니다. [슬라이드 화면](docs/previews/hero-slider/)
