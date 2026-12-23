# Family Reward System

An offline reward chart for families, in Vietnamese and English. Children earn points for tasks and spend them on rewards.

[Tiếng Việt](#tiếng-việt)

## Features

- Several children, each with their own balance and history
- Tasks that add or remove points, with undo
- Rewards that unlock when there are enough points
- Seven-day chart
- Backup and restore as a JSON file
- Light and dark mode, for phones and computers

## Use it

Download the code and open `index.html` in a browser. There is nothing to install.

## Privacy

There is no account, server or tracking. Data stays in your browser's local storage, unencrypted, so anyone using the same browser profile can see it. Clearing site data deletes it: use **Back up** regularly.

## Develop

Plain HTML, CSS and JavaScript with no dependencies. `core.js` holds the logic, `app.js` the interface. Run the tests with Node.js 20 or later:

```
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md). Built with help from Claude. Released under the [MIT License](LICENSE).

## Tiếng Việt

Bảng điểm thưởng cho gia đình, chạy offline. Các bé làm việc tốt được cộng điểm rồi đổi lấy phần thưởng.

**Cách dùng:** tải mã nguồn về, mở `index.html` bằng trình duyệt, không cần cài đặt.

**Riêng tư:** không tài khoản, không máy chủ. Dữ liệu nằm trong trình duyệt và không được mã hóa. Xóa dữ liệu trình duyệt là mất, nên hãy bấm **Sao lưu** thường xuyên.
