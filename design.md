# design · React UI 디자인 가이드

**옅은 회색 단색 배경, 흰 카드, 남색 주요 버튼, Pretendard Variable**을 사용한다. 배경 그림과 그라데이션은 생략한다. 정보의 우선순위는 글자 크기, 간격, 선택 상태로 표현한다.

## React 프로젝트에 적용하기

이 파일 하나를 프로젝트에 넣고 다음 요청문을 사용한다.

> design.md를 기준으로 기존 React 화면의 디자인을 적용해 줘. 먼저 공통 테마와 재사용 컴포넌트를 찾아 1~6절의 수치와 동작을 반영해 줘. 기존 라우팅, API, 폼 검증, 데이터 흐름, 접근성과 서비스 문구는 유지해 줘. 8절의 JSX를 참고해 필요한 부분만 통합하고, 프로젝트가 TypeScript라면 기존 타입 규칙을 따라 줘. HTML 부록의 전역 이벤트와 예제 데이터를 제품에 넣지 마. 빌드와 모바일·데스크톱 동작을 검증해 줘.

- **기존 앱**은 2절의 CSS 변수를 테마에 연결하고 3·6절을 기존 Button, Input, Card에 적용한다. CSS Modules, Tailwind 등 현재 스타일 방식을 유지한다. 같은 역할의 UI 라이브러리를 중복 설치하지 않는다.
- **새 앱**은 React와 React DOM이 설치된 JSX 환경에서 아래 명령으로 두 파일을 만든다. Node.js만 사용하며 패키지를 설치하지 않는다. 두 파일 중 하나라도 이미 있으면 덮어쓰지 않는다. 명령은 design.md가 있는 폴더에서 실행한다.

```sh
node -e "const f=require('node:fs'),m=f.readFileSync('design.md','utf8'),blocks=k=>Array.from(m.matchAll(new RegExp('^\\x60{3}'+k+'\\r?\\n([\\s\\S]*?)^\\x60{3}','gm')),x=>x[1]),css=blocks('css').slice(0,3).join('\n'),i=css.indexOf(':root'),jsx=blocks('jsx')[0];if(i<0||!jsx||f.existsSync('DesignUI.jsx')||f.existsSync('design.css'))throw Error('Check source or output names');f.writeFileSync('design.css',css.slice(0,i)+'@scope (.design-ui) {\n'+css.slice(i).replace(':root',':scope').replace('body {',':scope {').replaceAll('animation:spin ','animation:design-spin ').replace('@keyframes spin{','@keyframes design-spin{')+'\n:scope{box-sizing:border-box;min-width:0}.design-card{padding:clamp(18px,3vw,24px)}.design-card h2{margin:0;font-size:17px;font-weight:750}.design-card,.card dialog,dialog.card{overflow-wrap:anywhere}.field input[type=file]:disabled+.btn{opacity:.45}\n}');f.writeFileSync('DesignUI.jsx',jsx)"
```

두 파일을 같은 위치에 두고 앱의 컴포넌트 폴더로 옮긴다. 아래 예시는 App.jsx 옆에 두었을 때의 확인 방법이다. 실제 화면에는 8절의 개별 컴포넌트를 가져온다.

```javascript
import { DesignExample } from './DesignUI.jsx'

export default function App() {
  return <DesignExample />
}
```

- **스타일 범위**는 DesignRoot의 .design-ui 내부다. 루트는 적용할 영역에 한 번만 둔다. 생성 CSS는 2·3·6절을 CSS @scope로 감싼다. 7절의 갤러리 전용 헤더와 그리드는 제외한다. @scope를 지원하지 않는 환경에서는 2·3·6절의 규칙을 기존 테마나 CSS Modules로 옮긴다. 전체 페이지라면 앱에서 body 기본 여백을 없앤다.
- **TypeScript**는 JSX 예제의 props를 프로젝트 타입에 맞춰 선언한다. 버튼과 입력은 React.ComponentPropsWithoutRef<'button'>과 React.ComponentPropsWithoutRef<'input'>을 바탕으로 하고, 자체 size는 기본 size를 Omit한 뒤 정의한다. children은 React.ReactNode, 파일 콜백은 (file: File | null) => void, 상태 콜백은 (next: boolean) => void로 둔다.
- **서버 렌더링**에서는 이벤트가 필요한 컴포넌트만 클라이언트 경계 안에 둔다. 함수 props는 그 경계 안에서 정의한다. 전역 CSS를 루트에서 관리하는 앱은 DesignUI.jsx의 CSS import를 루트 레이아웃으로 옮긴다.
- 원본 31종의 모양과 화면 조합 4개는 9절 HTML 부록에서 확인한다. React 앱에서 부록의 script를 실행하거나 HTML 문자열을 직접 삽입하지 않는다.

## 1. 첫 화면을 구성하는 법

| 화면 | 배경과 배치 | 가장 눈에 띄는 요소 |
| --- | --- | --- |
| 로그인·연결 오류 | 단색 배경 중앙에 폭 420px 이하의 흰 카드 하나 | 짧은 제목과 가로폭을 채운 실행 버튼 |
| 목록·대시보드 | 흰 상단 바 아래 제목과 목록을 왼쪽에 맞춰 정렬 | 제목 옆의 생성 버튼, 목록의 핵심 정보 |
| 작업 화면 | 넓은 중앙 작업 영역, 필요한 도구만 양옆에 배치 | 본문과 현재 선택 상태 |
| 입력·설정 | 원래 화면의 위치를 유지하고 흰 모달을 연다 | 무엇을 바꾸는지 알려 주는 제목과 저장 버튼 |

상단 바와 본문은 같은 왼쪽 선과 최대 폭 1400px을 공유한다. 목록에서는 흰 상단 바에 메뉴와 넓은 검색창을 두고 필요할 때만 즐겨찾기를 추가한다. 기본 상단 바에는 별도 로고나 서비스 이름을 두지 않는다. 검색 기능이 없는 화면에는 검색창을 추가하지 않는다. 여러 항목을 반복할 때는 한 카드 안에서 행과 얇은 구분선으로 나눈다. 카드 안의 모든 문장에 배경이나 그림자를 추가하지 않는다.

## 2. 복사해서 쓰는 CSS 변수

