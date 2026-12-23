# Family Reward System

[![test](https://github.com/gsmtn204/family-reward-system/actions/workflows/test.yml/badge.svg)](https://github.com/gsmtn204/family-reward-system/actions/workflows/test.yml)

An offline reward chart for families, in Vietnamese, English and Korean. Children earn points for tasks and spend them on rewards.

[Tiếng Việt](#tiếng-việt) · [한국어](#한국어)

![The app with sample data: two children, tasks, rewards, a seven-day chart and history](docs/screenshot.png)

**[Try it in your browser](https://gsmtn204.github.io/family-reward-system/)**

## Features

- Several children, each with their own balance and history
- A row of stars that fills up towards the next reward
- An animal or your own photo for each child, and a choice of backgrounds, including your own photo
- Tasks that add or remove points, with undo
- Rewards that unlock when there are enough points
- Seven-day chart, good-day streak and printable report
- CSV export for spreadsheets
- Backup and restore as a JSON file
- Light and dark mode, for phones and computers

## Use it

Open the [live app](https://gsmtn204.github.io/family-reward-system/), or download the code and open `index.html` in a browser. There is nothing to install.

You can also host the folder on any static web server. Over HTTPS, browsers that support it can install the app and open it offline.

### Android

The `android/` folder wraps the same app for Android 8 or later. It needs no permissions, not even internet access. To build it you need JDK 17 or later and the Android SDK:

```
cd android
./gradlew assembleDebug
```

The app keeps its own data. To move from the browser, use **Back up** there and **Restore** in the app.

## Privacy

The app has no account, backend or tracking. The live app is hosted on GitHub Pages, so GitHub sees ordinary visit data such as IP addresses, but not what you enter. Data stays in your browser's local storage, unencrypted, so anyone using the same browser profile can see it. Clearing site data deletes it: use **Back up** regularly.

Photos are never uploaded. The app shrinks them, which also removes hidden details such as the location, and saves them with the other data. Backup files contain them, so share those with care.

## Develop

Plain HTML, CSS and JavaScript with no dependencies. `core.js` holds the logic, `app.js` the interface and `locales.js` the text. Run the tests with Node.js 20 or later:

```
npm test
```

Translations are a good first contribution: see [CONTRIBUTING.md](CONTRIBUTING.md). Changes are listed in the [changelog](CHANGELOG.md). Built with help from Claude. Released under the [MIT License](LICENSE). The bundled fonts, Mali and Nunito, use the SIL Open Font License (see `fonts/`).

## Tiếng Việt

Bảng điểm thưởng cho gia đình, chạy offline. Các bé làm việc tốt được cộng điểm rồi đổi lấy phần thưởng.

**Cách dùng:** mở [bản dùng ngay](https://gsmtn204.github.io/family-reward-system/), hoặc tải mã nguồn về, mở `index.html` bằng trình duyệt, không cần cài đặt.

**Android:** thư mục `android/` đóng gói app này cho Android 8 trở lên, không cần quyền nào, kể cả internet. Muốn chuyển dữ liệu từ trình duyệt sang, bấm **Sao lưu** trên web rồi **Khôi phục** trong app.

**Trang trí:** bấm vào ảnh của bé để đổi con vật hoặc chọn ảnh cá nhân; bấm **Trang trí** để đổi hình nền. Ảnh không được tải lên mạng, nhưng có trong file sao lưu.

**Riêng tư:** không tài khoản, không máy chủ. Dữ liệu nằm trong trình duyệt và không được mã hóa. Xóa dữ liệu trình duyệt là mất, nên hãy bấm **Sao lưu** thường xuyên.

## 한국어

가족을 위한 오프라인 칭찬 점수표입니다. 아이가 할 일을 하면 점수를 받고, 모은 점수를 보상으로 교환합니다.

**사용 방법:** [웹에서 바로 사용](https://gsmtn204.github.io/family-reward-system/)하거나, 코드를 내려받아 브라우저에서 `index.html`을 여세요. 설치할 필요가 없습니다.

**Android:** `android/` 폴더에 Android 8 이상용 앱이 있습니다. 인터넷을 포함해 어떤 권한도 필요하지 않습니다. 데이터를 옮기려면 웹에서 **백업**한 뒤 앱에서 **복원**하세요.

**꾸미기:** 아이 그림을 누르면 동물이나 내 사진으로 바꿀 수 있고, **꾸미기**에서 배경을 바꿀 수 있습니다. 사진은 업로드되지 않지만 백업 파일에는 포함됩니다.

**개인정보:** 계정도 서버도 없습니다. 데이터는 암호화되지 않은 상태로 브라우저에 저장되며, 사이트 데이터를 지우면 함께 삭제됩니다. **백업**을 자주 이용하세요.
