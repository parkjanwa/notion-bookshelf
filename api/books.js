// Vercel 서버리스 함수: 노션 독서 DB를 읽어 책장에 필요한 값만 JSON으로 돌려줍니다.
// 환경변수: NOTION_TOKEN (필수), NOTION_DATA_SOURCE_ID (선택)

const DATA_SOURCE_ID =
  process.env.NOTION_DATA_SOURCE_ID || '2e782714-9cd2-8134-9077-000bd3596c23';
const NOTION_VERSION = '2025-09-03';

const text = (arr) => (arr || []).map((t) => t.plain_text).join('').trim();

function toBook(page) {
  const p = page.properties || {};
  const cover = (p['표지']?.files || [])[0];
  return {
    id: page.id,
    url: page.url,
    title: text(p['제목']?.title),
    author: text(p['저자']?.rich_text),
    genres: (p['분야']?.multi_select || []).map((o) => o.name),
    status: p['상태']?.status?.name || '',
    started: p['독서 시작일']?.date?.start || null,
    finished: p['완독일']?.date?.start || null,
    review: text(p['한줄평']?.rich_text),
    spine: p['책등']?.url || null,
    thickness: p['두께(mm)']?.number ?? null,
    height: p['높이(mm)']?.number ?? null,
    cover: cover ? cover.file?.url || cover.external?.url || null : null,
  };
}

module.exports = async (req, res) => {
  const token = process.env.NOTION_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'NOTION_TOKEN 환경변수가 설정되지 않았습니다.' });
    return;
  }

  try {
    const books = [];
    let cursor;
    do {
      const r = await fetch(
        `https://api.notion.com/v1/data_sources/${DATA_SOURCE_ID}/query`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Notion-Version': NOTION_VERSION,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ page_size: 100, start_cursor: cursor }),
        }
      );
      const data = await r.json();
      if (!r.ok) {
        res.status(r.status).json({
          error: data.message || '노션 API 요청에 실패했습니다.',
          hint: '통합이 Book_Database에 연결되어 있는지 확인해 주세요.',
        });
        return;
      }
      for (const page of data.results) books.push(toBook(page));
      cursor = data.has_more ? data.next_cursor : undefined;
    } while (cursor);

    // 5분 캐시: 노션에서 수정하면 최대 5분 뒤 책장에 반영됩니다.
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ books });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message ? e.message : e) });
  }
};
