//class sản phẩm
class Product {
    constructor(id, name, price, image, category, hot, description) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.image = image;
        this.category = category;
        this.hot = hot;
        this.description = description;
    }
  render() {
    return `
        <div class="product">
            <img src="${this.image}">
            <a href="detail.html?id=${this.id}"><h4>${this.name}</h4></a>
            <p>Giá : ${this.price} đ </p>
            <div class="product-buttons">
                <button class="btn-buy-now" data-id="${this.id}">Mua ngay</button>
                <button class="btn-add-cart" data-id="${this.id}">Thêm vào giỏ</button>
            </div>
        </div>
    `;
}

    renderDetail() {
        return `
                        <div class="product-detail">
                            <img src="${this.image}">
                            <div class="product-info">
                                <h2>${this.name}</h2>
                                <p>Giá : ${this.price} đ </p>
                                <p>Danh mục : ${this.category}</p>
                                <p>Mô tả : ${this.description}</p>
                                <button id="addCartBtn" productId="${this.id}">Thêm vào giỏ hàng</button>
                            </div>
                        </div>
        `
    }


}
//show trang chủ
const productHot = document.getElementById('product-hot');
const productLaptop = document.getElementById('product-laptop');
const productDienThoai = document.getElementById('product-dienthoai');
if (productHot) {
    fetch('http://localhost:3000/products')
        .then(response => response.json())
        .then(data => {
            console.log(data);
            const dataHot = data.filter(p => p.hot == true);
            const dataLaptop = data.filter(p => p.category === "laptop");
            const dataPhone = data.filter(p => p.category === "điện thoại");
            //Show sản phẩm nổi bật
            renderProduct(dataHot, productHot)
            //show sản phẩm laptop
            renderProduct(dataLaptop, productLaptop)
            //show sản phẩm điện thoại
            renderProduct(dataPhone, productDienThoai);
        });
}
//Show trang sản phẩm
const productAll = document.getElementById('all-product');
const searchInput = document.getElementById('search-input');
const sortPrice = document.getElementById('sort-price');
let allProductsData = [];
if (productAll) {
    fetch('http://localhost:3000/products')
        .then(response => response.json())
        .then(data => {
            console.log(data);
            renderProduct(data, productAll);
            allProductsData = data;
        });
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const keyword = e.target.value.toLowerCase();
            const filteredProducts = allProductsData.filter(
                p => p.name.toLowerCase().includes(keyword));
            renderProduct(filteredProducts, productAll);
        })
    }
    if (sortPrice) {
        sortPrice.addEventListener('change', (e) => {
            // alert(e.target.value);
            if (e.target.value === "asc") {
                allProductsData.sort((a, b) => a.price - b.price);
            } else if (e.target.value === 'desc') {
                allProductsData.sort((a, b) => b.price - a.price);
            }
            renderProduct(allProductsData, productAll);
        })
    }
}

const renderProduct = (array, theDiv) => {
    let html = "";
    array.forEach((item) => {
        const product = new Product(
            item.id,
            item.name,
            item.price,
            item.image,
            item.category,
            item.hot,
            item.description
        )
        html += product.render();
    })
    theDiv.innerHTML = html;
}

//Show chi tiết sản phẩm
const productDetailDiv = document.getElementById('product-detail');
if (productDetailDiv) {
    //lấy id từ url
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    console.log(id);
    fetch(`http://localhost:3000/products/${id}`)
        .then(response => response.json())
        .then(item => {
            console.log(item);
            const product = new Product(
                item.id,
                item.name,
                item.price,
                item.image,
                item.category,
                item.hot,
                item.description
            )
            productDetailDiv.innerHTML = product.renderDetail();
        });
}

//Class cart
class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('cart')) || [];
    }
    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            // Thêm toàn bộ thông tin sản phẩm và thêm quantity
            this.items.push({
                ...product,  // Lưu hết tất cả thuộc tính của sản phẩm
                quantity: 1
            });
        }
        // Lưu vào localStorage sau khi thêm
        localStorage.setItem('cart', JSON.stringify(this.items));
    }
    getTotal() {
        return this.items.reduce((total, item) => total + item.product.price * item.quantity, 0);
    }
    //render dưới dạng table
    render() {
        let html = `
            <h3>Giỏ hàng</h3>
            <table>
                <tr>
                    <th>Sản phẩm</th>
                    <th>Số lượng</th>
                    <th>Thành tiền</th>
                </tr>
        `;
        this.items.forEach(item => {
            html += `
                <tr>
                    <td>${item.product.name}</td>
                    <td>${item.quantity}</td>
                    <td>${item.product.price * item.quantity} đ</td>
                </tr>
            `;
        });
        html += '</table>';
        return html;
    }
}

