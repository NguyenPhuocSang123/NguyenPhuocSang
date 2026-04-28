# He thong quan ly kho thanh pham

Ung dung web quan ly kho thanh pham duoc xay dung bang Node.js, Express, MongoDB va EJS.

## Chuc nang chinh

- Dang nhap va phan quyen nguoi dung
- Quan ly san pham
- Tao phieu nhap kho, cap nhat ton kho, luu nhat ky bien dong
- Tao phieu xuat kho, kiem tra ton truoc khi xuat
- Bao cao ton kho, thong ke nhap xuat theo ngay va thang
- Quan ly tai khoan nguoi dung
- Cung cap API JSON cho CRUD san pham tai `/api/products`

## Cau truc du an

- `server.js`: diem khoi dong ung dung
- `src/models`: cac collection MongoDB
- `src/routes`: route xu ly giao dien va nghiep vu
- `src/views`: giao dien EJS
- `src/utils/inventory.js`: dong bo ton kho va nhat ky kho
- `docs`: tai lieu yeu cau va thiet ke

## Cai dat

1. Sao chep file mau moi truong: tao `.env` tu `.env.example`
2. Cai goi phu thuoc:

```bash
npm install
```

3. Dam bao MongoDB dang chay local hoac cap nhat `MONGODB_URI`
4. Khoi dong ung dung:

```bash
npm run dev
```

5. Truy cap `http://localhost:3000`

## Tai khoan mac dinh

- Username: `admin`
- Password: `admin123`

## Collection MongoDB

- `users`
- `products`
- `warehouses`
- `importreceipts`
- `exportreceipts`
- `inventorylogs`

## Luu y

- He thong tu dong tao kho mac dinh `KTP-01`
- Khi tao phieu xuat, he thong chan xuat am ton kho
- Nhat ky kho luu so luong truoc va sau moi lan bien dong
