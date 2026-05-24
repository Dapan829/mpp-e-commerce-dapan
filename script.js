// --- STATE & DATA PRODUK DINAMIS ---
let cart = [];
let lastPage = 'home';

// DATA PRODUK (BISA DITAMBAH HINGGA 12 ATAU LEBIH, GAMBAR TIDAK ERROR) */
const products = [
    {id: 1, name: "Poco X8 PRO 12/512", price: 6099000, img: "Poco x8 Pro.jpg"},
    {id: 2, name: "Sneakers Putih Keren", price: 220000, img: "Sneakers putih.jpg"},
    {id: 3, name: "Jam Digital Led", price: 990000, img: "Jam Digital.jpg"},
    {id: 4, name: "Keyboard Gaming RGB", price: 255000, img: 'Keyboard Gaming.jpg'},
    {id: 5, name: "Kursi Gaming  Murah", price: 1500000, img: "kursi gaming.jpg"},
    {id: 6, name: "Headphone Gaming RGB", price: 450000, img: "Headphone.jpg"},
    {id: 7, name: "Mouse Gaming Wired",price: 1149000, img: "mouse gaming.jpg"},
    {id: 8, name: "Acer Nitro v16", price: 18400000, img: "laptop gaming.jpg"},
    {id: 9, name: "Meja 120cmx60cmx75cm", price: 629000, img: "meja 120x60.jpg"},
    {id: 10, name: "Botol Minum Torch", price: 185000, img: "Botol minum.jpg"},
    {id: 11, name: "Monitor 24 inch", price: 2400000, img: "Monitor.jpg"},
    {id: 12, name: "Sepatu Running Xpreme", price: 176000, img: "Sepatu Running.jpg"}
];
let currentProduct = null;

// --- INISIALISASI (LOAD DATA SAAT BUKA) ---
window.onload = function() {
    loadProducts(); // Render Produk
    loadUserData(); // Load Email tersimpan
};

// --- FUNGSI RENDER PRODUK (MENJAGA ERROR JARANG BERJAUH) ---
function loadProducts() {
    const container = document.getElementById('product-list-container');
    let html = '';
    
    products.forEach(product => {
        html += `
        <div class="col-6 col-responsive-6">
            <div class="product-card" onclick="openProduct(${product.id})">
                <img src="${product.img}" class="prod-img" alt="${product.name}">
                <div class="p-2">
                    <div class="small fw-bold text-truncate" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${product.name}</div>
                    <div class="text-success fw-bold">${formatRupiah(product.price)}</div>
                </div>
            </div>
        </div>`;
    });
    
    container.innerHTML = html;
}

// --- NAVIGASI UTAMA ---
function navTo(sectionId) {
    const activeSection = document.querySelector('.app-section.active');
    if (activeSection && sectionId !== 'chat') {
        lastPage = activeSection.id.replace('section-', '');
    }

    document.querySelectorAll('.app-section').forEach(el => {
        el.classList.remove('active');
        el.classList.add('d-none');
        el.classList.remove('d-block');
    });

    const target = document.getElementById('section-' + sectionId);
    target.classList.add('active');
    target.classList.remove('d-none');
    if(sectionId === 'chat') target.classList.add('d-block'); 
    
    // Update Active State untuk Mobile Bottom Nav
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    const mapMobile = {'home': 'btn-home', 'notification': 'btn-notif', 'cart': 'btn-cart', 'account': 'btn-account'};
    if (mapMobile[sectionId]) document.getElementById(mapMobile[sectionId]).classList.add('active');

    // Update Active State untuk Desktop Header Nav
    document.querySelectorAll('.desktop-link').forEach(link => link.classList.remove('active'));
    const mapDesktop = {'home': 'link-home', 'notification': 'link-notif', 'cart': 'link-cart', 'account': 'link-account'};
    if (mapDesktop[sectionId]) document.getElementById(mapDesktop[sectionId]).classList.add('active');

    const header = document.getElementById('main-header');
    if (sectionId === 'chat' || sectionId === 'product' || sectionId === 'settings' || sectionId === 'edit-profile' || sectionId === 'privacy') {
        header.style.display = 'none';
    } else {
        header.style.display = 'flex';
    }
    
    window.scrollTo(0,0);
}

// --- FITUR SCAN PAY (KAMERA ASLI) ---
let videoStream = null;

function startScan() {
    // Minta izin kamera
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
    .then(function(stream) {
        videoStream = stream;
        const video = document.getElementById('scan-video');
        video.srcObject = stream;
        video.play();
        document.getElementById('scan-overlay').style.display = 'flex';
    })
    .catch(function(err) {
        console.error("Camera Error: ", err);
        showToast("Tidak dapat mengakses kamera");
    });
}

function stopScan() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    document.getElementById('scan-overlay').style.display = 'none';
}

// --- FITUR CHAT ---
function openChatSeller() {
    openChat("Toko Penjual", 'product');
}

function openCSChat() {
    openChat("Customer Service", 'help');
}

function openChat(partnerName, returnToPage = 'product') {
    lastPage = returnToPage; 
    document.getElementById('chat-partner-name').innerText = partnerName;
    
    const history = document.getElementById('chat-history');
    if(partnerName === "Customer Service") {
        history.innerHTML = '<div class="clearfix"><div class="chat-bubble bubble-in">Halo! Selamat datang di Customer Service. Ada yang bisa kami bantu?</div></div>';
    } else {
        history.innerHTML = '<div class="clearfix"><div class="chat-bubble bubble-in">Halo kak, barang ini ready?</div></div>';
    }
    navTo('chat');
}

function openChatFromNotif() {
    openChat("Toko Penjual", 'notification');
}

function closeChat() {
    navTo(lastPage);
}