//Tạo giỏ hàng
const cart = new Cart();

//Thêm sự kiện cho nút thêm vào giỏ hàng
document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'addCartBtn') {
        const productId = e.target.getAttribute('productId');
        fetch(`http://localhost:3000/products/${productId}`)
            .then(response => response.json())
            .then(item => {
                const product = new Product(
                    item.id,
                    item.name,
                    item.price,
                    item.image,
                    item.category,
                    item.hot,
                    item.description
                );
                cart.addItem(product);
                console.log(cart.items);
                // Cập nhật số lượng trên liên kết trên menu giỏ hàng header
                const cartLink = document.querySelector('header nav a[href="cart.html"]');
                if (cartLink) {
                    cartLink.textContent = `Giỏ hàng (${cart.items.length})`;
                }
            });
    }
});
// Sự kiện cho nút "Mua ngay" — thêm sản phẩm vào giỏ rồi chuyển sang cart.html
document.addEventListener('click', function (e) {
  if (e.target && e.target.classList.contains('btn-buy-now')) {
    const productId = e.target.getAttribute('data-id');

    // Lấy thông tin sản phẩm theo ID
    fetch(`http://localhost:3000/products/${productId}`)
      .then(response => response.json())
      .then(item => {
        const product = new Product(
          item.id,
          item.name,
          item.price,
          item.image,
          item.category,
          item.hot,
          item.description
        );

        // Lấy giỏ hàng hiện có
        let cart = JSON.parse(localStorage.getItem('cart')) || [];

        // Kiểm tra sản phẩm đã có chưa
        const existingItem = cart.find(p => p.id === product.id);
        if (existingItem) {
          existingItem.quantity += 1;
        } else {
          cart.push({ ...product, quantity: 1 });
        }

        // Lưu giỏ hàng
        localStorage.setItem('cart', JSON.stringify(cart));

        // ⚠️ Chuyển sang trang cart.html (chứ không phải giohang.html)
        window.location.href = 'cart.html';
      });
  }
});







//Tự tạo ra render và header gắn vào tất cả các trang

const headerHTML = `
    <div class="container1">
        <header>
            <div class="left">
                <img src="img/logo (1).webp" alt="TRBONK STORE" class="logo">
                <span class="store-name">TRBONK STORE</span>
            </div>
        
            <div class="search-bar">
                <input type="text" placeholder="Tìm kiếm sản phẩm...">
        <a href="cart.html" class="cart-icon" id="cart-icon">
          <i class="fas fa-shopping-cart"></i>
          <span class="cart-count">0</span>
        </a>

            </div>
        
            <div class="right">
                <nav>Hotline: <a href="tel:0344198377">0344.198.377</a></nav>
                <ul>
                    <li><a href="dangkihtml.html">Đăng Kí</a></li>
                    <li><a href="dangnhaphtmkl.html">Đăng Nhập</a></li>
                    <li><a href="contact.html">Liên Hệ</a></li>
                    <li><a href="admin.html">ADMIN</a></li>
                </ul>
            </div>
        </header>
        
        
    
        <section class="banner">
            <div class="banner-container">
                <div class="banner-slide">
                    <img src="img/bn6.jpg" alt="Banner 1">
                </div>
                <div class="banner-slide">
                    <img src="img/bn4.jpg" alt="Banner 2">
                </div>
                <div class="banner-slide">
                    <img src="img/bn3.jpg" alt="Banner 3">
                </div>
   
            </div>
            <button class="prev" onclick="plusSlides(-1)">&#10094;</button>
            <button class="next" onclick="plusSlides(1)">&#10095;</button>
                </section> <!-- Banner -->

    <!-- Menu dưới banner -->
    <nav class="main-menu">
      <ul>
        <li><a href="index.html">Trang chủ</a></li>
        <li><a href="product.html">Sản phẩm</a></li>
        <li><a href="laptop.html">Laptop</a></li>
        <li><a href="dienthoai.html">Điện thoại</a></li>
        <li><a href="contact.html">Liên hệ</a></li>
      </ul>
    </nav>

        </section>
        
`;

