# 格落ちナビ (Japanese diminished value site). Run: python3 tools/gen_kakuochi.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'sites', 'kakuochi')
SITE = 'https://kakuochi-navi.vercel.app'
NAME = '格落ちナビ'
UPDATED = '2026年12月'

NAV = '<a href="/hyokason">評価損とは</a><a href="/shomeisho">証明書の取り方</a><a href="/kosho">交渉と請求</a><a class="pill" href="/#calc">無料で計算</a>'
FOOT = f'''<footer class="band foot"><div class="wrap">
  <div class="cols">
    <div><h4>{NAME}</h4><p style="margin:0;max-width:40ch">もらい事故で修理した車の「格落ち（評価損）」を、無料で計算・確認できる情報サイトです。</p></div>
    <div><h4>ガイド</h4><ul><li><a href="/#calc">評価損の無料計算</a></li><li><a href="/hyokason">評価損（格落ち）とは</a></li><li><a href="/shomeisho">事故減価額証明書の取り方</a></li><li><a href="/kosho">保険会社に断られたら</a></li><li><a href="/baikyaku">事故車・修復歴車を売るとき</a></li></ul></div>
    <div><h4>サイトについて</h4><ul><li><a href="/about">運営者情報・免責事項</a></li><li><a href="/about#privacy">プライバシーポリシー</a></li><li><a href="https://japan-car-help.vercel.app/">English (Japan Car Help)</a></li></ul></div>
  </div>
  <p class="legal">{NAME}は一般的な情報と計算の目安を提供するサイトです。法律事務所・保険会社・査定機関ではなく、個別の法律相談や示談交渉は行いません。具体的な事案は弁護士にご相談ください。最終更新：{UPDATED}。</p>
</div></footer>'''

def S(*n):
    return '<sup>' + '、'.join(f'<a href="#s{i}">{i}</a>' for i in n) + '</sup>'

def page(path, title, desc, h1, lede, body, sources=None, crumbs=None, extra_head='', alt_en=None, script=''):
    url = SITE + ('' if path == '/' else path)
    src = ''
    if sources:
        src = '<section class="band"><div class="wrap prose"><h2>出典・参考</h2><ol class="src">' + ''.join(f'<li id="s{i}"><a href="{u}" rel="noopener">{t}</a></li>' for i, (t, u) in enumerate(sources, 1)) + f'</ol><p class="src">個々の事案の結果を示すものではありません。最終確認：{UPDATED}。</p></div></section>'
    cr = ('<div class="crumbs">' + ' / '.join(f'<a href="{u}">{t}</a>' if u else t for t, u in crumbs) + '</div>') if crumbs else ''
    alt = f'<link rel="alternate" hreflang="ja" href="{url}">\n<link rel="alternate" hreflang="en" href="{alt_en}">\n' if alt_en else ''
    ld = json.dumps({"@context": "https://schema.org", "@type": "WebPage" if path == '/' else "Article", "name": title, "inLanguage": "ja", "url": url}, ensure_ascii=False)
    html = f'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{alt}<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:site_name" content="{NAME}"><meta property="og:locale" content="ja_JP">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/site.css">
<style>.prose h2{{margin-top:36px}}.prose h2:first-child{{margin-top:0}}.callout{{border:1.5px solid var(--ink);border-radius:14px;padding:16px 18px;margin:20px 0;background:var(--bg)}}.prose table{{width:100%;border-collapse:collapse;font-size:15px}}.prose td,.prose th{{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left;vertical-align:top}}</style>
{extra_head}<script type="application/ld+json">{ld}</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header class="top">
  <a class="logo" href="/"><i>格</i>{NAME}</a>
  <nav>{NAV}</nav>
</header>
<main>
<section class="band"><div class="wrap">
  {cr}
  <h1 style="font-size:clamp(30px,4.6vw,48px);margin:8px 0 14px;max-width:22ch">{h1}</h1>
  <p class="lede" style="font-size:18px;color:var(--mut);max-width:62ch">{lede}</p>
