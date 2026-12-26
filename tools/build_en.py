#!/usr/bin/env python3
"""Builds en/index.html from index.html.

Run after any change to the Turkish page:  python3 tools/build_en.py
Every Turkish string must be found exactly once (or the count given);
if the Turkish page changed, the script stops and names the string to update.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://hasandemirbag.com.tr/"

# (turkish, english[, expected count])
T = [
    ('<html lang="tr">', '<html lang="en">'),
    ('<title>Hasan Hüseyin Demirbağ | Full Stack Developer</title>', '<title>Hasan Hüseyin Demirbağ | Full Stack Developer</title>'),
    ('content="Hasan Hüseyin Demirbağ, Full Stack Developer: web, mobil ve görüntü işleme projelerini uçtan uca geliştiren yazılım geliştirici. SAHA, RoadWatch, Tabu Okulu ve BÜRO 06."',
     'content="Hasan Hüseyin Demirbağ, Full Stack Developer: a software developer building web, mobile and computer vision projects end to end. SAHA, RoadWatch, Tabu Okulu and BÜRO 06."'),
    ('content="Web, mobil ve bilgisayarlı görü projeleri: SAHA, RoadWatch, Tabu Okulu, BÜRO 06."',
     'content="Web, mobile and computer vision projects: SAHA, RoadWatch, Tabu Okulu, BÜRO 06."'),
    (f'<meta property="og:url" content="{SITE}">', f'<meta property="og:url" content="{SITE}en/">'),
    ('<meta property="og:locale" content="tr_TR">', '<meta property="og:locale" content="en_US">'),
    ('content="Topoğrafik harita üzerinde Hasan Hüseyin Demirbağ, Full Stack Developer ve proje noktaları"',
     'content="Hasan Hüseyin Demirbağ, Full Stack Developer, on a topographic map with project markers"'),
    (f'<link rel="canonical" href="{SITE}">', f'<link rel="canonical" href="{SITE}en/">'),
    ('<a class="skip" href="#kunye">İçeriğe geç</a>', '<a class="skip" href="#kunye">Skip to content</a>'),
    ('38.6810 K<br>39.2264 D', '38.6810 N<br>39.2264 E'),
    ('Fikri çalışan bir ürüne dönüştürüyorum: web, mobil ve görüntü işleme projelerini veritabanından arayüze kadar tek elden geliştiriyorum.',
     'I turn ideas into working products: web, mobile and computer vision projects, built end to end from the database to the interface.'),
    ('>Projeleri incele<', '>See the projects<'),
    ('Projeleri görmek için kırmızı noktalara tıkla.', 'Click a red marker to see the project.'),
    ('<link rel="alternate" hreflang="tr" href="https://hasandemirbag.com.tr/">', '<link rel="alternate" hreflang="tr" href="https://hasandemirbag.com.tr/">'),
    (">CV'yi indir<", '>Download CV<'),
    ('>İletişime geç<', '>Get in touch<'),
    ('aria-label="Haritadaki projeler"', 'aria-label="Projects on the map"'),
    ('aria-label="Bölümler"', 'aria-label="Sections"'),
    ('aria-label="Başa dön"', 'aria-label="Back to top"'),
    ('href="#harita">Başa dön <span', 'href="#harita">Back to top <span'),
    ('<li><a href="#kunye">Künye</a></li>', '<li><a href="#kunye">Dossier</a></li>'),
    ('<li><a href="#harekat">Operasyonlar</a></li>', '<li><a href="#harekat">Operations</a></li>'),
    ('<span class="nav-long">Görev çizelgesi</span><span class="nav-short">Çizelge</span>', '<span class="nav-long">Service log</span><span class="nav-short">Log</span>'),
    ('<li><a href="#techizat">Teçhizat</a></li>', '<li><a href="#techizat">Kit</a></li>'),
    ('<li><a href="#irtibat">İrtibat</a></li>', '<li><a href="#irtibat">Contact</a></li>'),
    ('<a class="status__lang" href="en/" hreflang="en" lang="en">EN</a>', '<a class="status__lang" href="../" hreflang="tr" lang="tr">TR</a>'),
    # dossier
    ('<h2 id="kunye-h" class="h2">Künye</h2>', '<h2 id="kunye-h" class="h2">Dossier</h2>'),
    ('<dt>Ad soyad</dt>', '<dt>Name</dt>'),
    ("alt=\"Hasan Hüseyin Demirbağ'ın portresi\"", 'alt="Portrait of Hasan Hüseyin Demirbağ"'),
    ('<dt>Görev</dt><dd>Full Stack Developer: web, mobil, bilgisayarlı görü</dd>', '<dt>Role</dt><dd>Full Stack Developer: web, mobile, computer vision</dd>'),
    ("<dt>Eğitim</dt><dd>Fırat Üniversitesi, Yazılım Mühendisliği (lisans)<small>2023'ten beri, beklenen mezuniyet 2027, GNO 3,07 / 4,00</small>",
     '<dt>Education</dt><dd>Fırat University, Software Engineering (BSc)<small>Since 2023, expected graduation 2027, GPA 3.07 / 4.00</small>'),
    ('<dt>Eğitim</dt><dd>Milli Savunma Üniversitesi, İngilizce hazırlık<small>2021–2022</small>',
     '<dt>Education</dt><dd>National Defence University, English preparatory year<small>2021–2022</small>'),
    ('<dt>Diller</dt><dd>Türkçe (ana dil), İngilizce (B1)</dd>', '<dt>Languages</dt><dd>Turkish (native), English (B1)</dd>'),
    ('<dt>Durum</dt><dd class="ok"><span class="pip"></span>Proje ve iş tekliflerine açık</dd>', '<dt>Status</dt><dd class="ok"><span class="pip"></span>Open to projects and job offers</dd>'),
    # operations
    ('<h2 id="ops-h" class="h2 ops__title">Operasyonlar</h2>', '<h2 id="ops-h" class="h2 ops__title">Operations</h2>'),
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
    ('10 gerçek maçta sınandı', 'Tested on 10 real matches'),
    ('Halı sahaların zaten taktığı köşe kameralarından, oyunculara hiçbir cihaz takmadan maç istatistiği çıkarıyoruz: kim kimdir, kaç kilometre koştu, en yüksek hızı ne, sahanın neresinde oynadı.',
     'We turn the corner cameras pitches already have into match statistics, with no device on the players: who is who, how far they ran, their top speed, where on the pitch they played.'),
    ('Next.js, React ve TypeScript ile web prototipini geliştirdim: iş kuyruğu, mini harita ve istatistikler. Sonuçları doğrulamak için etiketleme araçları yazdım. Etiketsiz videodan kendi verimizi üretip YOLOv8 top ve DINOv2 kişi tanıma modellerini eğittim.',
     'I built the web prototype with Next.js, React and TypeScript: job queue, mini map and statistics. I wrote labelling tools to verify the results. I generated our own data from unlabelled video and trained the YOLOv8 ball model and the DINOv2 person re-identification model.'),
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
    ('YOLO26n, test mAP@0.5 değeri 0,563',
     'YOLO26n, test mAP@0.5 of 0.563'),
    ('Araç içinden telefonla çekilen videolarda çatlak ve çukurları YOLO ile bulan, haritaya işleyen bir sistem geliştiriyorum. Bakım ekipleri için hazırladığım web panelinde hasarlar türüne ve şiddetine göre süzülebiliyor. Sürücüyü hasara yaklaşırken uyaracak React Native uygulaması sıradaki aşamalardan.',
     'I am building a system that finds cracks and potholes with YOLO in videos shot on a phone inside a car, and puts them on a map. The web panel I am building for maintenance crews can filter the damage by type and severity. The React Native app that will warn drivers as they approach damage is one of the next stages.'),
    ("Dört hasar sınıfı için 35.984 görüntülük RDD2022 alt kümesinde üç YOLO modelini eğitip karşılaştırdım. En iyi sonucu, en az parametreli olan YOLO26n verdi: test görüntülerinde mAP@0.5 değeri 0,563. Elazığ'da sekiz video çektim, seçtiğim 99 kareyi etiketledim.",
     'I trained and compared three YOLO models on a 35,984-image subset of RDD2022 covering four damage classes. YOLO26n, the one with the fewest parameters, came out best, with an mAP@0.5 of 0.563 on the test images. I also shot eight videos in Elazığ and labelled 99 frames picked from them.'),
    ("Aynı hasar her karede yeniden sayılmasın diye ByteTrack ile takip ediliyor. FastAPI ve PostGIS backend'inin ilk sürümü hazır. Elazığ'daki ön denemede model çatlakları buldu ama kilit parke yollarda yanıldı; sırada yerel görüntülerle iyileştirme ve saha testleri var.",
     'ByteTrack follows each damage across frames so it is not counted again in every one. The first version of the FastAPI and PostGIS backend is ready. In a first trial in Elazığ the model found cracks but made mistakes on interlocking paving; next come fine-tuning on local images and field tests.'),
    ('alt="RoadWatch web panelinde Elazığ haritası, hasar türü ve şiddet filtreleri"',
     'alt="Map of Elazığ in the RoadWatch web panel, with damage type and severity filters"'),
    ('Web paneli: hasarlar türüne ve şiddetine göre haritada. Kayıtlar örnek veri.',
     'Web panel: damage on the map by type and severity. The records are sample data.'),
    ('alt="Modelin Elazığ yollarında bulduğu boyuna ve timsah sırtı çatlaklar"',
     'alt="Longitudinal and alligator cracks the model found on roads in Elazığ"'),
    ("YOLO26n'in Elazığ videolarında doğru bulduğu çatlaklar.",
     'Cracks YOLO26n found correctly in the Elazığ videos.'),
    ('alt="Elazığ karelerinde elle denetlenmiş çatlak ve çukur etiketleri"',
     'alt="Hand-checked crack and pothole labels on frames from Elazığ"'),
    ('Etiketlediğim Elazığ karelerinden örnekler.',
     'Samples from the Elazığ frames I labelled.'),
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
    ('Godot 4, mobil uyumlu', 'Godot 4, mobile-ready'),
    ("5 vaka", '5 cases'),
    ('>Kaynak kodu<', '>Source code<'),
    ('Büroda dosya açılıyor, olay yerinde deliller toplanıyor, sorgu odasında doğru delili doğru anda gösterip şüpheliyi itirafa götürüyorsun. Şüphelinin stres ve nabız değeri yüz animasyonuna ve duruşuna yansıyor.',
     "A case opens at the bureau, you collect evidence at the scene, and in the interrogation room you show the right evidence at the right moment to bring the suspect to a confession. The suspect's stress and pulse show in their facial animation and posture."),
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
    ("<h3>Veri analizi stajyeri, Narveri Eğitim Bilişim</h3><p>176 000'den fazla makalenin verisini ayıklayıp akademik arama sistemini büyük ölçüde bağımsız geliştirdim: veriyi temizlemekten sonuçları sıralamaya kadar.</p>",
     '<h3>Data analysis intern, Narveri Eğitim Bilişim</h3><p>Extracted data from more than 176,000 papers and built an academic search system largely on my own, from cleaning the data to ranking the results.</p>'),
    # kit
    ('<h2 id="kit-h" class="h2">Teçhizat</h2>', '<h2 id="kit-h" class="h2">Kit</h2>'),
    ('Gerçek projelerde kullandığım araçlar. Listede olup da bir projede iş görmemiş bir şey yok.', 'Tools I have used on real projects. Nothing on this list is here without a project behind it.'),
    ('<dt>Diller</dt><dd>JavaScript', '<dt>Languages</dt><dd>JavaScript'),
    ('<dt>Mobil</dt>', '<dt>Mobile</dt>'),
    ('<dt>Web ve backend</dt>', '<dt>Web and backend</dt>'),
    ('<dt>Yapay zeka</dt><dd>Görüntü işleme, LLM entegrasyonu, RAG</dd>',
     '<dt>AI</dt><dd>Computer vision, LLM integration, RAG</dd>'),
    ('<dt>Oyun</dt>', '<dt>Games</dt>'),
    ('<dt>Araçlar</dt>', '<dt>Tools</dt>'),
    # contact
    ('<h2 id="radio-h" class="radio__h">Telsiz açık.</h2>', '<h2 id="radio-h" class="radio__h">Channel open.</h2>'),
    ('Proje ve iş teklifleri için yazabilirsiniz. Genellikle aynı gün dönüş yapıyorum.', 'Feel free to get in touch about projects or job opportunities. I usually reply the same day.'),
    ('>CV (PDF)<', '>CV (PDF, Turkish)<'),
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
