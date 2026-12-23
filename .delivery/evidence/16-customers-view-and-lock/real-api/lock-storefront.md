# 16: khoá Khách hàng rồi thử đăng nhập storefront (2026-12-23)

Tiêu chí hoàn tất của ticket: "khoá một Khách hàng rồi thử đăng nhập storefront bằng Tài khoản đó".

- Môi trường: Backend local localhost:8080 (be-demo `233287fe`).
- Tài khoản: Khách hàng thử của Ticket 15, `t15-customer-1797955179613@example.test`. Người dùng duyệt ở G2 ngày 2026-12-23.
- Mật khẩu chỉ nằm trong scratchpad, không in, không commit.
- Khoá và mở khoá gọi đúng endpoint mà CMS dùng (`POST /admin/customers/{id}/disable`, `…/enable`) bằng phiên Admin. Bản thân thao tác khoá qua giao diện CMS đã có trong browser check 25/25.

```
PASS Admin sign-in (backoffice) — status 200
PASS storefront sign-in before lock — status 200
PASS storefront GET /me with that session before lock — status 200
PASS find the test Customer — status 200, matches 1, state ACTIVE
PASS lock (POST …/disable) — status 200
PASS old storefront session after lock is refused — status 401
PASS storefront sign-in while locked is refused — status 401, code -
PASS unlock (POST …/enable) — status 200
PASS storefront sign-in after unlock — status 200
SUMMARY 9/9 PASS
```

Kết quả:

- Khoá thì phiên storefront đang mở bị thu hồi ngay: `GET /me` trả 401.
- Trong lúc bị khoá, đăng nhập storefront bị từ chối: 401.
- Mở khoá xong thì đăng nhập lại được. Tài khoản kết thúc ở ACTIVE.