</div></section>
{body}
{src}
</main>
{FOOT}
{script}
<script src="/chat-config.js"></script>
<script src="/chat.js" defer></script>
</body>
</html>
'''
    out = os.path.join(ROOT, 'index.html' if path == '/' else path.strip('/') + '.html')
    open(out, 'w').write(html)
    print('wrote', out)

PARTNERS = '''<section class="band soft" id="partners" hidden><div class="wrap">
  <h2 style="font-size:clamp(22px,3vw,30px)">次のステップに役立つサービス <small style="font-size:13px;color:var(--mut);font-weight:400">PR</small></h2>
  <div class="pgrid" id="pgrid"></div>
  <p class="src">このボックスには広告（アフィリエイトリンク）が含まれます。リンク先で申し込みがあった場合、当サイトが報酬を受け取ることがあります。計算結果や記事の内容には影響しません。</p>
</div></section>
<script src="/partners.js"></script>
<script>(function(){const P=window.KN_PARTNERS||[],g=document.getElementById('pgrid');const L=P.filter(p=>p.url);if(!L.length)return;for(const p of L){const a=document.createElement('a');a.className='pcard';a.href=p.url;a.rel='sponsored noopener';a.target='_blank';const b=document.createElement('b');b.textContent=p.title;const s=document.createElement('span');s.textContent=p.desc;a.append(b,s);g.append(a);}document.getElementById('partners').hidden=false;})();</script>
<style>.pgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px;margin:14px 0}.pcard{display:block;border:1.5px solid var(--line);border-radius:14px;padding:16px;background:var(--bg);text-decoration:none;color:var(--ink)}.pcard b{display:block;margin-bottom:6px}.pcard span{font-size:14px;color:var(--mut)}</style>'''

SRC_COMMON = [
    ('デイライト法律事務所「交通事故の評価損とは？賠償金額はいくらになる？」', 'https://www.daylight-law.jp/accident/qa/qa197/'),
    ('ファイナンシャルフィールド「納車3ヶ月のアルファードが追突され修理代80万円…格落ち分も請求できる？」', 'https://financial-field.com/insurance/entry-525024'),
    ('裁判所 裁判例（評価損の請求例：修理代の約3割を請求、10万円を認容）', 'https://www.courts.go.jp/app/files/hanrei_jp/694/037694_hanrei.pdf'),
    ('くるまのニュース等「修復歴車の正しい定義」（自動車公正取引協議会の基準）', 'https://car-me.jp/satei/articles/10485'),
    ('CREX「自動車査定協会で評価損証明書を発行する手順と費用」', 'https://crexgroup.com/ja/car-kaitori/?p=1874'),
    ('デイライト法律事務所「不法行為に基づく損害賠償請求の時効」', 'https://www.daylight-law.jp/accident/qa/qa206/'),
    ('デイライト法律事務所「物損事故とは？」（警察への届出義務：道路交通法72条1項）', 'https://www.daylight-law.jp/accident/qa/qa263/'),
]

# ------------------------------------------------------------------ Top page with calculator
CALC = f'''<section class="band soft" id="calc"><div class="wrap">
  <div class="kgrid">
    <form class="kpanel" id="kf" onsubmit="return false">
      <h2>評価損（格落ち）の目安を計算</h2>
      <div class="kg">
        <div><label for="repair">修理費（円）</label><input id="repair" inputmode="numeric" value="800,000"></div>
        <div><label for="years">初度登録からの年数</label><select id="years"><option value="0.5">1年未満</option><option value="1.5" selected>1〜2年</option><option value="2.5">2〜3年</option><option value="4">3〜5年</option><option value="6">5〜7年</option><option value="9">7年以上</option></select></div>
        <div><label for="km">走行距離（km）</label><input id="km" inputmode="numeric" value="20,000"></div>
        <div><label for="type">車種</label><select id="type"><option value="import">輸入車・国産高級車</option><option value="popular" selected>国産の人気車種</option><option value="other">その他の国産車・軽自動車</option></select></div>
        <div class="full"><label for="frame">骨格部位（フレーム・ピラー等）の修理</label><select id="frame"><option value="yes">あり（修復歴がつく）</option><option value="unknown" selected>わからない</option><option value="no">なし（バンパー・ドア等の外板のみ）</option></select><div class="hint">修理明細に「サイドメンバー」「ピラー」「フロアパネル」などがあれば「あり」です。</div></div>
        <div class="full"><label for="fault">過失割合（相手：あなた）</label><select id="fault"><option value="0" selected>10：0（もらい事故）</option><option value="10">9：1</option><option value="20">8：2</option><option value="30">7：3</option><option value="40">6：4</option></select></div>
      </div>
    </form>
    <aside class="kres" aria-live="polite">
      <div class="kk">評価損の目安</div>
      <div class="kbig" id="amt">—</div>
      <div class="kpct" id="pct"></div>
      <div class="klevel" id="lvl"></div>
      <ul class="kwhy" id="why"></ul>
      <a class="cta" href="/shomeisho" style="margin-top:8px">次にやること：証明書の取り方</a>
      <p class="hint" style="margin-top:12px">裁判例の傾向をもとにした当サイト独自の目安です。保険会社や裁判所がこの金額を認めることを保証するものではありません。</p>
    </aside>
  </div>