function sendChat() {
    const input = document.getElementById('chat-input-field');
    const msg = input.value;
    if (msg.trim() === "") return;
    const history = document.getElementById('chat-history');
    history.innerHTML += `<div class="clearfix"><div class="chat-bubble bubble-out">${msg}</div></div>`;
    input.value = "";
    history.scrollTop = history.scrollHeight;
    
    setTimeout(() => {
        history.innerHTML += `<div class="clearfix"><div class="chat-bubble bubble-in">Oke kak, kami akan bantu prosesnya.</div></div>`;
        history.scrollTop = history.scrollHeight;
    }, 1000);
}

// --- PRODUK & KERANJANG ---
function openProduct(id) {
    currentProduct = products.find(p => p.id === id);
    document.getElementById('detail-img').src = currentProduct.img;
    document.getElementById('detail-title').innerText = currentProduct.name;
    document.getElementById('detail-price').innerText = formatRupiah(currentProduct.price);
    navTo('product');
}

function addToCartFromDetail() {
    if (currentProduct) {
        cart.push(currentProduct);
        updateCartUI();
        showToast("Masuk Keranjang");
    }
}

function buyNowFromDetail() {
    addToCartFromDetail();
    navTo('checkout');
}

function updateCartUI() {
    const count = cart.length;
    document.getElementById('nav-cart-badge-mobile').innerText = count;
    document.getElementById('nav-cart-badge-mobile').style.display = count > 0 ? 'block' : 'none';
    document.getElementById('nav-cart-badge').innerText = count;
    document.getElementById('nav-cart-badge').style.display = count > 0 ? 'block' : 'none';
    
    document.getElementById('cart-count-checkout').innerText = count;

    const container = document.getElementById('cart-items-container');
    const summary = document.getElementById('cart-summary');
    const totalEl = document.getElementById('cart-total');
    
    if (count === 0) {
        container.innerHTML = '<div class="text-center text-muted py-5">Kosong</div>';
        summary.classList.add('d-none');
    } else {
        let html = '';
        let total = 0;
        cart.forEach((item, index) => {
            total += item.price;
            html += `<div class="bg-white p-2 rounded-3 shadow-sm mb-2 d-flex align-items-center">
                <img src="${item.img}" style="width:50px; height:50px; object-fit:cover; border-radius:5px;">
                <div class="ms-2 flex-grow-1"><div class="small fw-bold">${item.name}</div><div class="text-success small fw-bold">${formatRupiah(item.price)}</div></div>
                <button class="btn btn-sm btn-outline-danger rounded-circle" onclick="removeFromCart(${index})"><i class="fas fa-trash"></i></button>
            </div>`;
        });
        container.innerHTML = html;
        summary.classList.remove('d-none');
        totalEl.innerText = formatRupiah(total);
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function processCheckout() {
    showToast("Pesanan Berhasil!");
    cart = [];
    updateCartUI();
    navTo('home');
}

// --- FITUR PROFIL, EMAIL, & AFILIAS ---

// Load data user saat dibuka
function loadUserData() {
    const savedEmail = localStorage.getItem('userEmail');
    const savedName = localStorage.getItem('userName');
    
    if(savedEmail) {
        // Update tampilan email di halaman Akun
        const emailView = document.getElementById('display-email-view');
        if(emailView) emailView.innerText = savedEmail;
        
        // Update tampilan email di halaman Program
        const progEmailView = document.getElementById('program-email-view');
        if(progEmailView) progEmailView.innerText = savedEmail;
        
        // Update nilai input Edit Profil
        const emailInput = document.getElementById('edit-email');
        if(emailInput) emailInput.value = savedEmail;
    }
    
    if(savedName) {
        const nameView = document.getElementById('display-name');
        if(nameView) nameView.innerText = savedName;
        
        const nameInput = document.getElementById('edit-name');
        if(nameInput) nameInput.value = savedName;
    }
}

function saveProfile() {
    const newName = document.getElementById('edit-name').value;
    const newEmail = document.getElementById('edit-email').value;
    
    if (newName.trim() === "" || newEmail.trim() === "") {
        showToast("Nama dan Email tidak boleh kosong!");
        return;
    }

    // 1. Tampilkan Nama Baru di Akun
    document.getElementById('display-name').innerText = newName;
    
    // 2. Tampilkan Email Baru di Akun & Program
    document.getElementById('display-email-view').innerText = newEmail;
    document.getElementById('program-email-view').innerText = newEmail;

    // 3. Simpan ke LocalStorage (Agar tetap)
    localStorage.setItem('userName', newName);
    localStorage.setItem('userEmail', newEmail);

    showToast("Profil Berhasil Diperbarui!");
    navTo('settings');
}

function changePassword() {
    const oldPass = document.getElementById('old-pass').value;
    const newPass = document.getElementById('new-pass').value;
    const confirmPass = document.getElementById('confirm-pass').value;

    if (!oldPass || !newPass || !confirmPass) {
        showToast("Semua kolom password harus diisi!");
        return;
    }
    if (newPass !== confirmPass) {
        showToast("Password baru tidak cocok dengan konfirmasi!");
        return;
    }

    showToast("Password Berhasil Diubah!");
    document.getElementById('old-pass').value = "";
    document.getElementById('new-pass').value = "";
    document.getElementById('confirm-pass').value = "";
    
    navTo('settings');
}

function doLogout() {
    if(confirm("Apakah Anda yakin ingin keluar?")) {
        showToast("Berhasil Keluar!");
        cart = [];
        updateCartUI();
        navTo('home');
    }
}

// --- UTILS ---
function showToast(msg) {
    const t = document.getElementById('toast-msg');
    t.innerText = msg; t.style.display = 'block';
    setTimeout(() => { t.style.display = 'none'; }, 2000);
}
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(angka);
}