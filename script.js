// --- إدارة البيانات (حفظ، تعديل، حذف) ---
function saveManga() {
    const id = document.getElementById('edit-id').value;
    let library = JSON.parse(localStorage.getItem('myLibrary')) || [];

    const chapTitle = document.getElementById('chap-title').value;
    const chapPages = document.getElementById('chap-pages').value;

    let chapters = [];
    if(id) {
        const existing = library.find(m => m.id == id);
        chapters = existing.chapters || [];
    }

    if(chapTitle && chapPages) {
        chapters.push({ title: chapTitle, pages: chapPages.split(',') });
    }

    const manga = {
        id: id ? parseInt(id) : Date.now(),
        title: document.getElementById('title').value,
        cover: document.getElementById('cover').value,
        banner: document.getElementById('banner').value,
        desc: document.getElementById('desc').value,
        chars: document.getElementById('chars').value,
        chapters: chapters
    };

    if(id) {
        const index = library.findIndex(m => m.id == id);
        library[index] = manga;
    } else {
        library.push(manga);
    }

    localStorage.setItem('myLibrary', JSON.stringify(library));
    alert("تم الحفظ!");
    location.reload();
}

function displayAdminList() {
    const library = JSON.parse(localStorage.getItem('myLibrary')) || [];
    const list = document.getElementById('admin-list');
    list.innerHTML = library.map(m => `
        <div class="admin-item">
            <span>${m.title}</span>
            <div>
                <button onclick="editManga(${m.id})" style="background:#2ecc71; color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">تعديل</button>
                <button onclick="deleteManga(${m.id})" style="background:var(--accent); color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer; margin-right:5px;">حذف</button>
            </div>
        </div>
    `).join('');
}

function editManga(id) {
    const library = JSON.parse(localStorage.getItem('myLibrary')) || [];
    const m = library.find(i => i.id == id);
    document.getElementById('edit-id').value = m.id;
    document.getElementById('title').value = m.title;
    document.getElementById('cover').value = m.cover;
    document.getElementById('banner').value = m.banner;
    document.getElementById('desc').value = m.desc;
    document.getElementById('chars').value = m.chars;
    document.getElementById('form-title').innerText = "تعديل: " + m.title;
    window.scrollTo({top: 0, behavior: 'smooth'});
}

function deleteManga(id) {
    if(confirm("حذف العمل نهائياً؟")) {
        let library = JSON.parse(localStorage.getItem('myLibrary')) || [];
        library = library.filter(m => m.id !== id);
        localStorage.setItem('myLibrary', JSON.stringify(library));
        displayAdminList();
    }
}

// --- البحث والعرض ---
function searchManga() {
    const term = document.getElementById('mainSearch').value.toLowerCase();
    const library = JSON.parse(localStorage.getItem('myLibrary')) || [];
    const filtered = library.filter(m => m.title.toLowerCase().includes(term));
    renderGrid(filtered);
}

function displayManga() {
    const library = JSON.parse(localStorage.getItem('myLibrary')) || [];
    renderGrid(library);
}

function renderGrid(data) {
    const grid = document.getElementById('manga-grid');
    grid.innerHTML = data.map(m => `
        <div class="card" onclick="location.href='reader.html?id=${m.id}'">
            <img src="${m.cover}">
            <h3>${m.title}</h3>
        </div>
    `).join('');
}

// --- صفحة القراءة وتفاصيل الشخصيات ---
function runReader() {
    const id = new URLSearchParams(window.location.search).get('id');
    const library = JSON.parse(localStorage.getItem('myLibrary')) || [];
    const m = library.find(item => item.id == id);

    if(m) {
        let charHTML = m.chars.split('\n').map(line => {
            const [name, img, gender, bio] = line.split('|');
            if(!name) return "";
            return `
                <div class="char-card" onclick="openCharModal('${name}','${gender}','${bio}')">
                    <img src="${img}">
                    <p>${name}</p>
                </div>`;
        }).join('');

        let chaptersHTML = (m.chapters || []).map((ch, idx) => `
            <div class="chapter-btn" onclick="viewChapter(${m.id}, ${idx})">${ch.title}</div>
        `).join('');

        document.getElementById('content').innerHTML = `
            <div class="banner" style="background-image:url(${m.banner})"></div>
            <div class="info-header">
                <div class="side-cover"><img src="${m.cover}"></div>
                <div class="main-details">
                    <h1>${m.title}</h1>
                    <p class="desc">${m.desc}</p>
                    <button onclick="document.getElementById('ch-sec').scrollIntoView({behavior:'smooth'})" style="background:var(--accent); color:white; border:none; padding:10px 20px; border-radius:5px; cursor:pointer;">ابدأ القراءة</button>
                </div>
            </div>
            <h3 style="padding:0 5%; margin-top:30px;">الشخصيات:</h3>
            <div class="char-list">${charHTML || "لا توجد شخصيات مضافة."}</div>
            <h3 id="ch-sec" style="padding:0 5%">الفصول المتاحة:</h3>
            <div class="chapters-container">${chaptersHTML || "قريباً..."}</div>
            <div id="viewer" style="margin-top:30px"></div>
        `;
    }
}

function openCharModal(name, gender, bio) {
    const modal = document.getElementById('charModal');
    document.getElementById('modal-body').innerHTML = `
        <h2>${name}</h2>
        <p style="color:var(--accent); font-weight:bold;">الجنس: ${gender || 'غير معروف'}</p>
        <p style="text-align:right;">${bio || 'لا يوجد وصف متاح.'}</p>
        <button onclick="document.getElementById('charModal').style.display='none'" style="background:var(--accent); color:white; border:none; padding:10px; width:100%; border-radius:5px; cursor:pointer; margin-top:15px;">إغلاق</button>
    `;
    modal.style.display = 'flex';
}

function viewChapter(mangaId, chapIdx) {
    const library = JSON.parse(localStorage.getItem('myLibrary')) || [];
    const m = library.find(item => item.id == mangaId);
    const chapter = m.chapters[chapIdx];
    const viewer = document.getElementById('viewer');
    viewer.innerHTML = chapter.pages.map(p => `<img src="${p.trim()}" style="width:100%; max-width:800px; display:block; margin:0 auto;">`).join('');
    viewer.scrollIntoView({behavior: 'smooth'});
}

function filterChars() {
    const term = document.getElementById('char-search').value.toLowerCase();
    const charsTxt = document.getElementById('chars').value;
    if(term.length > 2 && charsTxt.toLowerCase().includes(term)) {
        alert("تم العثور على الشخصية في القائمة، يمكنك تعديلها يدوياً الآن.");
    }
}