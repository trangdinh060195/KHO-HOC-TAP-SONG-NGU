import './portal.css';

const app = document.querySelector<HTMLDivElement>('#app')!;

const teachers = {
  grade2: { name: 'Cô Đinh Thị Thuỳ Trang', grade: 'KHỐI LỚP 2', subject: 'Toán 2 · Tiếng Việt 2 · English', tone: 'blue' },
  grade3: { name: 'Cô Tán Thị Diệp', grade: 'KHỐI LỚP 3', subject: 'Toán 3 · Tiếng Việt 3 · English', tone: 'orange' },
};

function renderHome() {
  app.innerHTML = `
    <div class="site-shell">
      <header class="topbar"><div class="brand-mark">✦</div><div><div class="brand-title">KHO HỌC TẬP SONG NGỮ</div><div class="brand-sub">BILINGUAL LEARNING HUB</div></div><div class="top-spacer"></div><span class="top-pill">TOÁN · TIẾNG VIỆT · ENGLISH</span></header>
      <main class="landing">
        <section class="hero">
          <div class="eyebrow">KHÔNG GIAN HỌC TẬP TRỰC TUYẾN</div>
          <h1>Cùng học, cùng khám phá! <span>🌱</span></h1>
          <p>Một mái nhà học tập song ngữ dành cho học sinh khối 2 và khối 3. Chọn lớp để bắt đầu hành trình chinh phục kiến thức nhé!</p>
          <div class="hero-tags"><span>✧ Học vui mỗi ngày</span><span>✧ Luyện tập song ngữ</span><span>✧ Tự tin vươn xa</span></div>
        </section>
        <section class="choose"><div class="section-heading"><div><div class="eyebrow">CHỌN KHÔNG GIAN HỌC TẬP</div><h2>Em học khối lớp nào?</h2></div><div class="section-note">Choose your grade</div></div>
          <div class="grade-grid">
            <button class="grade-card blue" data-grade="grade2"><div class="card-art art-blue"><span class="art-book">📘</span><span class="art-pencil">✏️</span><span class="art-star">⭐</span></div><div class="card-content"><div class="grade-label">KHỐI LỚP 2 <span>GRADE 2</span></div><h3>Khám phá tri thức lớp 2</h3><p>Toán học · Tiếng Việt · Tiếng Anh · Trò chơi · Luyện đề</p><div class="teacher-line"><div class="teacher-avatar">T</div><div><small>GIÁO VIÊN PHỤ TRÁCH</small><strong>${teachers.grade2.name}</strong></div></div><div class="enter-row"><span>Vào học lớp 2</span><b>→</b></div></div></button>
            <button class="grade-card orange" data-grade="grade3"><div class="card-art art-orange"><span class="art-book">📚</span><span class="art-pencil">🖍️</span><span class="art-star">✨</span></div><div class="card-content"><div class="grade-label">KHỐI LỚP 3 <span>GRADE 3</span></div><h3>Chinh phục tri thức lớp 3</h3><p>Toán học · Tiếng Việt · Tiếng Anh · Trò chơi · Ngân hàng đề</p><div class="teacher-line"><div class="teacher-avatar">D</div><div><small>GIÁO VIÊN PHỤ TRÁCH</small><strong>${teachers.grade3.name}</strong></div></div><div class="enter-row"><span>Vào học lớp 3</span><b>→</b></div></div></button>
          </div>
        </section>
        <section class="features"><div><span>📖</span><strong>Học tập song ngữ</strong><small>Vietnamese – English</small></div><div><span>🎮</span><strong>Học qua trò chơi</strong><small>Learn by playing</small></div><div><span>🏆</span><strong>Luyện tập & kiểm tra</strong><small>Practice & assessment</small></div><div><span>👩‍🏫</span><strong>Đồng hành cùng giáo viên</strong><small>Teacher support</small></div></section>
      </main>
      <footer class="site-footer"><strong>KHO HỌC TẬP SONG NGỮ</strong><span>HỌC VUI MỖI NGÀY – TỰ TIN VƯƠN XA</span><small>© ${new Date().getFullYear()} · Không gian học tập dành cho khối 2 và khối 3</small></footer>
    </div>`;
  app.querySelectorAll<HTMLButtonElement>('[data-grade]').forEach((button) => button.addEventListener('click', () => openGrade(button.dataset.grade as 'grade2' | 'grade3')));
}

function openGrade(grade: 'grade2' | 'grade3') {
  const info = teachers[grade];
  app.innerHTML = `
    <div class="learning-shell">
      <header class="learning-top"><button class="back-home" id="back-home">← <span>Trang chủ chung</span></button><div class="learning-brand"><strong>KHO HỌC TẬP SONG NGỮ</strong><small>${info.grade} · ${info.name}</small></div><button class="switch-grade" id="switch-grade">Đổi khối lớp</button></header>
      <div class="frame-wrap"><iframe title="${info.grade} – ${info.name}" src="/${grade}/index.html" allow="clipboard-read; clipboard-write; microphone; camera; fullscreen; autoplay" loading="eager"></iframe></div>
    </div>`;
  document.querySelector('#back-home')?.addEventListener('click', renderHome);
  document.querySelector('#switch-grade')?.addEventListener('click', renderHome);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

renderHome();
