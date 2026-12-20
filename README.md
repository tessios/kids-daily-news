# 꼬마별 어린이신문

매일 아침 7시, 과학·자연·사회·세계·문화 다섯 분야의 쉬운 어린이 뉴스와 **인쇄용 워크시트**(A4 2장)를 제공하는 정적 웹앱입니다.

- 주소: https://tessios.github.io/kids-daily-news/
- 읽기 수준: **7세 · 예비초등**(기본) / **초등 저학년** 전환
- 워크시트: 글씨 따라쓰기 · 낱말 뜻 연결 · 속담 연결 · 미니 스도쿠(4×4) · SVG 미로 찾기 · OX 퀴즈 · 오늘의 생각(그리기/쓰기)
- PWA: 스마트폰 홈 화면에 추가해 앱처럼 열 수 있습니다.

## 구성

```
index.html · styles.css · app.js     화면 (모바일·PC 반응형, @media print A4)
data/daily.json                      오늘의 호
data/archive/YYYY-MM-DD.json         지난 호
data/archive/index.json              지난 호 목록
tools/generate_daily.py              오늘의 호 생성기 (콘텐츠 검증 + 퍼즐 시드 생성)
tools/content/YYYY-MM-DD.json        그날의 기사·워크시트 원고
```

## 매일 갱신 방법

1. 그날의 기사 원고를 `tools/content/YYYY-MM-DD.json` 형식으로 준비합니다.
2. 아래 명령으로 `data/`를 갱신하고 커밋·푸시하면 GitHub Pages에 자동 반영됩니다.

```bash
python3 tools/generate_daily.py --date YYYY-MM-DD --repo . --push
```

스도쿠·미로·연결 순서는 날짜를 시드로 만들어져 날마다 새 퍼즐이 나옵니다.

## 출처와 저작권

기사는 공개된 보도자료와 언론 보도를 어린이 눈높이에 맞게 새로 쓴 것입니다. 각 기사 아래에 참고한 출처를 밝혔습니다.
