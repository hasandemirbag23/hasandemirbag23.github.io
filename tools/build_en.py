#!/usr/bin/env python3
"""Builds en/index.html from index.html.

Run after any change to the Turkish page:  python3 tools/build_en.py
Every Turkish string must be found exactly once (or the count given);
if the Turkish page changed, the script stops and names the string to update.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://hasandemirbag23.github.io/"

# (turkish, english[, expected count])
T = [
    ('<html lang="tr">', '<html lang="en">'),
    ('<title>Hasan Hüseyin Demirbağ | Full Stack Developer</title>', '<title>Hasan Hüseyin Demirbağ | Full Stack Developer</title>'),
    ('content="Hasan Hüseyin Demirbağ, Full Stack Developer: web, mobil ve bilgisayarlı görü projeleri geliştiren yazılım mühendisliği öğrencisi. SAHA, RoadWatch, Tabu Okulu ve BÜRO 06."',
     'content="Hasan Hüseyin Demirbağ, Full Stack Developer: a software engineering student building web, mobile and computer vision projects. SAHA, RoadWatch, Tabu Okulu and BÜRO 06."'),
    ('content="Web, mobil ve bilgisayarlı görü projeleri: SAHA, RoadWatch, Tabu Okulu, BÜRO 06."',
     'content="Web, mobile and computer vision projects: SAHA, RoadWatch, Tabu Okulu, BÜRO 06."'),
    (f'<meta property="og:url" content="{SITE}">', f'<meta property="og:url" content="{SITE}en/">'),
    ('<meta property="og:locale" content="tr_TR">', '<meta property="og:locale" content="en_US">'),
    ('content="Topoğrafik harita üzerinde Hasan Hüseyin Demirbağ, Full Stack Developer ve proje noktaları"',
     'content="Hasan Hüseyin Demirbağ, Full Stack Developer, on a topographic map with project markers"'),
    (f'<link rel="canonical" href="{SITE}">', f'<link rel="canonical" href="{SITE}en/">'),
    ('<a class="skip" href="#kunye">İçeriğe geç</a>', '<a class="skip" href="#kunye">Skip to content</a>'),
    ('38.6810 K<br>39.2264 D', '38.6810 N<br>39.2264 E'),
    ('Web, mobil ve bilgisayarlı görü projelerini veriden arayüze kadar uçtan uca geliştiriyorum. Fırat Üniversitesi Yazılım Mühendisliği son sınıf öğrencisiyim.',
     'I build web, mobile and computer vision projects end to end, from the data to the interface. Final-year Software Engineering student at Fırat University.'),
    ('>Projeleri incele<', '>See the projects<'),
    ('Projeleri görmek için kırmızı noktalara tıkla.', 'Click a red marker to see the project.'),
    ('<link rel="alternate" hreflang="tr" href="https://hasandemirbag23.github.io/">', '<link rel="alternate" hreflang="tr" href="https://hasandemirbag23.github.io/">'),
    (">CV'yi indir<", '>Download CV<'),
    ('>İletişime geç<', '>Get in touch<'),
    ('aria-label="Haritadaki projeler"', 'aria-label="Projects on the map"'),
    ('aria-label="Bölümler"', 'aria-label="Sections"'),
    ('aria-label="Başa dön"', 'aria-label="Back to top"'),
    ('<li><a href="#kunye">Künye</a></li>', '<li><a href="#kunye">Dossier</a></li>'),
    ('<li><a href="#harekat">Harekâtlar</a></li>', '<li><a href="#harekat">Operations</a></li>'),
    ('<span class="nav-long">Görev çizelgesi</span><span class="nav-short">Çizelge</span>', '<span class="nav-long">Service log</span><span class="nav-short">Log</span>'),
    ('<li><a href="#techizat">Teçhizat</a></li>', '<li><a href="#techizat">Kit</a></li>'),
    ('<li><a href="#irtibat">İrtibat</a></li>', '<li><a href="#irtibat">Contact</a></li>'),
    ('<a class="status__lang" href="en/" hreflang="en" lang="en">EN</a>', '<a class="status__lang" href="../" hreflang="tr" lang="tr">TR</a>'),
    # dossier
    ('<h2 id="kunye-h" class="h2">Künye</h2>', '<h2 id="kunye-h" class="h2">Dossier</h2>'),
    ('Bir problemi önce sahada görmeyi severim: halı sahadaki köşe kamerası, yoldaki çukur, sınıftaki öğrenci. Sonra o problemi ölçülebilir hale getiren yazılımı uçtan uca kurarım: veri, model, backend, arayüz.',
     'I like to see a problem in the field first: the corner camera at a five-a-side pitch, the pothole on the road, the student in the classroom. Then I build the software that makes it measurable, end to end: data, model, backend, interface.'),
    ('<dt>Ad soyad</dt>', '<dt>Name</dt>'),
    ("alt=\"Hasan Hüseyin Demirbağ'ın portresi\"", 'alt="Portrait of Hasan Hüseyin Demirbağ"'),
    ('<dt>Görev</dt><dd>Full Stack Developer: web, mobil, bilgisayarlı görü</dd>', '<dt>Role</dt><dd>Full Stack Developer: web, mobile, computer vision</dd>'),
    ("<dt>Eğitim</dt><dd>Fırat Üniversitesi, Yazılım Mühendisliği (lisans)<small>2023'ten beri, beklenen mezuniyet 2027, GNO 3,07 / 4,00</small>",
     '<dt>Education</dt><dd>Fırat University, Software Engineering (BSc)<small>Since 2023, expected graduation 2027, GPA 3.07 / 4.00</small>'),
    ('<dt>Eğitim</dt><dd>Milli Savunma Üniversitesi, İngilizce hazırlık<small>2021–2022</small>',
     '<dt>Education</dt><dd>National Defence University, English preparatory year<small>2021–2022</small>'),
    ('<dt>Diller</dt><dd>Türkçe (ana dil), İngilizce (B1)</dd>', '<dt>Languages</dt><dd>Turkish (native), English (B1)</dd>'),
    ('<dt>Durum</dt><dd class="ok"><span class="pip"></span>Staj ve iş birliğine açık</dd>', '<dt>Status</dt><dd class="ok"><span class="pip"></span>Open to internships and collaboration</dd>'),
    # operations
    ('<h2 id="ops-h" class="h2 ops__title">Harekâtlar</h2>', '<h2 id="ops-h" class="h2 ops__title">Operations</h2>'),
    ('Üzerinde en çok emek verdiğim projeler. Her biri bir dosya: ne için yapıldı, kimle yapıldı, sonunda ne çıktı.',
     'The projects I put the most work into. Each one is a file: what it was for, who built it, what came out of it.'),
    ('<dt>Durum</dt>', '<dt>Status</dt>', 4),
    ('<dt>Dönem</dt>', '<dt>Period</dt>', 2),
    ('<dt>Birlik</dt>', '<dt>Unit</dt>', 3),
    ('<dt>Sonuç</dt>', '<dt>Result</dt>'),
    ('<dt>Hedef</dt>', '<dt>Objective</dt>'),
    ('<dt>İçerik</dt>', '<dt>Content</dt>'),
    ('<dt>Motor</dt>', '<dt>Engine</dt>'),
    ('<dt>Dosyalar</dt>', '<dt>Cases</dt>'),
    ('Halı saha videolarından yapay zeka ile oyuncu takibi', 'AI player tracking from five-a-side football videos'),
    ('TÜBİTAK 2209-A başvurusu yapıldı', 'Submitted to TÜBİTAK 2209-A'),
    ('Eylül – Aralık 2026', 'September – December 2026'),
    ('3 kişilik ekip, Fırat Üniversitesi', 'Team of 3, Fırat University'),
    ('10 maçta sınandı, top modeli mAP50 0,857', 'Tested on 10 matches, ball model mAP50 0.857'),
    ('Halı sahaların zaten taktığı köşe kameralarından, oyunculara hiçbir cihaz takmadan maç istatistiği çıkarıyoruz: kim kimdir, kaç kilometre koştu, en yüksek hızı ne, sahanın neresinde oynadı.',
     'We turn the corner cameras pitches already have into match statistics, with no device on the players: who is who, how far they ran, their top speed, where on the pitch they played.'),
    ('Next.js, React ve TypeScript ile web prototipini geliştirdim: iş kuyruğu, mini harita, istatistikler ve PWA. Kimlik doğruluğunu ölçmek için referans etiketleme aracı ve çok kullanıcılı doğrulama arayüzleri yazdım. Etiketsiz videodan kendi verimizi üretip YOLOv8 top ve DINOv2 kişi tanıma modellerini eğittim.',
     'I built the web prototype with Next.js, React and TypeScript: job queue, mini map, statistics and a PWA. To measure identity accuracy I wrote a reference labelling tool and multi-user review screens. I generated our own data from unlabelled video and trained the YOLOv8 ball model and the DINOv2 person re-identification model.'),
    ('aria-label="SAHA nasıl çalışır: köşe kamerası, yapay zeka takibi, oyuncu profili"', 'aria-label="How SAHA works: corner camera, AI tracking, player profile"'),
    ('<figcaption>Köşe kamerası, yapay zeka takibi, oyuncu profili.</figcaption>', '<figcaption>Corner camera, AI tracking, player profile.</figcaption>'),
    ('aria-label="Gerçek bir maçtan çıkarılan oyuncu konumlarının mini haritası"', 'aria-label="Mini map of player positions from a real match"'),
    ('<figcaption>Gerçek bir maçtan çıkarılan oyuncu konumları.</figcaption>', '<figcaption>Player positions from a real match.</figcaption>'),
    ('alt="Canlı taktik tahtası ekranı"', 'alt="Live tactics board screen"'),
    ('<figcaption>Canlı taktik tahtası: oyuncu bazında mesafe ve hız.</figcaption>', '<figcaption>Live tactics board: distance and speed per player.</figcaption>'),
    ('alt="İki takımın ısı haritaları"', 'alt="Heat maps of both teams"'),
    ('<figcaption>İki takımın ısı haritaları.</figcaption>', '<figcaption>Heat maps of both teams.</figcaption>'),
    ('Yapay zeka destekli yol hasarı tespiti ve GPS tabanlı akıllı haritalama', 'AI road damage detection with GPS-based smart mapping'),
    ('Sürüyor, bitirme projesi', 'In progress, graduation project'),
    ('Kasım 2026 – Mayıs 2027', 'November 2026 – May 2027'),
    ('<dd>Fırat Üniversitesi</dd>', '<dd>Fırat University</dd>'),
    ('Hasarı bul, şiddetini ölç, haritaya işle, sürücüyü uyar', 'Find the damage, rate it, map it, warn the driver'),
    ("Araçtan çekilen görüntülerde çukur ve çatlakları YOLO ile tespit edip şiddetini değerlendiriyorum. Her tespit GPS konumuyla birlikte PostGIS'e yazılıyor ve aynı noktadan gelen kayıtlar mekânsal olarak eşleştiriliyor. Belediye tarafı React web panelinden haritayı izliyor, sürücü ise React Native uygulamasıyla hasara yaklaşırken uyarı alıyor.",
     'I detect potholes and cracks in footage from a vehicle with YOLO and rate their severity. Each detection is stored in PostGIS with its GPS position, and reports from the same spot are matched spatially. The municipality follows the map in a React web panel; drivers get a warning in the React Native app as they approach damage.'),
    ('aria-label="RoadWatch akışının şeması"', 'aria-label="Diagram of the RoadWatch flow"'),
    ('Bir güzergâh üzerinde şiddetine göre işaretlenmiş yol hasarları', 'Road damage along a route, marked by severity'),
    ('<text y="-20">0,41</text>', '<text y="-20">0.41</text>'),
    ('<text y="-20">0,88</text>', '<text y="-20">0.88</text>'),
    ('<text y="-20">0,63</text>', '<text y="-20">0.63</text>'),
    ('<text y="-20">0,92</text>', '<text y="-20">0.92</text>'),
    ('<text y="-20">0,37</text>', '<text y="-20">0.37</text>'),
    ('Şematik gösterim: her kutu bir tespit, renk şiddeti gösterir. Gerçek ekranları proje tamamlanınca ekleyeceğim.',
     'Schematic: each box is a detection, colour shows severity. Real screens will follow when the project is finished.'),
    ('1–12. sınıf müfredatına uygun eğitsel kelime oyunu', 'An educational word game following the grade 1–12 curriculum'),
    ("<span class=\"pip\"></span>Google Play'de yayında", '<span class="pip"></span>Live on Google Play'),
    ('<dd>Tek başıma</dd>', '<dd>Solo</dd>'),
    ('16 ders, 400+ ünite, 9 000+ kart', '16 subjects, 400+ units, 9,000+ cards'),
    (">Google Play'de aç<", '>Open on Google Play<'),
    ('Sınıfta takım halinde oynanıyor: öğrenci kartta yazan kavramı yasaklı kelimeleri kullanmadan takımına anlatıyor. Öğretmen sınıfı, dersi ve üniteyi seçiyor, oyun o konunun kartlarıyla başlıyor. Ters Tabu modu ve okullar arası sıralama da var. İçeriği de uygulamayı da baştan sona ben hazırladım.',
     'Played in teams in the classroom: a student describes the concept on the card to their team without using the forbidden words. The teacher picks the grade, subject and unit, and the game starts with cards for that topic. There is also a Reverse Taboo mode and a ranking between schools. I made both the content and the app from start to finish.'),
    ('alt="Tabu Okulu ana ekranı"', 'alt="Tabu Okulu home screen"'),
    ('alt="Tabu Okulu oyun ekranı"', 'alt="Tabu Okulu game screen"'),
    ('alt="Tabu Okulu konu seçimi"', 'alt="Tabu Okulu topic selection"'),
    ('alt="Tabu Okulu maç sonu ekranı"', 'alt="Tabu Okulu end of match screen"'),
    ('<figcaption>Ana ekran, oyun, konu seçimi ve maç sonu.</figcaption>', '<figcaption>Home, game, topic selection and end of match.</figcaption>'),
    ("Ankara'da geçen 3B polisiye soruşturma oyunu", 'A 3D police investigation game set in Ankara'),
    ('Geliştiriliyor', 'In development'),
    ('Godot 4, GDScript, Expo mobil kabuk', 'Godot 4, GDScript, Expo mobile shell'),
    ("5 vaka, her biri tek bir JSON'dan okunuyor", '5 cases, each read from a single JSON file'),
    ('>Kaynak kodu<', '>Source code<'),
    ('Büroda dosya açılıyor, olay yerinde deliller toplanıyor, sorgu odasında doğru delili doğru anda gösterip şüpheliyi itirafa götürüyorsun. Şüphelinin stres ve nabız değeri yüz animasyonuna ve duruşuna yansıyor; sorgu motoru tamamen veriden besleniyor.',
     "A case opens at the bureau, you collect evidence at the scene, and in the interrogation room you show the right evidence at the right moment to bring the suspect to a confession. The suspect's stress and pulse show in their facial animation and posture; the interrogation engine is entirely data-driven."),
    ('alt="BÜRO 06 olay yeri sahnesi"', 'alt="BÜRO 06 crime scene"'),
    ('<figcaption>Olay yeri.</figcaption>', '<figcaption>Crime scene.</figcaption>'),
    ('alt="Büro sahnesi"', 'alt="Bureau scene"'),
    ('<figcaption>Büro.</figcaption>', '<figcaption>Bureau.</figcaption>'),
    ('alt="Sorgu odası"', 'alt="Interrogation room"'),
    ('<figcaption>Sorgu odası.</figcaption>', '<figcaption>Interrogation room.</figcaption>'),
    ('alt="Gece Ankara"', 'alt="Ankara at night"'),
    ('<figcaption>Gece Ankara.</figcaption>', '<figcaption>Ankara at night.</figcaption>'),
    ('<h3 class="h3">Diğer dosyalar</h3>', '<h3 class="h3">Other files</h3>'),
    ('<th scope="col">Proje</th><th scope="col">Ne yapıyor</th><th scope="col">Teknoloji</th>', '<th scope="col">Project</th><th scope="col">What it does</th><th scope="col">Stack</th>'),
    ('Tamamen çevrimdışı çalışan Türkçe doküman asistanı. Notlarından ilgili bölümleri bulur, kaynak göstererek yanıt verir. PDF, DOCX ve OCR destekli.',
     'A fully offline Turkish document assistant. It finds the relevant parts of your notes and answers with sources. Supports PDF, DOCX and OCR.'),
    ('Kampüs etkinlikleri, topluluklar, ikinci el ilanlar ve mesajlaşma tek uygulamada.', 'Campus events, clubs, second-hand listings and messaging in one app.'),
    ('>Solunum risk analizi<', '>Respiratory risk analysis<'),
    ('Sigara kullanımı ve akciğer ölçümleriyle solunum hastalığı riski. NHANES verisi üzerinde modeller.', 'Respiratory disease risk from smoking and lung measurements. Models on NHANES data.'),
    # service log
    ('<h2 id="log-h" class="h2">Görev çizelgesi</h2>', '<h2 id="log-h" class="h2">Service log</h2>'),
    ('<time datetime="2024-01">Ocak 2024 – Eylül 2025</time>', '<time datetime="2024-01">January 2024 – September 2025</time>'),
    ('<h3>Gönüllü eğitmen ve bursiyer, T3 Vakfı</h3><p>Ortaokul ve lise öğrencilerine kodlama ve çip tasarımı eğitimi verdim.</p>',
     '<h3>Volunteer instructor and scholar, T3 Foundation</h3><p>Taught coding and chip design to middle and high school students.</p>'),
    ('<time datetime="2025-06">Haziran – Eylül 2025</time>', '<time datetime="2025-06">June – September 2025</time>'),
    ("<h3>Yazılım geliştirme stajyeri, SIA Teknoloji</h3><p>Toplantı rapor sistemi Beeting'in React arayüzünü, Node.js backend'ini ve yapay zeka modülünü geliştirdim. OpenAI ve Gemini arasında yedekli çalışan modül; konuşmayı yazıya döküyor, özetliyor, analiz ediyor ve gündem öneriyor. React Native uygulama ile web ve backend arasındaki REST ve Firebase entegrasyonlarını yaptım.</p>",
     '<h3>Software development intern, SIA Teknoloji</h3><p>Built the React interface, Node.js backend and AI module of Beeting, a meeting report system. The module falls back between OpenAI and Gemini; it transcribes, summarises and analyses meetings and suggests agendas. I wired up the REST and Firebase integrations between the React Native app, the web app and the backend.</p>'),
    ('<time datetime="2026-03">Mart – Temmuz 2026</time>', '<time datetime="2026-03">March – July 2026</time>'),
    ('<h3>React Native eğitimi, Code-23 Fırat Yazılım Atölyesi</h3><p>Mobil uygulama geliştirme eğitimini tamamladım; CampusConnect bu dönemin ürünü.</p>',
     '<h3>React Native training, Code-23 Fırat Software Workshop</h3><p>Completed the mobile app development programme; CampusConnect came out of it.</p>'),
    ('<time datetime="2026-07">Temmuz – Ağustos 2026</time>', '<time datetime="2026-07">July – August 2026</time>'),
    ("<h3>Veri analizi stajyeri, Narveri Eğitim Bilişim</h3><p>176 000'den fazla makalenin verisini ayıklayıp akademik arama sistemini büyük ölçüde bağımsız geliştirdim. Pandas ve NumPy ile temizleme, metin ön işleme, indeksleme ve ilgi sıralaması; sonuçlar REST API ile JSON olarak sunuluyor.</p>",
     '<h3>Data analysis intern, Narveri Eğitim Bilişim</h3><p>Extracted data from more than 176,000 papers and built an academic search system largely on my own. Cleaning with Pandas and NumPy, text preprocessing, indexing and relevance ranking; results are served as JSON over a REST API.</p>'),
    # kit
    ('<h2 id="kit-h" class="h2">Teçhizat</h2>', '<h2 id="kit-h" class="h2">Kit</h2>'),
    ('Gerçek projelerde kullandığım araçlar. Listede olup da bir projede iş görmemiş bir şey yok.', 'Tools I have used on real projects. Nothing on this list is here without a project behind it.'),
    ('<dt>Diller</dt><dd>JavaScript', '<dt>Languages</dt><dd>JavaScript'),
    ('<dt>Mobil</dt>', '<dt>Mobile</dt>'),
    ('<dt>Web ve backend</dt>', '<dt>Web and backend</dt>'),
    ('<dt>Yapay zeka ve veri</dt><dd>Bilgisayarlı görü, YOLO, DINOv2, PyTorch, Pandas, NumPy, OpenAI ve Gemini entegrasyonu, RAG</dd>',
     '<dt>AI and data</dt><dd>Computer vision, YOLO, DINOv2, PyTorch, Pandas, NumPy, OpenAI and Gemini integration, RAG</dd>'),
    ('<dt>Oyun</dt>', '<dt>Games</dt>'),
    ('<dt>Araçlar ve yöntem</dt><dd>Git, GitHub, Postman, Clean Architecture, OOP, Agile ve Scrum</dd>', '<dt>Tools and methods</dt><dd>Git, GitHub, Postman, Clean Architecture, OOP, Agile and Scrum</dd>'),
    # contact
    ('<h2 id="radio-h" class="radio__h">Telsiz açık.</h2>', '<h2 id="radio-h" class="radio__h">Channel open.</h2>'),
    ('Staj, iş birliği ya da bir proje fikri için yazabilirsin. Genelde aynı gün dönerim.', 'Write to me about an internship, a collaboration or a project idea. I usually reply the same day.'),
    ('>CV (PDF)<', '>CV (PDF, Turkish)<'),
    ('Harita verisi gerçek değildir; her ziyarette yeniden çizilir.', 'The map is not real terrain; it is redrawn on every visit.'),
]


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for item in T:
        tr, en = item[0], item[1]
        want = item[2] if len(item) > 2 else 1
        got = html.count(tr)
        if got != want:
            raise SystemExit(f"index.html changed: expected {want}x, found {got}x:\n  {tr[:90]}")
        html = html.replace(tr, en)
    # assets and scripts live one level up
    for attr in ('src="', 'href="', 'poster="', 'srcset="'):
        html = html.replace(attr + "assets/", attr + "../assets/").replace(attr + "css/", attr + "../css/").replace(attr + "js/", attr + "../js/")
    html = html.replace(", assets/", ", ../assets/")  # second srcset candidate
    out = ROOT / "en" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(ROOT))


if __name__ == "__main__":
    main()
