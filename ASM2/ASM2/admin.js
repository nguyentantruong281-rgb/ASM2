// ==========================
// 🧩 CẤU HÌNH API
// ==========================
const apiUrl = 'http://localhost:3000/products';

// ==========================
// 🧩 TẢI DANH SÁCH SẢN PHẨM
// ==========================
const tableBody = document.querySelector('#productTable tbody');

function loadProducts() {
  fetch(apiUrl)
    .then(res => res.json())
    .then(data => {
      tableBody.innerHTML = data.map(p => `
        <tr>
          <td>${p.id}</td>
          <td><img src="${p.image}" alt="${p.name}"></td>
          <td>${p.name}</td>
          <td>${p.price.toLocaleString()} đ</td>
          <td>${p.category}</td>
          <td>${p.hot ? '🔥 Có' : '❌ Không'}</td>
          <td>
            <button class="action-btn edit-btn" data-id="${p.id}"> Sửa</button>
            <button class="action-btn delete-btn" data-id="${p.id}"> Xóa</button>
          </td>
        </tr>
      `).join('');
    })
    .catch(err => console.error('Lỗi tải sản phẩm:', err));
}

loadProducts();

// ==========================
// 🧩 THÊM / SỬA SẢN PHẨM
// ==========================
const btnAdd = document.getElementById('btnAdd');
const formProduct = document.getElementById('formProduct');
const formTitle = document.getElementById('formTitle');
const btnCancel = document.getElementById('btnCancel');

// Các input trong form
const idInput = document.getElementById('id');
const nameInput = document.getElementById('name');
const priceInput = document.getElementById('price');
const imageInput = document.getElementById('image');
const categoryInput = document.getElementById('category');
const hotInput = document.getElementById('hot');
const descInput = document.getElementById('description');

let editingId = null;

// 👉 Nút "Thêm sản phẩm"
btnAdd.addEventListener('click', () => {
  formProduct.style.display = 'block';
  formTitle.textContent = 'Thêm sản phẩm mới';
  formProduct.reset();
  editingId = null;
});

// 👉 Nút "Hủy"
btnCancel.addEventListener('click', () => {
  formProduct.style.display = 'none';
});

// 👉 Gửi form
formProduct.addEventListener('submit', e => {
  e.preventDefault();

  const product = {
    name: nameInput.value.trim(),
    price: parseInt(priceInput.value),
    image: imageInput.value.trim(),
    category: categoryInput.value.trim(),
    hot: hotInput.value === "true",
    description: descInput.value.trim()
  };

  // Kiểm tra dữ liệu rỗng
  if (!product.name || !product.image || !product.category) {
    alert('Vui lòng điền đầy đủ thông tin sản phẩm!');
    return;
  }

  const method = editingId ? 'PUT' : 'POST';
  const url = editingId ? `${apiUrl}/${editingId}` : apiUrl;

  fetch(url, {
    method,
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(product)
  })
  .then(res => {
    if (!res.ok) throw new Error('Lỗi lưu sản phẩm');
    return res.json();
  })
  .then(() => {
    alert(editingId ? '✅ Cập nhật thành công!' : '✅ Thêm mới thành công!');
    formProduct.style.display = 'none';
    loadProducts();
  })
  .catch(err => {
    console.error(err);
    alert('❌ Lưu sản phẩm thất bại!');
  });
});

// ==========================
// 🧩 SỬA / XÓA SẢN PHẨM
// ==========================
document.addEventListener('click', e => {
  // 👉 XÓA
  if (e.target.classList.contains('delete-btn')) {
    const id = e.target.dataset.id;
    if (confirm('Bạn có chắc muốn xóa sản phẩm này không?')) {
      fetch(`${apiUrl}/${id}`, { method: 'DELETE' })
        .then(() => {
          alert('🗑️ Đã xóa sản phẩm!');
          loadProducts();
        })
        .catch(err => {
          console.error(err);
          alert('❌ Lỗi khi xóa sản phẩm!');
        });
    }
  }

  // 👉 SỬA
  if (e.target.classList.contains('edit-btn')) {
    const id = e.target.dataset.id;
    fetch(`${apiUrl}/${id}`)
      .then(res => res.json())
      .then(p => {
        formProduct.style.display = 'block';
        formTitle.textContent = 'Chỉnh sửa sản phẩm';
        idInput.value = p.id;
        nameInput.value = p.name;
        priceInput.value = p.price;
        imageInput.value = p.image;
        categoryInput.value = p.category;
        hotInput.value = p.hot;
        descInput.value = p.description;
        editingId = id;
      })
      .catch(err => console.error('Lỗi tải dữ liệu sản phẩm:', err));
  }
});

document.addEventListener("DOMContentLoaded", function() {
  const userIcon = document.getElementById("userIcon");
  const loginModal = document.getElementById("loginModal");
  const closeModal = document.getElementById("closeModal");

  userIcon.addEventListener("click", () => {
    loginModal.style.display = "block";
  });

  closeModal.addEventListener("click", () => {
    loginModal.style.display = "none";
  });

  window.addEventListener("click", (e) => {
    if (e.target === loginModal) {
      loginModal.style.display = "none";
    }
  });
});