const header = document.createElement('div');
header.innerHTML = headerHTML;
document.body.prepend(header);
//  TẠO FOOTER 
const footerHTML = `
<footer>
  <div class="footer-container">
    <div class="footer-column">
      <h3>Về chúng tôi</h3>
      <p>TRBONK STORE - Cửa hàng công nghệ uy tín, mang đến sản phẩm chính hãng.</p>
    </div>
    <div class="footer-column">
      <h3>Liên hệ</h3>
      <p>Hotline: <a href="tel:0344198377">0344.198.377</a></p>
      <p>Email: <a href="mailto:contact@trbonkstore.com">contact@trbonkstore.com</a></p>
    </div>
    <div class="footer-column">
      <h3>Hỗ trợ</h3>
      <p><a href="#">Chính sách bảo hành</a></p>
      <p><a href="#">Chính sách đổi trả</a></p>
      <p><a href="#">Câu hỏi thường gặp</a></p>
    </div>
    <div class="footer-column">
      <h3>Kết nối</h3>
      <p><a href="#">Facebook</a></p>
      <p><a href="#">Instagram</a></p>
      <p><a href="#">YouTube</a></p>
    </div>
  </div>
  <div class="footer-bottom">
    © 2025 TRBONK STORE. All rights reserved.
  </div>
</footer>
`;

const footer = document.createElement('div');
footer.innerHTML = footerHTML;
document.body.appendChild(footer);


//banner 3s/
 
   let slideIndex = 0;
let slides;

function showSlides() {
    slides = document.querySelectorAll(".banner-slide");
    for (let i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";
    }
    slideIndex++;
    if (slideIndex > slides.length) { slideIndex = 1; }
    slides[slideIndex - 1].style.display = "block";
    setTimeout(showSlides, 3000); // Tự động chuyển slide sau 3 giây
}

function plusSlides(n) {
    slideIndex += n;
    if (slideIndex > slides.length) { slideIndex = 1; }
    if (slideIndex < 1) { slideIndex = slides.length; }
    updateSlides();
}

function updateSlides() {
    slides.forEach(slide => slide.style.display = "none");
    slides[slideIndex - 1].style.display = "block";
}

document.addEventListener("DOMContentLoaded", () => {
    slides = document.querySelectorAll(".banner-slide");
    showSlides();
});








// ================= CẬP NHẬT GIỎ HÀNG TRÊN ICON =================

// Hàm cập nhật số lượng sản phẩm trên icon giỏ hàng (trên header)
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
        // Tính tổng số lượng sản phẩm (tổng quantity)
        const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalQuantity;
    }
}

// Gọi hàm này khi load trang (đảm bảo icon hiển thị đúng khi reload)
document.addEventListener('DOMContentLoaded', updateCartCount);

// ================= XỬ LÝ SỰ KIỆN NÚT TRONG DANH SÁCH SẢN PHẨM =================
document.addEventListener('click', function(e) {
    const id = e.target.getAttribute('data-id');

    // Nút thêm vào giỏ
    if (e.target.classList.contains('btn-add-cart')) {
        fetch(`http://localhost:3000/products/${id}`)
            .then(response => response.json())
            .then(item => {
                const product = new Product(
                    item.id,
                    item.name,
                    item.price,
                    item.image,
                    item.category,
                    item.hot,
                    item.description
                );
                cart.addItem(product);
                updateCartCount(); // Cập nhật số lượng trên icon
                alert(`🛒 Đã thêm "${item.name}" vào giỏ hàng!`);
            });
    }

    // Nút mua ngay
    if (e.target.classList.contains('btn-buy-now')) {
        fetch(`http://localhost:3000/products/${id}`)
            .then(response => response.json())
            .then(item => {
                const product = new Product(
                    item.id,
                    item.name,
                    item.price,
                    item.image,
                    item.category,
                    item.hot,
                    item.description
                );
                cart.addItem(product);
                localStorage.setItem('cart', JSON.stringify(cart.items));
                updateCartCount();
                window.location.href = 'cart.html';
            });
    }
});

// ================= XỬ LÝ NÚT THÊM VÀO GIỎ HÀNG Ở TRANG CHI TIẾT =================
document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'addCartBtn') {
        const productId = e.target.getAttribute('productId');
        fetch(`http://localhost:3000/products/${productId}`)
            .then(response => response.json())
            .then(item => {
                const product = new Product(
                    item.id,
                    item.name,
                    item.price,
                    item.image,
                    item.category,
                    item.hot,
                    item.description
                );
                cart.addItem(product);
                updateCartCount();
                alert(`🛍️ Đã thêm "${item.name}" vào giỏ hàng!`);
            });
    }
});


