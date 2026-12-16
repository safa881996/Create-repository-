const LOGO = 'https://tartel.org/wp-content/uploads/2024/02/logo1.svg'

export function printPersonForm(opts: {
  code: string
  title: string
  fields: { label: string; value: string }[]
}) {
  const when = new Date().toLocaleString('ar-KW', {
    timeZone: 'Asia/Riyadh',
    dateStyle: 'full',
    timeStyle: 'short',
  })
  const rows = opts.fields
    .map(
      (f) =>
        `<tr><th>${escapeHtml(f.label)}</th><td>${escapeHtml(f.value || '—')}</td></tr>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>استمارة ${escapeHtml(opts.code)}</title>
<style>
  body { font-family: Cairo, Arial, sans-serif; color: #242424; padding: 24px; }
  .head { display:flex; justify-content:space-between; align-items:center; border-bottom:3px solid #710D21; padding-bottom:12px; margin-bottom:18px; }
  .head img { height:64px; }
  h1 { color:#710D21; margin:0 0 6px; font-size:1.3rem; }
  .meta { color:#555; font-size:0.9rem; }
  table { width:100%; border-collapse:collapse; margin-top:12px; }
  th, td { border:1px solid #EAEAEA; padding:10px 12px; text-align:right; }
  th { width:32%; background:#FBF2F4; color:#710D21; }
  .signs { display:grid; grid-template-columns:1fr 1fr; gap:40px; margin-top:48px; }
  .signs div { border-top:1px solid #555; padding-top:8px; text-align:center; }
  @media print { button { display:none; } }
</style>
</head>
<body>
  <div class="head">
    <div>
      <h1>جمعية ترتيل للقرآن الكريم وعلومه</h1>
      <div class="meta">${escapeHtml(opts.title)} — ${escapeHtml(opts.code)}</div>
      <div class="meta">تاريخ الطباعة (توقيت الرياض): ${escapeHtml(when)}</div>
    </div>
    <img src="${LOGO}" alt="ترتيل" />
  </div>
  <table>${rows}</table>
  <div class="signs">
    <div>توقيع المعنية</div>
    <div>ختم / اعتماد الجمعية</div>
  </div>
  <script>window.onload = () => window.print()</script>
</body>
</html>`

  const w = window.open('', '_blank', 'noopener,noreferrer,width=900,height=700')
  if (!w) return
  w.document.write(html)
  w.document.close()
}

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