기본 글꼴은 Pretendard Variable 1.3.9다. 설치된 글꼴을 먼저 찾고, 없으면 아래 CDN에서 불러온다. 외부 요청이 차단되면 시스템 한글 글꼴로 표시된다. 자체 호스팅 시 아래 URL의 파일과 [라이선스](https://cdn.jsdelivr.net/npm/pretendard@1.3.9/LICENSE)를 함께 보관하고 주소를 로컬 경로로 바꾼다.

```css
@font-face {
  font-family: "Pretendard Variable";
  src: local("Pretendard Variable"), url("https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}

:root {
	/* 포인트 남색 */
	--primary: #41539b;
	--primary-600: #394987;
	--primary-700: #2f3d72;
	--primary-200: #c3cbec;
	--primary-100: #dfe4f6;
	--primary-50: #eef1fb;
	/* 보라 (보조 강조) */
	--violet: #5b3fd9;
	--violet-300: #c7b8ff;

	/* 회색 단계 */
	--gray-25: #fcfcfd;
	--gray-50: #f9fafb;
	--gray-100: #f3f4f6;
	--gray-200: #e5e7eb;
	--gray-300: #d1d5db;
	--gray-400: #9ca3af;
	--gray-500: #6b7280;
	--gray-600: #4b5563;
	--gray-700: #374151;
	--gray-800: #1f2937;
	--gray-900: #18181b;

	/* 의미 색: 빨강=위험·오류, 초록=완료·성공, 노랑=주의·검토 대기 */
	--red: #e5484d;
	--red-600: #cd2b31;
	--red-50: #feeced;
	--red-100: #fdd8d8;
	--green: #12a150;
	--green-700: #0b7a3b;
	--green-50: #e8f7ee;
	--amber: #f5b53d;
	--amber-700: #9a6200;
	--amber-50: #fff6e3;

	/* 모서리 둥글기 */
	--radius-xl: 14px;
	--radius-lg: 12px;
	--radius-md: 10px;
	--radius-sm: 8px;

	/* 그림자: soft(살짝) < card(카드) < pop(모달처럼 크게 뜸) */
	--shadow-soft: 0 5px 17px rgba(175, 182, 199, 0.3);
	--shadow-card: 0 1px 2px rgba(16, 24, 40, 0.04), 0 10px 30px rgba(105, 98, 180, 0.08);
	--shadow-pop: 0 24px 64px rgba(30, 27, 75, 0.2);

	/* 글꼴: Pretendard를 불러오지 못하면 시스템 한글 글꼴로 */
	--font: "Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo",
		"Malgun Gothic", "Noto Sans KR", sans-serif;
}

*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--gray-50);
  color: var(--gray-900);
  font: 400 15px/1.55 var(--font);
  letter-spacing: -0.02em;
}
button, input, textarea, select { font: inherit; letter-spacing: inherit; }
```

| 역할 | 적용 방법 |
| --- | --- |
| 남색 | 기본 실행 #41539b, 마우스를 올리면 #394987, 누르면 #2f3d72. 선택 배경과 포커스는 50~200 단계 |
| 보라 | 제한된 강조에 사용. 본문 링크와 실행 버튼은 남색으로 통일 |
| 회색 | 900은 제목과 본문, 600~700은 보조 정보, 500은 설명, 200은 테두리, 50은 바탕 |
| 의미 색 | 빨강은 오류·삭제, 초록은 완료·성공, 노랑은 주의·대기. 옅은 배경에 진한 글자와 아이콘 또는 문구를 함께 둔다 |
| 그림자 | soft는 작은 보조 요소, card는 기본 흰 면, pop은 모달과 독립된 로그인 카드 |

## 3. 단색 배경과 카드

화면 전체에 옅은 회색 바탕을 사용한다. 상단은 장식 그림 없이 진한 제목과 회색 설명을 왼쪽에 정렬한다.

```css
.stage { min-height: 100dvh; background: var(--gray-50); }
.stage-inner { max-width: 1400px; margin-inline: auto; padding: 22px 24px 24px; }
.stage.auth { display: grid; place-items: center; padding: 16px; }
.card {
  min-width: 0; background: white; border: 1px solid var(--gray-200);
  border-radius: var(--radius-xl); box-shadow: var(--shadow-card);
}
.auth .card { width: min(100%, 420px); padding: clamp(20px, 5vw, 32px); box-shadow: var(--shadow-pop); }
.card h1 { margin: 0; font-size: clamp(20px, 6vw, 24px); line-height: 1.35; font-weight: 800; letter-spacing: -0.04em; }
.card p { margin: 12px 0 20px; font-size: 14px; color: var(--gray-600); }
.card :is(h1, p) { word-break: keep-all; overflow-wrap: anywhere; text-wrap: balance; }
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  min-height: 44px; padding: 0 18px; border: 1px solid transparent;
  border-radius: var(--radius-sm); background: var(--primary); color: white;
  font-weight: 700; cursor: pointer; transition: background-color .15s;
}
.btn:hover { background: var(--primary-600); }
.btn:active { background: var(--primary-700); }
.btn:disabled { opacity: .45; cursor: not-allowed; }
.btn:focus-visible { outline: 3px solid var(--primary-600); outline-offset: 3px; }
.auth .btn, .btn.full { width: 100%; }
@media (max-width: 575px) { .stage-inner { padding: 12px; } }
```

로그인·연결 오류 화면은 .stage.auth 안에 .card를 둔다. 일반 본문은 .stage-inner를 사용한다. 7절의 목록 배치에서는 .wrap을 대신 사용해 좌우 여백을 중복하지 않는다.

## 4. 글자와 컴포넌트

- **페이지 제목**은 32px·800, 모바일은 25px·800이다. 카드 제목은 17px·750, 모달 제목은 20px, 시작 화면 제목은 20~24px·800을 쓴다. 본문 15px, 설명 14px, 시간과 보조 표시 12~13px를 기준으로 한다. 긴 한국어 제목은 어절을 지키고, URL이나 파일명처럼 긴 문자열은 필요한 곳에서 줄을 바꾼다.
- **간격**은 아이콘과 글자 6~8px, 밀접한 항목 12px, 입력 필드 사이 16px, 패널 사이 18px, 영역 안쪽 20~32px를 출발점으로 삼는다.
- **모서리**는 큰 카드·모달 14px, 목록 카드 12px, 입력 10px, 버튼 8px다. 둥근 알약 형태는 짧은 상태나 이동 버튼처럼 성격이 다른 요소에 한정한다.
- **버튼**은 보통 44px, 작은 크기 34px, 큰 크기 52px다. 기본 글자 15px·700. 같은 작업 영역의 주요 버튼은 하나로 정하고 보조 동작은 흰색과 테두리로 구분한다. 코드 복사, 첫 항목 추가, 다시 시도처럼 영역 하단에 단독으로 놓인 실행 버튼은 .btn.full로 내부 폭을 채운다. 아이콘만 표시할 때 접근 가능한 이름을 준다.
- **소셜 로그인**은 카카오 로그인과 Google 계정으로 로그인 버튼을 전체 폭, 높이 48px, 간격 12px로 세로로 배치한다. Google 버튼은 옅은 회색 배경에 테두리를 투명하게 처리한다. [카카오 가이드](https://developers.kakao.com/docs/ko/kakaologin/design-guide)와 [Google 가이드](https://developers.google.com/identity/branding-guidelines?hl=ko)를 참고한다. React에서는 인증 시작 함수를 props로 전달한다. 예제는 안내만 표시한다.
- **입력**은 기본 높이 50px, 좌우 14px, 테두리 1.5px 회색이다. 아이콘이 있으면 왼쪽 42px를 확보한다. 라벨은 입력 후에도 남긴다. 파일 선택은 폴더 아이콘과 옅은 남색 점선 버튼을 전체 폭으로 배치하고 파일명은 아래에 표시한다. 모바일 입력 글자는 16px를 권장한다.
- **모달**은 기본 폭 520px, 작은 창 420px, 큰 창 640px다. 화면 양옆에 16px씩 남기고 최대 높이는 `calc(100dvh - 32px)`로 제한한다. 긴 내용은 내부에서 스크롤한다. 열 때 첫 입력으로, 닫으면 열었던 버튼으로 초점을 돌린다.
- **문구**는 ‘코드 복사’, ‘다시 시도’처럼 실행 결과가 드러나는 표현을 쓴다. 오류는 상황과 다음 행동을 함께 설명한다. 성공 토스트는 짧게, 수정할 오류는 해당 입력 가까이에 둔다.

## 5. 반응형과 사용성 점검

| 조건 | 확인할 것 |
| --- | --- |
| 320~440px | 검색창과 즐겨찾기가 겹치지 않고 버튼과 입력이 가로로 넘치지 않는다 |
| 575px 이하 | 여백을 줄이고 핵심 동작을 유지한다. 터치에서는 마우스 올리기 없이 도구가 보인다 |
| 720px 이하 | 카드 1열, 좌우 12px, 카드 간격 14px. 긴 표는 행별 카드나 가로 스크롤 영역으로 바꾼다 |
| 850px 이하 | 검색창과 보조 버튼을 첫 줄에 두고 메뉴를 다음 줄에 배치한다 |
| 721~1120px | 카드 2열, 좌우 24px, 카드 간격 18px |
| 1121px 이상 | 카드 3열, 좌우 clamp(24px, 5vw, 76px), 카드 간격 18px |
| 낮은 가로 화면·키보드 | 카드의 위아래 여백부터 줄인다. 과도한 여백 때문에 스크롤이 생기지 않게 한다 |
| 키보드·동작 줄이기 | Tab 이동, 초점 표시, 모달 복귀를 확인한다. 애니메이션은 움직임을 허용한 경우에만 켠다 |

정상 화면과 함께 로딩, 비어 있음, 오류, 비활성화, 긴 이름, 연결 복구를 확인한다. 그리드의 유동 열은 `minmax(0, 1fr)`, 줄어들어야 하는 자식은 `min-width: 0`으로 시작한다.

## 6. 공용 컴포넌트 CSS

| 용도 | 적용 방법 |
| --- | --- |
| 버튼 | .btn 기본, .alt 보조, .light 약한 강조, .danger 삭제, .full 전체 폭, .square 아이콘 전용 |
| 배치 | .row 가로 묶음, .between 양끝 정렬, .stack 세로 묶음, .line 구분선이 있는 행 |
| 입력 | .field로 라벨을 유지하고 .with로 아이콘을 감싼다. 오류는 aria-invalid와 aria-describedby로 연결한다 |
| 선택 | 네이티브 체크박스와 라디오를 기본으로 하고 즉시 반영하는 설정에는 .switch를 쓴다 |
| 상태 | .badge는 짧은 상태, .notice는 안내 문장이다. 성공 .good, 주의 .warn, 오류 .bad, 중립 .gray를 조합한다 |
| 전환 | .segment는 보기 방식, .pages는 페이지 이동에 쓴다. 실제 탭 패널에는 tablist, tab, tabpanel 역할과 방향키 이동을 구현한다 |
| 피드백 | 처리 중에는 중복 실행을 막고 진행 문구를 제공한다. 빈 상태에는 다음 행동을, 실패에는 원인과 재시도를 제공한다 |
| 오버레이 | dialog.card는 모달, .panel은 오른쪽 패널이다. 열기와 닫기에 showModal()과 close()를 쓰고 Escape와 초점 복귀를 확인한다 |



```css
button{cursor:pointer;background:none;border:0;padding:0;color:inherit;display:inline-flex;align-items:center;justify-content:center;gap:6px}
button:hover{background:var(--gray-100)}
svg.icon{width:19px;height:19px;vertical-align:middle;flex:none}
:focus-visible{outline:3px solid var(--primary-200);outline-offset:2px}
.row,.stack,.between,.line{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.stack{flex-direction:column;align-items:stretch;gap:16px}
.between,.line{justify-content:space-between}
.line{padding:10px 0;border-bottom:1px solid var(--gray-100)}
.btn.alt{background:white;border-color:var(--gray-300);color:var(--gray-700)}
.btn.alt:hover{background:var(--gray-50)}
.btn.light{background:var(--primary-50);color:var(--primary)}
.btn.light:hover{background:var(--primary-100)}
.btn.danger{background:var(--red-600)}
.btn.danger:hover{filter:brightness(.92)}
.btn.small{min-height:34px;padding:0 12px;font-size:14px}
.btn.large{min-height:52px}
.btn.square{padding:0;width:44px}
.field{display:grid;gap:7px;font-weight:650;font-size:14px;min-width:0}
.field input,textarea,select,.input{display:block;font-weight:400;background:white;border:1.5px solid var(--gray-300);width:100%;min-width:0;min-height:50px;border-radius:var(--radius-md);padding:10px 14px;font-size:15px;color:var(--gray-800)}
textarea{resize:vertical}
input::placeholder,textarea::placeholder{color:var(--gray-400)}
.with{position:relative;display:block}
.with>.icon,.with>button{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--gray-500)}
.with>button{left:auto;right:14px}
.with input{padding-inline:42px}
input{accent-color:var(--primary);margin:0}
input:is([type=checkbox],[type=radio]){width:19px;height:19px;cursor:pointer}
input.switch{appearance:none;width:42px;height:24px;border-radius:24px;background:var(--gray-300);padding:3px;transition:.2s}
.switch:checked{background:var(--primary)}
.switch:before{display:block;content:'';width:18px;height:18px;background:white;border-radius:50%;transition:.2s}
.switch:checked:before{transform:translateX(18px)}
input[type=range],progress{width:100%;accent-color:var(--primary)}
.muted,small{color:var(--gray-500);font-size:13px}
.error{color:var(--red-600)}
input[aria-invalid=true]{border-color:var(--red)}
.badge,.notice{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;background:var(--primary-50);color:var(--primary);border-radius:40px;font-size:13px;font-weight:650}
.badge .icon{width:15px;height:15px}
.notice{border-radius:9px;padding:12px;font-size:14px}
.good{color:var(--green-700);background:var(--green-50)}
.warn{color:var(--amber-700);background:var(--amber-50)}
.bad{color:var(--red-600);background:var(--red-50)}
.gray{color:var(--gray-600);background:var(--gray-100)}
.tabs,.segment{display:flex;border-bottom:1px solid var(--gray-200)}
.tabs button,.segment button{flex:1;padding:10px 4px;color:var(--gray-600);font-weight:600}
.tabs [aria-pressed=true]{box-shadow:0 2px var(--primary);color:var(--primary)}
.segment{padding:4px;background:var(--gray-100);border:0;border-radius:10px}
.segment [aria-pressed=true]{color:var(--primary);background:white;border-radius:7px;box-shadow:var(--shadow-soft)}
.pages{display:flex;justify-content:center;gap:5px}
.pages button{width:34px;height:34px;border-radius:8px}
.pages [aria-pressed=true]{background:var(--primary);color:white}
.avatar{display:inline-grid;place-items:center;border-radius:50%;width:40px;height:40px;background:var(--primary-100);color:var(--primary);font-weight:700;border:2px solid white}
.avatar+.avatar{margin-left:-10px;background:#eae4ff}
.empty{text-align:center;padding:18px;word-break:keep-all}
.empty>.icon{width:36px;height:36px;color:var(--primary)}
details{padding:12px 0}
summary{font-weight:650;cursor:pointer}
details[open] summary{margin-bottom:10px}
dialog.card{padding:26px;width:min(520px,100% - 32px);max-height:calc(100dvh - 32px);box-shadow:var(--shadow-pop)}
dialog::backdrop{background:#26306655;backdrop-filter:blur(6px)}
dialog h2{font-size:20px;margin:0}
#toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);padding:12px 20px;background:var(--gray-900);color:white;border-radius:10px;box-shadow:var(--shadow-pop);width:max-content;max-width:90%}
#toast:empty{display:none}
.spinner{display:inline-block;width:20px;height:20px;border-radius:50%;border:3px solid var(--primary-100);border-top-color:var(--primary);animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.skeleton{height:14px;background:var(--gray-100);border-radius:6px}
.tip{position:relative}
.tip:is(:hover,:focus-visible):after{content:attr(data-tip);position:absolute;bottom:110%;background:var(--gray-900);padding:5px 10px;border-radius:6px;font-size:13px;color:white;white-space:nowrap}
table{border-collapse:collapse;width:100%;font-size:14px}
td,th{text-align:left;padding:10px 4px;border-bottom:1px solid var(--gray-200)}
th{color:var(--gray-600)}
@media(max-width:575px){.field input,textarea,select{font-size:16px}
.btn{padding:0 13px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
dialog.panel{margin:0 0 0 auto;height:100dvh;max-height:100dvh;width:min(380px,100% - 16px);border-radius:14px 0 0 14px}
[popover].card{padding:22px;box-shadow:var(--shadow-pop)}
.chart{display:flex;gap:8px;height:92px;padding-bottom:20px}
.chart div{flex:1;display:flex;flex-direction:column;justify-content:end;text-align:center;position:relative}
.chart i{background:var(--primary-200);border-radius:5px 5px 0 0}
.chart div:last-child i{background:var(--primary)}
.chart small{position:absolute;top:100%;width:100%}
.timeline{list-style:none;margin:0 0 0 8px;padding:0 0 0 18px;border-left:2px solid var(--primary-100)}
.timeline li{position:relative;display:flex;justify-content:space-between;padding:12px 0}
.timeline li:before{content:"";position:absolute;left:-24px;top:18px;width:10px;height:10px;background:var(--primary);border-radius:50%}


.file-picker{display:grid;position:relative;gap:8px;min-width:0}
.file-picker input[type=file]{position:absolute;inset:0 0 auto;height:44px;min-height:0;opacity:0;cursor:pointer}
.file-picker .btn.alt{color:var(--primary);border:1px dashed var(--primary-200);background:var(--primary-50)}
.file-picker input:is(:hover,:focus-visible)+.btn{background:var(--primary-100);border-color:var(--primary)}
.file-picker input:focus-visible+.btn{outline:3px solid var(--primary-200);outline-offset:2px}
.filename{font-size:13px;font-weight:500;color:var(--gray-600);overflow-wrap:anywhere;text-align:center}

.social-login{display:grid;gap:12px;min-width:0}
.social-login .btn{min-height:48px;gap:10px;padding:0 12px;letter-spacing:0}
.social-login .kakao-login{background:#fee500;color:rgba(0,0,0,.85);font-weight:600}
.social-login .google-login{background:var(--gray-100);border:1px solid transparent;color:#1f1f1f;font:500 14px/20px Roboto,var(--font)}
.social-login .google-login:hover{background:var(--gray-200)}
.social-login .kakao-login:hover{box-shadow:0 2px 6px #0001}
.social-login .btn:active{box-shadow:inset 0 0 0 30px #0000000d}
```

## 7. 목록 화면 CSS · 선택 사항

흰 상단 바 높이는 72px, 검색창은 높이 48px에 최대 폭 680px이다. 제목 위 30px, 아래 설명과 5px, 다음 영역까지 24px을 둔다. 카드의 제목과 도구는 같은 줄에 놓고 얇은 선으로 본문과 구분한다. 예제 전용 선택자는 대상 프로젝트의 이름에 맞춰 바꾼다.

```css
a{color:inherit;text-decoration:none}
.wrap{max-width:1400px;margin:auto;padding-inline:clamp(24px,5vw,76px)}
.bar,nav,.search,.filters,.tile>header,.filter{display:flex;align-items:center}
.bar{height:72px;gap:20px}
nav{height:100%;gap:30px;font-weight:650;color:var(--gray-600)}
nav a{height:100%;display:grid;place-items:center;border-bottom:3px solid transparent;padding-top:3px}
nav a.active{color:var(--primary);border-color:currentColor}
.search{flex:1;min-width:0;max-width:680px;height:48px;margin-left:auto;background:var(--gray-50);border:1px solid var(--gray-200);border-radius:10px;padding:10px 15px;gap:12px;color:var(--gray-500)}
.search input{flex:1;min-width:0;background:none;border:none;outline:none;font-size:16px}
.search:focus-within{border-color:var(--primary)}
kbd{border:1px solid var(--gray-200);background:white;border-radius:5px;padding:0 6px;font:13px/20px monospace}
.hero{padding:30px 0 24px;display:grid;gap:5px;color:var(--gray-900)}

.hero h1{margin:0;font-size:32px;font-weight:800;letter-spacing:-.045em}
#intro{color:var(--gray-600);font-size:15px}
.filters{padding:11px 15px;gap:6px;flex-wrap:wrap;margin-bottom:20px}
.filter{padding:10px 16px;border-radius:8px;font-weight:650;gap:8px;font-size:14px;color:var(--gray-600)}
.filter.active{color:white;background:var(--primary)}
#count{margin-left:auto;padding-right:10px;font-size:14px;color:var(--gray-500)}
#grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;padding-bottom:48px}
.tile{display:flex;flex-direction:column}
.tile>header{margin:0 21px;border-bottom:1px solid var(--gray-100);padding:14px 0;gap:4px}
.tile h2{font-size:17px;font-weight:750;margin:0 auto 0 0}
.tile header button,#saved{color:var(--gray-500);padding:6px;border-radius:7px}
button[aria-pressed=true] svg{fill:var(--amber);stroke:#dc9415}
.sample{display:grid;align-content:center;min-height:235px;padding:22px 24px;gap:16px}
#grid>.empty{grid-column:1/-1;padding:50px}
pre{overflow:auto;background:var(--gray-100);padding:16px;border-radius:10px;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere}
@media(max-width:1120px){.wrap{padding-inline:24px}
#grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.filter{padding:9px}
nav{gap:18px}}
@media(max-width:850px){.search{max-width:none}
.bar{flex-wrap:wrap;height:auto;padding-top:14px;gap:10px}
nav{order:4;width:100%;height:44px;margin:0}
.sample{padding:18px}
.filters{gap:2px}
#count{display:none}}
@media(max-width:720px){#grid{grid-template-columns:minmax(0,1fr);gap:14px}
kbd{display:none}
.wrap{padding-inline:12px}
.hero{padding:22px 0 18px}
.hero h1{font-size:25px}
#intro{font-size:13px;word-break:keep-all}
.search{padding:8px 12px;gap:8px}
.filters{padding:8px;margin-bottom:14px}
.filter{flex:1 0 24%;font-size:13px;justify-content:center;padding:9px 2px;gap:4px}
.filter svg{display:none}
.sample{min-height:205px}
nav{font-size:14px}
.bar{gap:6px}}
body>header{background:white;border-bottom:1px solid var(--gray-200)}
.stage{min-height:calc(100dvh - 72px)}
```

## 8. React 컴포넌트와 조합 예제

아래 JSX는 React 18 이상을 대상으로 한다. DesignExample은 테스트 화면이다. 로그인, 파일 전송, 저장은 앱의 기존 핸들러에 연결한다. HTML 폼에서 제출을 의도한 Button에만 type="submit"을 준다.

| 컴포넌트 | 연결 방식 |
| --- | --- |
| DesignRoot, Card | 루트 안에 화면을 구성한다. Card의 title, actions, children으로 제목과 도구, 내용을 나눈다 |
| Button | variant는 alt, light, danger 중 선택한다. size는 small, large, square다. 기본형은 두 속성을 생략한다. full과 loading은 불리언이다 |
| TextField, Switch | value와 onChange, checked와 onCheckedChange로 부모 폼과 연결한다. 오류 문자열은 error로 전달한다 |
| FilePicker | onFileChange로 File 또는 null을 받는다. 제출 후 초기화할 때는 파일 상태와 함께 key를 갱신한다 |
| Segment | options의 value는 중복되지 않게 한다. value와 onValueChange는 같은 타입을 쓴다 |
| Badge, Notice | tone은 good, warn, bad, gray 중 하나다. 기본 남색은 생략한다 |
| Modal | open, onOpenChange로 제어한다. panel을 주면 오른쪽 시트다. 닫힘 처리를 위해 컴포넌트를 마운트한 채 open을 전환한다 |
| SocialLogin | onKakao와 onGoogle에 각 인증 시작 함수를 전달한다. pending 중이거나 해당 콜백이 없으면 버튼을 비활성화한다 |

반복 목록의 key는 데이터의 고유 ID로 지정한다. 내부 UI 상태와 서버 데이터를 중복 저장하지 않는다. 아이콘 전용 버튼에는 aria-label을 주고, 비동기 요청은 실패 시 입력값을 보존한다. 포털은 .design-ui 범위 안에 렌더링하거나 포털 내용에 DesignRoot를 추가한다.


```jsx
'use client'
import React, { useEffect, useId, useRef, useState } from 'react'
import './design.css'

const cx = (...values) => values.filter(Boolean).join(' ')

export function DesignRoot({ className, ...props }) {
  return <div {...props} className={cx('design-ui', className)} />
}

export function Button({ variant, size, full, loading, disabled, type = 'button',
                         className, children, ...props }) {
  return <button {...props} type={type} disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={cx('btn', variant, size, full && 'full', className)}>
    {loading && <span className="spinner" aria-hidden="true" />}
    {children}
  </button>
}

export function Card({ title, actions, children, className, ...props }) {
  return <section {...props} className={cx('card', 'stack', 'design-card', className)}>
    {title && <div className="between"><h2>{title}</h2>{actions}</div>}
    {children}
  </section>
}

export function TextField({ label, hint, error, id, ...props }) {
  const generated = useId()
  const fieldId = id || generated
  const message = error || hint
  return <div className="field">
    <label htmlFor={fieldId}>{label}</label>
    <input {...props} id={fieldId} aria-invalid={error ? true : undefined}
      aria-describedby={cx(props['aria-describedby'], message && fieldId + '-note') || undefined} />
    {message && <small id={fieldId + '-note'} className={error ? 'error' : 'muted'}
      role={error ? 'alert' : undefined}>{message}</small>}
  </div>
}

export function Switch({ label, checked, onCheckedChange, ...props }) {
  return <label className="between">{label}
    <input {...props} className="switch" type="checkbox" role="switch"
      checked={checked} onChange={e => onCheckedChange(e.target.checked)} />
  </label>
}

export function FilePicker({ label = '첨부 파일', onFileChange, accept, disabled }) {
  const [name, setName] = useState('')
  return <label className="field">{label}
    <span className="file-picker">
      <input type="file" accept={accept} disabled={disabled} aria-label={label}
        onChange={e => {
          const file = e.target.files?.[0] ?? null
          setName(file?.name ?? '')
          onFileChange?.(file)
        }} />
      <span className="btn alt full">
        <svg className="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M2 5h8l2 3h10v12H2z" />
        </svg>파일 선택
      </span>
      <span className="filename" aria-live="polite">{name || '선택한 파일 없음'}</span>
    </span>
  </label>
}

export function Segment({ label, options, value, onValueChange }) {
  return <div className="segment" role="group" aria-label={label}>
    {options.map(option => <button type="button" key={option.value}
      aria-pressed={option.value === value} disabled={option.disabled}
      onClick={() => onValueChange(option.value)}>{option.label}</button>)}
  </div>
}

export function Badge({ tone, children }) {
  return <span className={cx('badge', tone)}>{children}</span>
}

export function Notice({ tone, children }) {
  return <div className={cx('notice', tone)} role={tone === 'bad' ? 'alert' : 'status'}>
    {children}
  </div>
}

export function Modal({ title, open, onOpenChange, children, panel = false }) {
  const ref = useRef(null)
  const heading = useId()
  useEffect(() => {
    const node = ref.current
    if (open && !node.open) node.showModal()
    if (!open && node.open) node.close()
  }, [open])
  return <dialog ref={ref} className={cx('card', panel && 'panel')} aria-labelledby={heading}
    onClose={e => { if (open && !e.currentTarget.open) onOpenChange(false) }}>
    <div className="stack">
      <div className="between">
        <h2 id={heading}>{title}</h2>
        <Button size="small" variant="alt" onClick={() => onOpenChange(false)}>닫기</Button>
      </div>
      {children}
    </div>
  </dialog>
}

export function SocialLogin({ onKakao, onGoogle, pending = false }) {
  return <div className="social-login" aria-busy={pending}>
    <Button full className="kakao-login" onClick={onKakao} disabled={pending || !onKakao}>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24">
      <path fill="#000" d="M12 3C5.925 3 1 6.891 1 11.69c0 3.124 2.087 5.862 5.218 7.393l-1.33 4.058c-.103.315.257.565.525.382l4.806-3.26c.58.075 1.174.114 1.781.114 6.075 0 11-3.89 11-8.688S18.075 3 12 3Z" transform="translate(0 -1)"/>
      </svg>
      카카오 로그인
    </Button>
    <Button full className="google-login" onClick={onGoogle} disabled={pending || !onGoogle}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78Z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
      </svg>
      Google 계정으로 로그인
    </Button>
  </div>
}

export function DesignExample() {
  const [name, setName] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [period, setPeriod] = useState('week')
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  return <DesignRoot>
    <main className="stage">
      <div className="stage-inner stack">
        <Card title="환경 설정" actions={<Badge tone="good">미리보기</Badge>}>
          <TextField label="표시 이름" placeholder="이름 입력" value={name}
            error={name.length > 20 ? '20자 이내로 입력해 주세요.' : ''}
            onChange={e => setName(e.target.value)} />
          <Switch label="업데이트 알림" checked={enabled} onCheckedChange={setEnabled} />
          <Segment label="보고서 주기" value={period} onValueChange={setPeriod}
            options={[{ value: 'week', label: '주간' }, { value: 'month', label: '월간' }]} />
          <FilePicker />
          <Button full disabled={name.length > 20} onClick={() => setOpen(true)}>설정 확인</Button>
        </Card>
        <Card title="로그인">
          <SocialLogin onKakao={() => setMessage('카카오 로그인 예시입니다.')}
            onGoogle={() => setMessage('Google 로그인 예시입니다.')} />
          {message && <Notice>{message}</Notice>}
        </Card>
        <Modal title="설정 확인" open={open} onOpenChange={setOpen}>
          <div>{name || '이름 미입력'} · 알림 {enabled ? '켜짐' : '꺼짐'} · {period === 'week' ? '주간' : '월간'}</div>
          <Button full onClick={() => setOpen(false)}>확인</Button>
        </Modal>
      </div>
    </main>
  </DesignRoot>
}
```

## 9. 부록 · 독립 HTML 미리보기

첫 번째 template에는 컴포넌트 31종, 두 번째에는 로그인·시작·목록·설정 화면 예제가 있다. 각 article에서 .sample 안쪽만 골라 쓸 수 있다. template은 예제를 보관하는 용도로, 실제 페이지에서는 해당 내용을 화면에 직접 렌더링한다. 같은 예제를 여러 번 쓸 때는 id, 라디오 그룹 이름과 연결된 속성을 각각 구분한다.

### HTML

```html
<header><div class="wrap bar">
  <nav><a href="#components" class="active">컴포넌트</a><a href="#screens">화면 예시</a></nav>
  <label class="search"><span data-icon="search"></span><input type="search" placeholder="예제 검색" aria-label="예제 검색"></label>
</div></header>
<main class="stage"><div class="wrap">
  <section class="hero"><h1>디자인 예제</h1><div id="intro">필요한 컴포넌트와 화면을 확인하세요.</div></section>
  <div id="grid"></div>
  <p id="none" hidden>조건에 맞는 예제가 없습니다.</p>
</div></main>
<template id="components">
  <article class="card tile">
    <header><h2>버튼</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn " data-msg="기본 버튼 버튼을 눌렀습니다">기본 버튼</button>
      <button class="btn alt" data-msg="보조 버튼 버튼을 눌렀습니다">보조 버튼</button>
      <button class="btn light" data-msg="텍스트 버튼을 눌렀습니다">텍스트</button>
      </div>
      <div class="row">
      <button class="btn " data-msg="새로 만들기 버튼을 눌렀습니다">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 12h14M12 5v14"/>
      </svg>새로 만들기</button>
      <button class="btn alt" data-download>
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>
      </svg>다운로드</button>
      </div>
      <div class="row">
      <button class="btn danger" data-modal="삭제">삭제</button>
      <button class="btn " disabled>비활성화</button>
      <button class="btn alt" disabled>
      <i class="spinner">
      </i>처리 중</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>텍스트 입력</h2></header>
    <div class="sample">
      <label class="field">이름<input placeholder="이름을 입력하세요">
      </label>
      <label class="field">이메일<span class="with">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 4h20v16H2zM2 5l10 8L22 5"/>
      </svg>
      <input type="email" placeholder="name@example.com">
      </span>
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>선택 컨트롤</h2></header>
    <div class="sample">
      <div class="row">
      <label class="row">
      <input type="checkbox" checked>체크박스</label>
      <label class="row">
      <input type="checkbox">미선택</label>
      </div>
      <div class="row">
      <label class="row">
      <input type="radio" name="demo" checked>라디오 A</label>
      <label class="row">
      <input type="radio" name="demo">라디오 B</label>
      </div>
      <div class="row">
      <label class="row">
      <input class="switch" type="checkbox" role="switch" checked>켜짐</label>
      <label class="row">
      <input class="switch" type="checkbox" role="switch">꺼짐</label>
      </div>
      <label class="between">슬라이더 <output>65%</output>
      <input aria-label="슬라이더" type="range" value="65">
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>소셜 로그인</h2></header>
    <div class="sample">
      <div class="social-login">
      <button type="button" class="btn full kakao-login" data-msg="카카오 로그인 미리보기입니다.">
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24">
      <path fill="#000" d="M12 3C5.925 3 1 6.891 1 11.69c0 3.124 2.087 5.862 5.218 7.393l-1.33 4.058c-.103.315.257.565.525.382l4.806-3.26c.58.075 1.174.114 1.781.114 6.075 0 11-3.89 11-8.688S18.075 3 12 3Z" transform="translate(0 -1)"/>
      </svg>카카오 로그인</button>
      <button type="button" class="btn full google-login" data-msg="Google 로그인 미리보기입니다.">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78Z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
      </svg>Google 계정으로 로그인</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>배지와 태그</h2></header>
    <div class="sample">
      <div class="row">
      <span class="badge ">진행 중</span>
      <span class="badge good">완료</span>
      <span class="badge warn">대기</span>
      <span class="badge bad">오류</span>
      <span class="badge gray">초안</span>
      </div>
      <div class="row">
      <span class="badge good">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 6-6"/>
      </svg>승인됨</span>
      <span class="badge warn">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3L1 21h22zM12 10v4m0 3v.2"/>
      </svg>검토 필요</span>
      <span class="badge ">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3"/>
      </svg>안내</span>
      </div>
      <div class="row">
      <button class="badge gray" data-tag>디자인<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 6l12 12M6 18L18 6"/>
      </svg>
      </button>
      <button class="badge gray" data-tag>프론트엔드<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 6l12 12M6 18L18 6"/>
      </svg>
      </button>
      <button class="badge gray" data-tag>UI 키트<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 6l12 12M6 18L18 6"/>
      </svg>
      </button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>탭과 세그먼트</h2></header>
    <div class="sample">
      <div class="tabs">
      <button aria-pressed="true">개요</button>
      <button aria-pressed="false">상세 정보</button>
      <button aria-pressed="false">변경 기록</button>
      </div>
      <output class="muted">개요</output>
      <div class="segment">
      <button aria-pressed="true">일간</button>
      <button aria-pressed="false">주간</button>
      <button aria-pressed="false">월간</button>
      </div>
      <output class="muted">일간</output>
    </div>
  </article>
  <article class="card tile">
    <header><h2>알림 메시지</h2></header>
    <div class="sample">
      <div class="notice ">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3"/>
      </svg>새로운 업데이트가 있습니다.</div>
      <div class="notice good">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 6-6"/>
      </svg>변경 사항을 저장했습니다.</div>
      <div class="notice warn">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3L1 21h22zM12 10v4m0 3v.2"/>
      </svg>입력 내용을 확인해 주세요.</div>
      <div class="notice bad">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3L1 21h22zM12 10v4m0 3v.2"/>
      </svg>저장하지 못했습니다. 다시 시도하세요.</div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>버튼 크기</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn small" data-msg="작게 버튼을 눌렀습니다">작게</button>
      <small>34px</small>
      </div>
      <div class="row">
      <button class="btn " data-msg="보통 버튼을 눌렀습니다">보통</button>
      <small>44px</small>
      </div>
      <div class="row">
      <button class="btn large" data-msg="크게 버튼을 눌렀습니다">크게</button>
      <small>52px</small>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>아이콘 버튼</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn alt square" data-toggle aria-pressed="false" aria-label="좋아요">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 21L3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z"/>
      </svg>
      </button>
      <button class="btn alt square" data-toggle aria-pressed="false" aria-label="즐겨찾기">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z"/>
      </svg>
      </button>
      <button class="btn alt square" data-toggle aria-pressed="false" aria-label="알림">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 17h18l-2-4V9a7 7 0 0 0-14 0v4zM10 21h4"/>
      </svg>
      </button>
      <button class="btn alt square" data-toggle aria-pressed="false" aria-label="추가">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 12h14M12 5v14"/>
      </svg>
      </button>
      <button class="btn alt square" data-toggle aria-pressed="false" aria-label="편집">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 16L17 3l4 4-13 13-5 1zM14 6l4 4"/>
      </svg>
      </button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>검색과 비밀번호</h2></header>
    <div class="sample">
      <label class="field">검색<span class="with">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6"/>
      </svg>
      <input type="search" placeholder="검색어 입력">
      </span>
      </label>
      <div class="field">비밀번호<span class="with">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 4l15 6-6 2 6 6-3 3-6-6-2 6z"/>
      </svg>
      <input aria-label="비밀번호" type="password" placeholder="예시 비밀번호">
      <button aria-label="비밀번호 표시 전환" data-eye>
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/>
      </svg>
      </button>
      </span>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>선택 목록과 날짜</h2></header>
    <div class="sample">
      <label class="field">카테고리<select>
      <option>전체</option>
      <option>버튼</option>
      <option>입력</option>
      <option>내비게이션</option>
      <option>데이터 표시</option>
      <option>피드백</option>
      <option>오버레이</option>
      </select>
      </label>
      <label class="field">날짜<input type="date">
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>여러 줄 입력</h2></header>
    <div class="sample">
      <label class="field">설명<textarea rows="4" placeholder="사용 방법을 작성하세요" maxlength="120" data-count>
      </textarea>
      <output class="muted">0 / 120</output>
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>입력 검증</h2></header>
    <div class="sample">
      <label class="field">이메일<input type="email" required data-valid aria-invalid="true" value="example">
      <small class="error">이메일 주소에 @와 도메인을 입력하세요.</small>
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>수량과 파일 선택</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn alt square" data-step="-1" aria-label="줄이기">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 12h14"/>
      </svg>
      </button>
      <output>1</output>
      <button class="btn alt square" data-step="1" aria-label="늘리기">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 12h14M12 5v14"/>
      </svg>
      </button>
      </div>
      <label class="field">첨부 파일<span class="file-picker">
      <input type="file" aria-label="첨부 파일 선택">
      <span class="btn alt full">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 5h8l2 3h10v12H2z"/>
      </svg>파일 선택</span>
      <span class="filename" aria-live="polite">선택한 파일 없음</span>
      </span>
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>페이지 이동</h2></header>
    <div class="sample">
      <div class="pages">
      <button aria-pressed="true">1</button>
      <button aria-pressed="false">2</button>
      <button aria-pressed="false">3</button>
      <button aria-pressed="false">4</button>
      <button aria-pressed="false">5</button>
      </div>
      <output class="empty muted">1 페이지</output>
    </div>
  </article>
  <article class="card tile">
    <header><h2>경로와 단계</h2></header>
    <div class="sample">
      <div class="row">
      <a href="#components">라이브러리</a> › <a href="#tokens">디자인 토큰</a>
      </div>
      <div class="row">
      <span class="badge good">1</span>선택 — <span class="badge ">2</span>편집 — <span class="badge gray">3</span>완료</div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>아바타와 사용자</h2></header>
    <div class="sample">
      <div class="row">
      <span class="avatar">김</span>
      <div>
      <b>김하늘</b>
      <br>
      <small>프로덕트 디자이너</small>
      </div>
      </div>
      <div>
      <span class="avatar">김</span>
      <span class="avatar">이</span>
      <span class="avatar">박</span>
      <span class="avatar">+3</span>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>데이터 표</h2></header>
    <div class="sample">
      <table>
      <thead>
      <tr>
      <th>이름</th>
      <th>상태</th>
      <th>버전</th>
      </tr>
      </thead>
      <tbody>
      <tr>
      <td>버튼</td>
      <td>
      <span class="badge good">완료</span>
      </td>
      <td>1.0</td>
      </tr>
      <tr>
      <td>입력</td>
      <td>
      <span class="badge ">진행 중</span>
      </td>
      <td>1.1</td>
      </tr>
      <tr>
      <td>모달</td>
      <td>
      <span class="badge warn">대기</span>
      </td>
      <td>1.2</td>
      </tr>
      </tbody>
      </table>
    </div>
  </article>
  <article class="card tile">
    <header><h2>아코디언</h2></header>
    <div class="sample">
      <div>
      <details open>
      <summary>컴포넌트를 어떻게 사용하나요?</summary>코드 아이콘을 눌러 HTML을 복사하세요.</details>
      <details>
      <summary>색상은 어디서 바꾸나요?</summary>design.md의 CSS 변수를 수정하세요.</details>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>토스트</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn " data-msg="변경 사항을 저장했습니다.">저장 완료</button>
      <button class="btn alt" data-msg="저장하지 못했습니다. 다시 시도하세요.">오류 안내</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>로딩과 진행률</h2></header>
    <div class="sample">
      <div class="row">
      <i class="spinner">
      </i>불러오는 중…</div>
      <progress aria-label="완료율" value="62" max="100">
      </progress>
      <div class="skeleton">
      </div>
      <div class="skeleton" style="width:65%">
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>빈 상태</h2></header>
    <div class="sample">
      <div class="empty">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 5h8l2 3h10v12H2z"/>
      </svg>
      <p>등록한 항목이 없습니다.</p>
      <button class="btn full" data-modal="추가">첫 항목 추가</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>오류 상태</h2></header>
    <div class="sample">
      <div class="empty">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3L1 21h22zM12 10v4m0 3v.2"/>
      </svg>
      <p>목록을 불러오지 못했습니다.</p>
      <button class="btn alt full" data-retry>다시 시도</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>모달과 확인 창</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn " data-modal="추가">입력 모달</button>
      <button class="btn alt" data-modal="삭제">삭제 확인</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>사이드 패널</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn alt" data-panel>필터 열기</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>팝오버 메뉴</h2></header>
    <div class="sample">
      <div>
      <button class="btn alt" popovertarget="demo-menu">보기 옵션</button>
      <div popover id="demo-menu" class="card">
      <div class="stack">
      <b>표시할 정보</b>
      <label class="row">
      <input type="checkbox" checked>이름</label>
      <label class="row">
      <input type="checkbox">수정 날짜</label>
      <button class="btn small" popovertarget="demo-menu">닫기</button>
      </div>
      </div>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>통계 카드</h2></header>
    <div class="sample">
      <div class="between">
      <b>이번 주 조회 수</b>
      <span class="badge good">↑ 12%</span>
      </div>
      <strong style="font-size:26px">1,284회</strong>
      <div class="chart">
      <div>
      <i style="height:42%">
      </i>
      <small>월</small>
      </div>
      <div>
      <i style="height:55%">
      </i>
      <small>화</small>
      </div>
      <div>
      <i style="height:39%">
      </i>
      <small>수</small>
      </div>
      <div>
      <i style="height:66%">
      </i>
      <small>목</small>
      </div>
      <div>
      <i style="height:73%">
      </i>
      <small>금</small>
      </div>
      <div>
      <i style="height:54%">
      </i>
      <small>토</small>
      </div>
      <div>
      <i style="height:92%">
      </i>
      <small>일</small>
      </div>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>타임라인</h2></header>
    <div class="sample">
      <ol class="timeline">
      <li>컴포넌트 등록 <small>09:00</small>
      </li>
      <li>디자인 검토 <small>10:30</small>
      </li>
      <li>수정 완료 <small>11:20</small>
      </li>
      </ol>
    </div>
  </article>
  <article class="card tile">
    <header><h2>색상 선택</h2></header>
    <div class="sample">
      <label class="field">강조 색상<input type="color" value="#41539b">
      <output>#41539b</output>
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>시간과 월</h2></header>
    <div class="sample">
      <label class="field">시작 시각<input type="time" value="09:00">
      </label>
      <label class="field">기준 월<input type="month">
      </label>
    </div>
  </article>
  <article class="card tile">
    <header><h2>툴팁</h2></header>
    <div class="sample">
      <div class="row">
      <button class="btn alt tip" data-tip="이곳에서 설정을 변경합니다">도움말</button>
      <button class="btn square light tip" aria-label="정보" data-tip="추가 정보">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3"/>
      </svg>
      </button>
      </div>
    </div>
  </article>
</template>
<template id="screens">
  <article class="card tile">
    <header><h2>로그인 화면</h2></header>
    <div class="sample">
      <div class="empty">
      <h3>로그인</h3>
      <p>사용할 계정을 선택하세요.</p>
      </div>
      <div class="social-login">
      <button type="button" class="btn full kakao-login" data-msg="카카오 로그인 미리보기입니다.">
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24">
      <path fill="#000" d="M12 3C5.925 3 1 6.891 1 11.69c0 3.124 2.087 5.862 5.218 7.393l-1.33 4.058c-.103.315.257.565.525.382l4.806-3.26c.58.075 1.174.114 1.781.114 6.075 0 11-3.89 11-8.688S18.075 3 12 3Z" transform="translate(0 -1)"/>
      </svg>카카오 로그인</button>
      <button type="button" class="btn full google-login" data-msg="Google 로그인 미리보기입니다.">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78Z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
      </svg>Google 계정으로 로그인</button>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>시작 화면</h2></header>
    <div class="sample">
      <div class="empty">
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>
      </svg>
      <h3>design</h3>
      <p>나만의 디자인을 시작하세요.</p>
      <a class="btn full" href="#components">컴포넌트 보기</a>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>프로젝트 목록</h2></header>
    <div class="sample">
      <div class="between">
      <b>내 프로젝트</b>
      <button class="btn small" data-modal="추가">새로 만들기</button>
      </div>
      <div class="line">디자인 시스템<span class="badge good">완료</span>
      </div>
      <div class="line">포트폴리오<span class="badge gray">준비 중</span>
      </div>
      <div class="line">모바일 앱<span class="badge gray">준비 중</span>
      </div>
    </div>
  </article>
  <article class="card tile">
    <header><h2>환경 설정</h2></header>
    <div class="sample">
      <label class="field">표시 이름<input value="디자이너">
      </label>
      <label class="between">업데이트 알림<input class="switch" type="checkbox" checked>
      </label>
      <button class="btn " data-msg="설정을 저장했습니다 · 예시">설정 저장</button>
    </div>
  </article>
</template>
<dialog class="card"></dialog>
<div id="toast" role="status"></div>
```

### 미리보기용 JavaScript

아래 코드는 HTML 다음에 둔다. 제품에서는 data-msg 등 예시 이벤트를 실제 동작으로 교체한다. 아이콘은 SVG이며 별도 패키지가 필요 없다.

```js
const icons={
star:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 4l-4 16',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
click:'M4 4l15 6-6 2 6 6-3 3-6-6-2 6z',
edit:'M4 16L17 3l4 4-13 13-5 1zM14 6l4 4',
nav:'M3 3l18 8-8 2-2 8z',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
bell:'M3 17h18l-2-4V9a7 7 0 0 0-14 0v4zM10 21h4',
box:'M3 4h18v16H3zM3 9h18M9 9v11',
plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18L18 6',
check:'M4 12l5 5L20 6',down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
heart:'M12 21L3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z',
mail:'M2 4h20v16H2zM2 5l10 8L22 5',
eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 6-6',
alert:'M12 3L1 21h22zM12 10v4m0 3v.2',
copy:'M9 9h12v12H9zM5 15H3V3h12v2',
folder:'M2 5h8l2 3h10v12H2z'}
function icon(key){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'}
function initIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))}
initIcons()
let timer
function toast(message){
 let t=document.querySelector('#toast')
 if(!t){t=document.createElement('div');t.id='toast';t.role='status';document.body.append(t)}
 t.textContent=message;clearTimeout(timer);timer=setTimeout(()=>t.textContent='',2400)
}
function modal(title,body){
 let d=document.querySelector('dialog.card')
 if(!d){d=document.createElement('dialog');d.className='card';document.body.append(d)}
 d.classList.remove('panel')
 d.setAttribute('aria-label',title)
 d.innerHTML='<div class="between"><h2></h2><button aria-label="닫기" data-dismiss>'+icon('close')+'</button></div>'+body
 d.querySelector('h2').textContent=title;d.showModal();d.querySelector('input')?.focus()
 return d
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return
 let a=b.dataset,p=b.parentElement
 if(a.msg)toast(a.msg)
 if('dismiss'in a)b.closest('dialog').close()
 if('toggle'in a)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
 if('eye'in a){let i=p.querySelector('input');i.type=i.type==='text'?'password':'text'}
 if('step'in a){let o=p.querySelector('output');o.value=Math.max(0,+o.value+Number(a.step))}
 if(p.matches('.segment,.tabs,.pages')){
  for(let item of p.children)item.setAttribute('aria-pressed',item===b)
  if(p.nextElementSibling?.matches('output'))p.nextElementSibling.value=b.dataset.text||b.textContent+(p.matches('.pages')?' 페이지':'')
 }
 if(a.modal){
 let remove=a.modal==='삭제'
 modal(remove?'항목을 삭제할까요?':'컴포넌트 추가','<form method="dialog" class="stack" style="margin-top:20px">'+(remove?'예시 항목을 목록에서 삭제합니다.':'<label class="field">이름<input required placeholder="컴포넌트 이름"></label>')+'<div class="row" style="justify-content:end"><button class="btn alt" type="button" data-dismiss>취소</button><button class="btn '+(remove?'danger':'')+'">'+a.modal+'</button></div></form>').querySelector('form').onsubmit=()=>toast(a.modal+' 완료 · 예시')
 }
 if('retry'in a){b.disabled=true;b.textContent='불러오는 중…';setTimeout(()=>{b.disabled=false;b.textContent='다시 시도';toast('불러왔습니다 · 예시')},800)}
})
document.addEventListener('input',e=>{
 let i=e.target
 if(i.matches('[type=range]')&&i.parentElement.querySelector('output'))i.parentElement.querySelector('output').value=i.value+'%'
 if(i.matches('[type=color]')&&i.nextElementSibling?.matches('output'))i.nextElementSibling.value=i.value
 if(i.matches('[data-count]'))i.nextElementSibling.value=i.value.length+' / '+i.maxLength
 if(i.matches('[data-valid]')){i.setAttribute('aria-invalid',!i.validity.valid);i.nextElementSibling.hidden=i.validity.valid}
})
document.addEventListener('change',e=>{
 if(e.target.matches('.file-picker input[type=file]')){
  e.target.parentElement.querySelector('.filename').textContent=e.target.files[0]?.name || '선택한 파일 없음'
 }
 if(e.target.matches('.switch')&&e.target.nextSibling?.nodeType===3)e.target.nextSibling.textContent=e.target.checked?'켜짐':'꺼짐'
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if('panel'in b.dataset){
 const d=modal('필터','<form method="dialog" class="stack" style="margin-top:24px"><label class="field">상태<select><option>전체</option><option>완료</option><option>검토 중</option></select></label><label class="row"><input type="checkbox">즐겨찾기만 보기</label><button class="btn alt" type="reset">초기화</button><button class="btn">적용</button></form>')
 d.classList.add('panel');d.querySelector('form').onsubmit=()=>toast('필터 적용 완료 · 예시')
 }
 if('tag'in b.dataset)b.remove()
 if('download'in b.dataset){
 const link=document.createElement('a');link.download='design.txt';link.href='data:text/plain;charset=utf-8,'+encodeURIComponent('design · 다운로드 예시');link.click()
 }
})

const search=document.querySelector('.search input')
function showExamples(){
 const id=location.hash==='#screens'?'screens':'components'
 const grid=document.getElementById('grid')
 const q=search.value.trim().toLowerCase()
 const fragment=document.getElementById(id).content.cloneNode(true)
 for(const card of fragment.querySelectorAll('article')){
  if(!card.textContent.toLowerCase().includes(q)) card.remove()
 }
 grid.replaceChildren(fragment)
 document.getElementById('none').hidden=grid.childElementCount>0
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id))
}
search.addEventListener('input',showExamples)
window.addEventListener('hashchange',()=>{search.value='';showExamples();window.scrollTo(0,0)})
showExamples()
```

### 파일 하나로 HTML 미리보기 만들기

Node.js가 설치된 환경에서 design.md만 있는 폴더를 열고 아래 명령을 실행한다. 추가 패키지 없이 design-preview.html이 만들어진다. 기존 파일 보호를 위해 같은 이름의 파일이 있으면 생성을 중단한다. 재생성할 때는 출력 이름을 바꾼다. 브라우저에서 생성된 파일을 열어 확인한다.

```sh
node -e "const f=require('node:fs'),m=f.readFileSync('design.md','utf8'),get=k=>Array.from(m.matchAll(new RegExp('^\\x60{3}'+k+'\\r?\\n([\\s\\S]*?)^\\x60{3}','gm')),x=>x[1]).join('');f.writeFileSync('design-preview.html','<!doctype html><html lang=ko><meta charset=utf-8><meta name=viewport content=\'width=device-width,initial-scale=1\'><title>design</title><style>'+get('css')+'</style>'+get('html')+'<script>'+get('js')+'</script></html>',{flag:'wx'})"
```

## 10. 수정 후 확인

- 공통 색상과 글꼴은 2절, 기본 버튼과 카드는 3절, 세부 요소는 6절, 배치는 7절에서 변경한다. 새 예제는 9절의 해당 template에 추가한다.
- 320px, 720px, 850px, 1120px, 1440px에서 버튼 폭, 줄바꿈, 한국어 입력, 키보드 초점과 모달 복귀를 확인한다.
- 원본 갤러리에서만 node sync.mjs로 2·3절을 base.css에 반영한다. 6·7절과 9절은 각각 원본의 ui.css, gallery.css, gallery.js 및 ui.js와 함께 갱신한다. 새 프로젝트에서는 이 과정이 필요 없다.
