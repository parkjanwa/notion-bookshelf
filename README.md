# 노션 책장

노션 Book_Database를 읽어 책등으로 책장을 그리는 사이트입니다.

- `index.html` : 책장 화면
- `api/books.js` : 노션 API를 호출하는 Vercel 서버리스 함수

## Vercel 환경변수

| 이름 | 값 |
|---|---|
| `NOTION_TOKEN` | 노션 통합의 시크릿 토큰 (필수) |
| `NOTION_DATA_SOURCE_ID` | 다른 DB를 쓸 때만 입력 (선택) |

토큰은 코드나 저장소에 넣지 말고 Vercel 환경변수에만 넣으세요.

## 노션 속성

`책등`(URL), `두께(mm)`, `높이(mm)` 가 비어 있으면 제목이 적힌 단색 책등과 기본 크기로 그려집니다.
