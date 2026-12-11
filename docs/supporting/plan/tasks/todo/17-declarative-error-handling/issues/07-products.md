# 07: products

Status: ready-for-agent

**Blocked by:** 01

- [ ] Tạo, sửa Sản phẩm: mặc định.
- [ ] Biến thể: tạo `409 → field sku`; đổi giá `409 → field price (salePrices.priceBelowSale)` theo từng Biến thể; ngừng/bán lại dùng mặc định.
- [ ] Giá khuyến mãi: `409 → form salePrices.conflict`, `400 → form salePrices.rejected`; kết thúc/xoá dùng mặc định. Bỏ `apiMessage`.
- [ ] Upload ảnh: `aborted → state cancelled`, `422 → state rejected`, `network`/`default → state failed`; `StorageUploadError` đổi thành `ApiError` mạng ở service.
- [ ] Bỏ `try/catch`, `onError` trong các composable của products.
