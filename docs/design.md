# Tai lieu thiet ke he thong

## 1. Kien truc tong the

- Frontend: EJS server-rendered pages
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Session auth: `express-session` + `connect-mongo`

## 2. So do chuc nang

- Xac thuc
- Quan ly san pham
- Quan ly nguoi dung
- Nhap kho
- Xuat kho
- Bao cao ton kho va thong ke

## 3. Luong nghiep vu

### 3.1 Dang nhap

1. Nguoi dung nhap username/password
2. He thong kiem tra tai khoan va mat khau
3. Tao session va chuyen vao dashboard

### 3.2 Nhap kho

1. Chon san pham
2. Nhap so luong va ngay nhap
3. Tao phieu nhap
4. Cong ton kho san pham
5. Ghi nhat ky bien dong

### 3.3 Xuat kho

1. Chon san pham
2. Nhap so luong va ngay xuat
3. Kiem tra ton kho hien tai
4. Tru ton kho san pham
5. Tao phieu xuat
6. Ghi nhat ky bien dong

## 4. Thiet ke co so du lieu

### `users`

- `fullName`: String
- `username`: String, unique
- `password`: String, hashed
- `role`: admin | manager | staff
- `isActive`: Boolean

### `warehouses`

- `name`: String
- `code`: String, unique
- `location`: String
- `description`: String

### `products`

- `sku`: String, unique
- `name`: String
- `unit`: String
- `category`: String
- `description`: String
- `quantityInStock`: Number
- `warehouse`: ObjectId -> warehouses

### `import_receipts`

- `receiptCode`: String, unique
- `product`: ObjectId -> products
- `warehouse`: ObjectId -> warehouses
- `quantity`: Number
- `importDate`: Date
- `note`: String
- `performedBy`: ObjectId -> users

### `export_receipts`

- `receiptCode`: String, unique
- `product`: ObjectId -> products
- `warehouse`: ObjectId -> warehouses
- `quantity`: Number
- `exportDate`: Date
- `note`: String
- `performedBy`: ObjectId -> users

### `inventory_logs`

- `product`: ObjectId -> products
- `warehouse`: ObjectId -> warehouses
- `actionType`: import | export | adjustment
- `quantity`: Number
- `quantityBefore`: Number
- `quantityAfter`: Number
- `referenceCode`: String
- `note`: String
- `performedBy`: ObjectId -> users

## 5. Doi chieu lo trinh 8 tuan

- Tuan 1: Hoan thanh tai lieu yeu cau va vai tro nguoi dung
- Tuan 2: Hoan thanh thiet ke kien truc va collection MongoDB
- Tuan 3: Hoan thanh giao dien dang nhap, dashboard, san pham, nhap/xuat
- Tuan 4: Hoan thanh dang nhap, phan quyen, CRUD san pham
- Tuan 5: Hoan thanh phieu nhap va cap nhat ton kho
- Tuan 6: Hoan thanh phieu xuat va kiem tra ton kho
- Tuan 7: Hoan thanh bao cao tong hop va kiem thu co ban
- Tuan 8: Hoan thanh tai lieu huong dan va cau truc ban giao