</div></section>
<style>
.kgrid{{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:22px;align-items:start}}
@media(max-width:860px){{.kgrid{{grid-template-columns:minmax(0,1fr)}}}}
.kpanel{{border:1.5px solid var(--line);border-radius:16px;padding:20px;background:var(--bg)}}
.kpanel h2{{font-size:clamp(20px,2.6vw,26px);margin:0 0 14px}}
.kg{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px 16px}}.kg .full{{grid-column:1/-1}}
.kg label{{display:block;font-weight:600;font-size:14px;margin-bottom:4px}}
.kg input,.kg select{{width:100%;min-height:48px;font-size:16px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);font-family:inherit}}
.hint{{font-size:13px;color:var(--mut);margin-top:4px}}
.kres{{border-radius:16px;padding:22px;background:#0b0c0c;color:#fff;position:sticky;top:84px}}
@media(max-width:860px){{.kres{{position:static}}}}
.kk{{font-size:14px;color:#b8f5d0;font-weight:700}}.kbig{{font:700 clamp(34px,5vw,52px)/1.1 "Hiragino Sans","Noto Sans JP",sans-serif;margin:6px 0}}
.kpct{{color:rgba(255,255,255,.82);font-size:15px}}.klevel{{margin:14px 0 6px;font-weight:700;font-size:17px}}
.kwhy{{margin:0 0 10px;padding-left:20px;font-size:15px;color:rgba(255,255,255,.88)}}.kwhy li{{margin-bottom:4px}}
.kres .hint{{color:rgba(255,255,255,.7)}}.kres .cta{{background:#b8f5d0;color:#0b0c0c;border-color:#b8f5d0}}
</style>'''
CALC_JS = '''<script src="/calc.js"></script>
<script>
(function(){
  const $ = s => document.querySelector(s), num = v => Number(String(v).replace(/[^0-9]/g, '')) || 0;
  const yen = n => n.toLocaleString('ja-JP') + '円';
  const LV = { high: '認められやすい条件です', mid: '認められる可能性があります', low: '認められにくい条件です', verylow: '認められにくい条件です' };
  function calc(){
    const e = KakuochiCalc.estimate({ repair: num($('#repair').value), years: Number($('#years').value), km: num($('#km').value), type: $('#type').value, frame: $('#frame').value, myFault: Number($('#fault').value) });
    $('#amt').textContent = e.high ? (e.low ? yen(e.low) + '〜' + yen(e.high) : '0〜' + yen(e.high)) : '0円';
    $('#pct').textContent = '修理費の' + Math.round(e.lo * 100) + '〜' + Math.round(e.hi * 100) + '%' + (e.share < 1 ? '（あなたの過失分を差し引き）' : '');
    $('#lvl').textContent = LV[e.level];
    const w = [];
    const f = $('#frame').value;
    if (f === 'yes') w.push('骨格部位の修理（修復歴）は、評価損が認められる重要な要素です。');
    if (f === 'unknown') w.push('修理明細で骨格部位の修理があるか確認しましょう。あれば目安が上がります。');
    if (f === 'no') w.push('外板だけの修理では、評価損が認められないことが多いです。');
    w.push(e.young ? '初度登録からの年数・走行距離が少なく、評価損が認められやすい範囲です。' : '年式が古い、または走行距離が多いため、認められにくくなります。');
    if (e.share < 1) w.push('あなたにも過失があるため、その割合分が減額されます（過失相殺）。');
    const ul = $('#why'); ul.textContent = ''; for (const t of w) { const li = document.createElement('li'); li.textContent = t; ul.append(li); }
  }
  document.querySelectorAll('#kf input, #kf select').forEach(el => { el.addEventListener('input', calc); el.addEventListener('change', calc); });
  for (const id of ['#repair', '#km']) $(id).addEventListener('blur', e => { const n = num(e.target.value); e.target.value = n ? n.toLocaleString('ja-JP') : ''; });
  calc();
})();
</script>'''

page('/', f'格落ち（評価損）計算ツール｜もらい事故の車の価値の下落を無料で計算｜{NAME}',
  'もらい事故で修理した車の格落ち（評価損）はいくら請求できる？修理費・年式・走行距離・修復歴から目安を無料で計算。証明書の取り方や保険会社との交渉の流れも解説します。',
  'もらい事故の「格落ち」、いくら請求できる？',
  '修理しても、事故歴・修復歴がつくと車の価値は下がります。この「評価損（格落ち損）」は、条件によっては相手に請求できます。修理費や年式を入れるだけで、目安を無料で計算できます。入力内容はお使いの端末の外には送信されません。',
  CALC + f'''
<section class="band"><div class="wrap prose">
  <h2>評価損（格落ち）とは</h2>
  <p>評価損とは、事故で損傷した車を修理しても、事故歴・修復歴があることで中古車市場での価値が下がる損害のことです。{S(1)} 修理費とは別の損害として、加害者側に請求できる場合があります。ただし、保険会社は評価損を簡単には認めないことが多く、根拠となる資料をそろえて請求することが大切です。{S(5)}</p>
  <h2>金額の目安</h2>
  <p>裁判では、車種・走行距離・初度登録からの年数・損傷の部位と程度・修理の内容・事故当時の時価などを総合して金額が決まります。{S(1)} 実務では「修理費の何割か」で算定されることが多く、例えば東京地裁の判決（2024年6月）では、初度登録から約1年5か月のミニクーパーについて、修理費約136万円の約2割にあたる27万円が認められました。{S(2)} 一方、修理代約78万円の約3割を請求した事案で、10万円の評価損が認められた例もあります。{S(3)}</p>
  <div class="callout"><b>「査定額が100万円下がった」がそのまま認められるとは限りません。</b> 上記のミニクーパーの事例でも、中古車業者の査定書をもとにした50万円の請求は、算出方法が不明として認められませんでした。{S(2)}</div>
  <h2>請求までの流れ</h2>
  <ol class="steps2">
    <li><b>警察に届け出て、交通事故証明書を取る</b>物損事故でも警察への届出は法律上の義務です（道路交通法72条1項）。{S(7)} 証明書は保険請求に必要です。</li>
    <li><b>修理明細と写真をそろえる</b>骨格部位（フレーム・ピラー等）の修理があるかを確認します。修復歴の有無が大きく影響します。{S(4)}</li>
    <li><b>事故減価額証明書を取得する</b>日本自動車査定協会（JAAI）が発行する、価値の下落を示す第三者の証明書です。<a href="/shomeisho">取り方はこちら</a>。</li>
    <li><b>相手の保険会社に書面で請求する</b>断られても、資料を示して再度交渉します。<a href="/kosho">交渉のポイント</a></li>
    <li><b>時効に注意</b>物損の損害賠償請求権は、損害と加害者を知った時から3年で時効になります。{S(6)}</li>
  </ol>
</div></section>''' + PARTNERS,
  sources=SRC_COMMON, alt_en='https://japan-car-help.vercel.app/diminished-value-japan', script=CALC_JS)

# ------------------------------------------------------------------ 評価損とは
page('/hyokason', f'評価損（格落ち損）とは？認められる条件と相場｜{NAME}',
  '評価損（格落ち）とは何か、技術上・取引上の評価損の違い、認められやすい条件、修理費の何割が相場か、修復歴の定義を裁判例とともにわかりやすく解説します。',
  '評価損（格落ち損）とは？認められる条件と相場',
  '事故で修理した車の「価値の下落」は、修理費とは別の損害です。どんな場合に認められ、いくらが目安なのかをまとめました。',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>評価損の2つの種類</h2>
  <ul>
    <li><b>技術上の評価損：</b>修理しても機能や外観に欠陥が残ったことによる価値の下落。</li>
    <li><b>取引上の評価損：</b>技術的には完全に修理されていても、「事故歴（修復歴）がある」という事実だけで市場価格が下がることによる損害。{S(5)} 一般に「格落ち」と呼ばれるのは主にこちらです。</li>
  </ul>
  <h2>認められやすい条件</h2>
  <p>裁判では、車種、走行距離、初度登録からの年数、損傷の部位・程度、修理の程度、事故当時の時価などを考慮して判断されます。{S(1)} 特に次のような場合は認められやすい傾向があります。</p>
  <ul>
    <li>初度登録から間もなく、走行距離が少ない</li>
    <li>輸入車・国産高級車・人気車種など、市場価値が高い</li>
    <li>フレームやピラーなど骨格部位を修理し、「修復歴あり」になった</li>
  </ul>
  <p>骨格部位の修理がない場合は、認められるハードルが上がります。{S(2)} なお、リース車や所有権留保（ローン中で所有者が販売店等）の車は、評価損を請求できるのが誰かについて裁判例が分かれています。{S(1)}</p>
  <h2>「修復歴」の定義</h2>
  <p>修復歴とは、自動車公正取引協議会や日本自動車査定協会などの統一基準で、車体の骨格にあたる部位の修正・交換歴をいいます。{S(4)} 骨格部位とは、サイドメンバー、クロスメンバー、フロントインサイドパネル、ピラー（フロント・センター・リア）、ダッシュパネル、ルーフパネル、フロアパネル、トランクフロアパネルなどです。バンパーの交換など外板の修理は含まれません。{S(4)}</p>
  <h2>金額の相場</h2>
  <p>修理費の一定割合（おおむね1〜3割程度の例が多い）で算定されるのが一般的です。たとえば修理費80万円に2〜3割をあてはめると16万〜24万円で、査定額の下落分とは大きな差が出ることもあります。{S(2)} 当サイトの<a href="/#calc">計算ツール</a>で目安を確認できます。</p>
  <table><tr><th>条件</th><th>当サイトの目安</th></tr>
  <tr><td>骨格部位の修理あり・新しい車</td><td>修理費の20〜30%</td></tr>
  <tr><td>骨格部位の修理あり・やや古い車</td><td>修理費の10〜20%</td></tr>
  <tr><td>骨格部位の修理なし</td><td>0〜10%（認められないことも多い）</td></tr></table>
  <p class="hint">「新しい車」は、輸入車・国産人気車なら初度登録5年・6万km以内、その他は3年・4万km以内を目安にしています（当サイトの基準）。</p>
</div></section>''', sources=SRC_COMMON, crumbs=[('ホーム', '/'), ('評価損とは', None)], alt_en='https://japan-car-help.vercel.app/diminished-value-japan')

# ------------------------------------------------------------------ 証明書
page('/shomeisho', f'事故減価額証明書の取り方｜日本自動車査定協会（JAAI）で評価損を証明｜{NAME}',
  '評価損の根拠になる「事故減価額証明書」とは？日本自動車査定協会（JAAI）での申し込み方法、必要書類、費用の目安、交通事故証明書の取り方をまとめました。',
  '事故減価額証明書の取り方',
  '評価損は「本当に価値が下がった」と客観的に示すことが難しく、保険会社に認められにくいのが実情です。そこで役立つのが、第三者機関が発行する証明書です。',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>事故減価額証明書とは</h2>
  <p>一般財団法人日本自動車査定協会（JAAI）が発行する、事故による車両価値の下落額を示す証明書です。保険会社との交渉や訴訟で、損害額を立証するための資料になります。{S(1, 2)} JAAIは営利を目的としない中立の第三者機関です。{S(2)}</p>
  <h2>申し込みの流れ</h2>
  <ol class="steps2">
    <li><b>最寄りのJAAI支所に問い合わせる</b>都道府県ごとに支所があります。申し込み方法や必要書類、日程を確認します。{S(3)}</li>
    <li><b>書類を準備する</b>車検証や修理見積書（修理明細）の写しなどが必要です。{S(3)}</li>
    <li><b>査定を受ける</b>査定士が車両を確認し、中古自動車査定基準にもとづいて減価額を算出します。</li>
    <li><b>証明書を受け取り、請求に使う</b>修理明細・写真と一緒に、相手の保険会社へ提出します。</li>
  </ol>
  <h2>費用の目安</h2>
  <p>手数料は車種やナンバーの区分によって異なります。{S(3)} 参考までに、JAAIの一般的な査定費用は普通車の標準車で9,900円、輸入車で12,100円（税込）とされています。{S(4)} 事故減価額証明の手数料は支所で必ず確認してください。費用を請求額に含めて交渉する方法もあります。</p>
  <h2>交通事故証明書も忘れずに</h2>
  <p>保険請求には、自動車安全運転センターが発行する交通事故証明書が必要です。警察に届出のない事故は証明書が発行されません。手数料は1通800円です（郵便振替の場合、振込手数料が別途かかります）。{S(5)}</p>
</div></section>''', sources=[
    ('CREX「自動車査定協会で評価損証明書を発行する手順と費用」', 'https://crexgroup.com/ja/car-kaitori/?p=1874'),
    ('CREX「日本自動車査定協会（JAAI）の車査定とは？」', 'https://crexgroup.com/ja/car-kaitori/?p=2278'),
    ('ベストカーWeb「事故歴・修復歴は正直に申告すべし」（証明書の必要書類）', 'https://bestcarweb.jp/feature/column/533061?prd=3'),
    ('オリコン顧客満足度「車の査定書とは？」（JAAIの査定費用）', 'https://life.oricon.co.jp/rank_carbuyer/special/knowledge-assessment/valuation-report/'),
    ('福島県警察「交通事故証明書の申請手続き」', 'https://www.police.pref.fukushima.jp/03.tetuduki/-kotu/jikosyoumei/tetuduki.pdf')],
  crumbs=[('ホーム', '/'), ('事故減価額証明書の取り方', None)])

# ------------------------------------------------------------------ 交渉
page('/kosho', f'保険会社に評価損を断られたら｜交渉・弁護士費用特約・少額訴訟｜{NAME}',
  '相手の保険会社に「評価損は払えない」と言われたときの対処法。交渉材料、もらい事故で自分の保険会社が交渉できない理由、弁護士費用特約、時効、少額訴訟まで解説します。',
  '保険会社に評価損を断られたら',
  '評価損は、被害者から主張しなければ検討されにくい損害です。断られても、資料をそろえて書面で交渉しましょう。',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>よくある断り文句と考え方</h2>
  <ul>
    <li><b>「評価損は支払い対象外です」</b>保険会社の社内方針であっても、裁判で認められる損害です。根拠資料を示して再検討を求めます。</li>
    <li><b>「修理で元通りになっています」</b>取引上の評価損は、完全に修理されていても事故歴だけで価値が下がることによる損害です。</li>
    <li><b>「年式が古いので」</b>年数・走行距離は重要な要素です。新しい車ほど認められやすい一方、古い車では難しいこともあります。</li>
  </ul>
  <h2>交渉材料になる資料</h2>
  <p>車検証（初度登録年月）、走行距離の記録、骨格部位の修理がわかる修理明細書、損傷箇所の写真などが交渉材料になります。{S(1)} 事故減価額証明書があれば、さらに説得力が増します。<a href="/shomeisho">取り方はこちら</a>。</p>
  <h2>もらい事故では、自分の保険会社が交渉できない</h2>
  <p>停車中の追突など被害者に過失がない「もらい事故」では、被害者側の保険会社は弁護士法72条との関係で示談交渉を代行できません。そこで役立つのが、自動車保険の弁護士費用特約です。{S(1)} 加入していれば、弁護士に交渉を依頼する費用を特約でまかなえます。{S(2)} まずはご自身の保険証券で特約の有無を確認しましょう。</p>
  <h2>時効に注意</h2>
  <p>車の修理費など物損の損害賠償請求権は、損害と加害者を知った時から3年で時効になります（2020年4月施行の改正民法）。{S(3)} 交渉が長引く場合は、時効の完成を防ぐ手続きについて弁護士に相談してください。</p>
  <h2>少額訴訟という選択肢</h2>
  <p>請求額が60万円以下なら、原則1回の審理で判決が出る簡易裁判所の「少額訴訟」を利用できます。裁判所のウェブサイトには、交通事故（物損）用の訴状の書式も用意されています。{S(4)} 評価損の判断は事案ごとに異なるため、訴訟を検討する際は弁護士や法テラスへの相談をおすすめします。</p>
  <div class="callout"><b>{NAME}は交渉の代行を行いません。</b> 当サイトの情報は一般的な説明です。個別の事案の見通しや交渉は、弁護士にご相談ください。</div>
</div></section>''' + PARTNERS, sources=[
    ('ファイナンシャルフィールド「格落ち分も相手に請求できますか？」（交渉材料・弁護士法72条・弁護士費用特約）', 'https://financial-field.com/insurance/entry-525024'),
    ('All About「自動車保険関連情報」（事故減価額証明書と弁護士費用特約）', 'https://allabout.co.jp/gm/gc/457978'),
    ('デイライト法律事務所「不法行為に基づく損害賠償請求の時効」', 'https://www.daylight-law.jp/accident/qa/qa206/'),
    ('裁判所「訴状（交通事故（物損））」書式', 'https://www.courts.go.jp/nagoya/vc-files/nagoya/2020/kansai_busson_syoshiki2020.pdf')],
  crumbs=[('ホーム', '/'), ('保険会社に断られたら', None)])

# ------------------------------------------------------------------ 売却
page('/baikyaku', f'事故車・修復歴車を売るときのポイント｜告知義務と高く売るコツ｜{NAME}',
  '修復歴のある車を売るときに知っておきたいこと。修復歴と事故歴の違い、正直に申告すべき理由、査定を比較するコツ、評価損を先に請求すべき理由を解説します。',
  '事故車・修復歴車を売るときのポイント',
  '修理した車を手放すなら、評価損の請求と売却の順番、そして申告のしかたが大切です。',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>先に評価損を請求する</h2>
  <p>もらい事故の場合、売却前に評価損を請求しておくと、価値の下落分を相手に負担してもらえる可能性があります。売却後は、価値の下落を示すことが難しくなる場合があります。<a href="/#calc">まずは目安を計算</a>しましょう。</p>
  <h2>「修復歴」と「事故歴」は違う</h2>
  <p>中古車販売で表示が義務づけられているのは修復歴（骨格部位の修理歴）で、事故歴全般の開示義務は法律上定められていません。{S(1, 2)} ただし、売却時の査定で修復歴を隠すのは避けましょう。</p>
  <h2>正直に申告する</h2>
  <p>修復歴は査定士が確認すればわかることが多く、虚偽の申告は後から契約の解除や減額などのトラブルにつながるおそれがあります。{S(2)} 修理明細や写真、事故減価額証明書をそろえて「どこを、どう直したか」を説明できると、買い手の不安を減らせます。</p>
  <h2>複数の査定を比べる</h2>
  <p>買取店によって提携先や得意分野が異なるため、同じ車でも査定額に差が出ます。複数の査定を比較しましょう。一括査定サービスは手間が減る一方、申し込み後に多くの業者から電話がかかってくることがあります。{S(3)}</p>
</div></section>''' + PARTNERS, sources=[
    ('モーターファン「修復歴と事故歴の“落とし穴”」', 'https://motor-fan.jp/?p=1232516'),
    ('ベストカーWeb「事故歴・修復歴は正直に申告すべし」', 'https://bestcarweb.jp/feature/column/533061'),
    ('WEB CARTOP「車買取一括査定サイトのメリット・デメリット」', 'https://www.webcartop.jp/?p=1245149')],
  crumbs=[('ホーム', '/'), ('事故車を売るとき', None)])

# ------------------------------------------------------------------ About
page('/about', f'運営者情報・免責事項・プライバシーポリシー｜{NAME}',
  f'{NAME}の運営者情報、免責事項、広告（アフィリエイト）について、プライバシーポリシー。',
  '運営者情報・免責事項',
  f'{NAME}は、もらい事故の被害にあった方が、評価損（格落ち）について基本的な知識と目安を得られるようにするための情報サイトです。',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>運営者</h2>
  <p>個人の開発者が運営しています（Divi Copilot AIの運営者）。お問い合わせは英語または日本語で <a href="https://dv-copilot.vercel.app/support">お問い合わせフォーム</a> からお送りください。</p>
  <h2>免責事項</h2>
  <ul>
    <li>当サイトは法律事務所、保険会社、損害査定機関ではありません。個別の法律相談、示談交渉の代行、査定は行いません。</li>
    <li>計算ツールの結果は、公開されている裁判例や解説をもとにした当サイト独自の目安です。保険会社や裁判所が同じ金額を認めることを保証するものではありません。</li>
    <li>情報は掲載時点のものです。制度や手数料は変わることがあるため、必ず公式の窓口でご確認ください。</li>
  </ul>
  <h2>広告について</h2>
  <p>当サイトには、アフィリエイトプログラムによる広告（PR）を掲載することがあります。広告には「PR」と表示し、記事や計算結果の内容に影響させることはありません。</p>
  <h2 id="privacy">プライバシーポリシー</h2>
  <p>計算ツールに入力した内容は、お使いの端末の中だけで計算され、当サイトのサーバーには送信されません。アクセス解析にはVercel Web Analyticsを使用しています。これはCookieを使わず、個人を特定しない形でページの閲覧数などを集計するものです。広告リンク先のサイトでは、それぞれのプライバシーポリシーが適用されます。</p>
</div></section>''', crumbs=[('ホーム', '/'), ('運営者情報', None)])

# 404, robots, sitemap, partners
page('/404', f'ページが見つかりません｜{NAME}', 'お探しのページは見つかりませんでした。', 'ページが見つかりません', 'リンクが古いか、URLが間違っている可能性があります。',
  '<section class="band soft"><div class="wrap prose"><ul><li><a href="/#calc">評価損の無料計算</a></li><li><a href="/hyokason">評価損（格落ち）とは</a></li><li><a href="/shomeisho">事故減価額証明書の取り方</a></li></ul></div></section>')
s = open(os.path.join(ROOT, '404.html')).read().replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"', 1)
open(os.path.join(ROOT, '404.html'), 'w').write(s)
open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
urls = ['', '/hyokason', '/shomeisho', '/kosho', '/baikyaku', '/about']
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls) + '</urlset>\n')
if not os.path.exists(os.path.join(ROOT, 'partners.js')):
    open(os.path.join(ROOT, 'partners.js'), 'w').write('''// アフィリエイトリンクの設定。url を入れたものだけがサイトに表示されます（「PR」表示つき）。
// 例：A8.net、もしもアフィリエイト、バリューコマースなどで取得したリンクを貼ってください。
window.KN_PARTNERS = [
  { title: '事故車・修復歴車の買取査定を比較', desc: '複数の買取店の査定額を比べて、修理した車を少しでも高く売る。', url: '' },
  { title: '交通事故に強い弁護士に無料相談', desc: '評価損を断られたとき、弁護士費用特約が使えるかも含めて相談できます。', url: '' },
  { title: '自動車保険の一括見積もり', desc: '弁護士費用特約つきの保険を比較。次のもらい事故に備えます。', url: '' },
];
''')
