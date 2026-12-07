# 크리스 앤 블레이드 (CREASE & BLADE) 한국어판

2.5D 종이접기 사무라이 액션 어드벤처. **Three.js + Vite + TypeScript**로 만든 웹 게임을 한국어로 옮긴 비공식 한글화 버전입니다. 원작 영문 README는 [README.en.md](README.en.md)에 그대로 두었습니다.

- 한국어판 플레이: https://sigco3111.github.io/crease-and-blade/
- 원작 저장소: https://github.com/KunalSiyag/crease-and-blade
- 원작 플레이: https://kunalsiyag.github.io/crease-and-blade/

> 비공식 한국어판입니다. 원작 저장소에는 LICENSE가 없어 모든 권리는 원작자에게 있습니다. 원작자가 요청하면 즉시 비공개로 전환하거나 삭제합니다.

![타이틀 메뉴](docs/screenshots/01-title.png)

## 게임 소개

동쪽 신사길을 따라 5개 막을 돌파해 오리가미 쇼군 **쿠로오루**와 결투하는 액션 게임입니다. 끊어진 낭떠러지는 붉은 벽화 벽을 달려 건너고, 바닥에 새긴 붉은 접힌 선을 닫아 적을 한꺼번에 베어 냅니다. 막을 클리어할 때마다 오리가미 두루마리 기술 하나를 골라 강해집니다.

## 주요 기능

- 3연속 카타나 콤보, 공중 내리찍기(`S + 좌클릭`)
- 벽 질주, 슬라이드, 닌자 발차기, 적 도약 등 파쿠르 동작
- 접기 대시로 바닥에 접힌 선을 새기고, 스냅으로 다각형을 봉인해 치명타 처치
- 먹 패링으로 적의 공격과 먹구슬 되받아치기
- 기운 게이지를 채워 학의 폭풍(R), 천 겹 섬광(F) 발동
- 막 클리어 보상으로 고르는 두루마리 업그레이드 13종
- 오리가미 도감, 챕터 선택, 접근성 설정(움직임 줄이기, 고대비 HUD, 패링 보조 등), 모바일 터치 컨트롤

![오리가미 도감](docs/screenshots/02-codex.png)
![챕터 선택](docs/screenshots/03-chapters.png)

## 조작법

| 키 | 동작 |
|---|---|
| WASD / 방향키 | 이동 |
| SPACE | 점프, 벽 차기, 벽 질주, 도약 |
| C / CTRL | 슬라이드 |
| V / X | 발차기, 적 도약, 급강하 |
| 좌클릭 / J | 베기 (공중에서 S + 좌클릭: 내리찍기) |
| SHIFT / K | 접기 대시 |
| Q | 먹 패링 |
| 우클릭 / E | 접힌 선 스냅 (다각형 봉인) |
| R / F | 학의 폭풍 (기운 50) / 천 겹 섬광 (기운 100) |
| ESC | 일시정지 |

![스토리 장면](docs/screenshots/04-story.png)
![플레이 화면](docs/screenshots/05-play.png)
![설정](docs/screenshots/06-settings.png)

## 한글화 범위

- 타이틀, 챕터 선택, 도감, 설정, 일시정지, 결과 화면의 모든 UI 문구
- 5개 막의 제목, 대사, 튜토리얼 안내, 로딩 슬라이드와 로딩 문구
- 업그레이드 13종의 이름과 설명, 적 이름, 지형 힌트, 전투 중 떠오르는 문구
- 접근성 설정과 모바일 터치 버튼 라벨, 보조기기용 `aria-label`
- 한글 표시용 Noto Sans KR / Noto Serif KR 웹폰트 추가 (Google Fonts)
- 확인하지 못한 부분: 보스전과 결과 화면, 업그레이드 선택 화면, 모바일 실기기는 실제 플레이로 확인하지 못했습니다. 이미지 안에 그려진 글자(아트, 3D 모델)는 번역하지 않았습니다.

## 기술 구성

- Three.js 0.175, TypeScript 5.8, Vite 6
- 절차적 PBR 재질, 선택적 HDR 블룸, GLSL 물/불/안개 셰이더
- Tripo Studio로 만든 GLB 캐릭터 모델 4종(`public/models`)
- 소스 구조: `src/game`(엔진, 플레이어, 적, 함정, 챕터, 업그레이드), `src/render`(월드, 텍스처, VFX, 셰이더), `src/ui/hud.ts`(HUD와 모든 화면), `src/audio`(절차적 사운드)

## 실행과 빌드

```bash
npm install
npm run dev      # 개발 서버
npm run build    # 타입 검사 + 프로덕션 빌드
npm run preview
```

`main` 브랜치에 푸시하면 `.github/workflows/deploy.yml`이 빌드해 GitHub Pages에 배포합니다.

## 라이선스와 출처

- 원작: [KunalSiyag/crease-and-blade](https://github.com/KunalSiyag/crease-and-blade). 원작 저장소에는 라이선스 표기가 없습니다.
- 이 저장소는 한국어 번역과 표시용 수정만 더한 비공식 포크입니다. 게임 코드와 모델, 아트의 권리는 원작자에게 있습니다.
