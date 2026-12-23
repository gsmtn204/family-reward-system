/* Interface text. To add a language, copy the `en` block, translate it and
   use a two-letter language code as the key. The tests check for missing keys. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Locales = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    vi: { name: 'Tiếng Việt', title: 'Điểm thưởng gia đình', child: 'Tên bé', task: 'Việc làm', reward: 'Phần thưởng', points: 'Điểm (+/−)', cost: 'Số điểm đổi',
      add: 'Thêm', children: 'Các bé', tasks: 'Chấm điểm', rewards: 'Đổi thưởng', week: '7 ngày qua', history: 'Lịch sử', undo: 'Hoàn tác',
      del: 'Xóa', export: 'Sao lưu', import: 'Khôi phục', sample: 'Thử với dữ liệu mẫu', noChild: 'Thêm một bé để bắt đầu.',
      noTask: 'Chưa có việc nào.', noReward: 'Chưa có phần thưởng nào.', noLog: 'Chưa có lượt chấm nào.', unit: 'điểm',
      askDel: 'Xóa mục này? Nếu là một bé, lịch sử của bé cũng bị xóa.', askImport: 'Thay toàn bộ dữ liệu hiện tại bằng bản sao lưu?',
      streak: 'Chuỗi ngày tốt', days: 'ngày', edit: 'Sửa danh sách', done: 'Xong', data: 'Dữ liệu', next: 'Còn {n} điểm nữa để đổi: {r}', ready: 'Đủ điểm để đổi: {r}', csv: 'Xuất CSV', print: 'In báo cáo', language: 'Ngôn ngữ',
      decorate: 'Trang trí', avatarOf: 'Ảnh của {c}', background: 'Hình nền', pickPhoto: 'Chọn ảnh', myPhoto: 'Ảnh của bạn', usePhoto: 'Dùng ảnh này', cancel: 'Hủy', zoom: 'Phóng to', cropHint: 'Kéo ảnh để đặt khuôn mặt vào giữa.',
      photoNote: 'Ảnh chỉ lưu trên máy này và có trong file sao lưu. Đừng gửi file đó cho người lạ.',
      animals: ['Mèo', 'Thỏ', 'Ếch', 'Gấu', 'Gà con', 'Voi'], backgrounds: { plain: 'Trơn', sky: 'Bầu trời', meadow: 'Đồng cỏ', candy: 'Kẹo ngọt', sea: 'Biển', stars: 'Ngôi sao' },
      csvHead: ['Thời gian', 'Tên bé', 'Loại', 'Nội dung', 'Điểm'],
      err: { photo: 'Không dùng được ảnh này. Hãy thử ảnh JPG hoặc PNG khác.', full: 'Không đủ chỗ để lưu ảnh này nên chưa thay đổi gì.', name: 'Hãy nhập tên.', points: 'Điểm phải là số nguyên khác 0, tối đa 10000.', balance: 'Chưa đủ điểm để đổi.', backup: 'File sao lưu không hợp lệ.', storage: 'Trình duyệt không lưu được dữ liệu. Hãy bấm Sao lưu.' },
      demo: { children: ['Bé An', 'Bé Bình'], tasks: [['Làm bài tập', 10], ['Dọn phòng', 5], ['Rửa bát', 5], ['Thức khuya', -5]], rewards: [['Chọn phim tối', 20], ['Đi công viên', 50]] } },
    en: { name: 'English', title: 'Family Rewards', child: "Child's name", task: 'Task', reward: 'Reward', points: 'Points (+/−)', cost: 'Cost in points',
      add: 'Add', children: 'Children', tasks: 'Give points', rewards: 'Redeem', week: 'Last 7 days', history: 'History', undo: 'Undo',
      del: 'Delete', export: 'Back up', import: 'Restore', sample: 'Try sample data', noChild: 'Add a child to get started.',
      noTask: 'No tasks yet.', noReward: 'No rewards yet.', noLog: 'Nothing recorded yet.', unit: 'points',
      askDel: 'Delete this item? Deleting a child also deletes their history.', askImport: 'Replace all current data with this backup?',
      streak: 'Good days in a row', days: '', edit: 'Edit lists', done: 'Done', data: 'Data', next: '{n} more points for: {r}', ready: 'Enough points for: {r}', csv: 'Export CSV', print: 'Print report', language: 'Language',
      decorate: 'Decorate', avatarOf: 'Picture for {c}', background: 'Background', pickPhoto: 'Choose photo', myPhoto: 'Your photo', usePhoto: 'Use this photo', cancel: 'Cancel', zoom: 'Zoom', cropHint: 'Drag the photo to centre the face.',
      photoNote: 'Photos stay on this device and are included in backup files. Do not share those with strangers.',
      animals: ['Cat', 'Rabbit', 'Frog', 'Bear', 'Chick', 'Elephant'], backgrounds: { plain: 'Plain', sky: 'Sky', meadow: 'Meadow', candy: 'Candy', sea: 'Sea', stars: 'Stars' },
      csvHead: ['Time', 'Child', 'Type', 'Item', 'Points'],
      err: { photo: 'This photo could not be used. Try another JPG or PNG.', full: 'There is no room to save this photo, so nothing was changed.', name: 'Enter a name.', points: 'Points must be a non-zero whole number, up to 10000.', balance: 'Not enough points.', backup: 'This is not a valid backup file.', storage: 'The browser could not save your data. Use Back up.' },
      demo: { children: ['Alex', 'Sam'], tasks: [['Homework', 10], ['Tidy room', 5], ['Wash dishes', 5], ['Late bedtime', -5]], rewards: [['Pick the movie', 20], ['Trip to the park', 50]] } },
    ko: { name: '한국어', title: '우리 가족 칭찬 점수', child: '아이 이름', task: '할 일', reward: '보상', points: '점수 (+/−)', cost: '필요한 점수',
      add: '추가', children: '아이들', tasks: '점수 주기', rewards: '보상 교환', week: '최근 7일', history: '기록', undo: '취소',
      del: '삭제', export: '백업', import: '복원', sample: '예시 데이터로 사용해 보기', noChild: '아이를 추가해 시작하세요.',
      noTask: '아직 할 일이 없습니다.', noReward: '아직 보상이 없습니다.', noLog: '아직 기록이 없습니다.', unit: '점',
      askDel: '이 항목을 삭제할까요? 아이를 삭제하면 해당 기록도 함께 삭제됩니다.', askImport: '현재 데이터를 모두 이 백업으로 바꿀까요?',
      streak: '연속 칭찬일', days: '일', edit: '목록 편집', done: '완료', data: '데이터', next: '{n}점 더 모으면: {r}', ready: '지금 교환 가능: {r}', csv: 'CSV 내보내기', print: '보고서 인쇄', language: '언어',
      decorate: '꾸미기', avatarOf: '{c} 사진', background: '배경', pickPhoto: '사진 선택', myPhoto: '내 사진', usePhoto: '이 사진 사용', cancel: '취소', zoom: '확대', cropHint: '사진을 끌어 얼굴을 가운데에 맞추세요.',
      photoNote: '사진은 이 기기에만 저장되며 백업 파일에 포함됩니다. 백업 파일을 모르는 사람에게 보내지 마세요.',
      animals: ['고양이', '토끼', '개구리', '곰', '병아리', '코끼리'], backgrounds: { plain: '기본', sky: '하늘', meadow: '풀밭', candy: '사탕', sea: '바다', stars: '별' },
      csvHead: ['시간', '아이', '유형', '항목', '점수'],
      err: { photo: '이 사진을 사용할 수 없습니다. 다른 JPG 또는 PNG를 선택하세요.', full: '사진을 저장할 공간이 부족하여 변경하지 않았습니다.', name: '이름을 입력하세요.', points: '점수는 0이 아닌 정수여야 하며 최대 10000입니다.', balance: '점수가 부족합니다.', backup: '올바른 백업 파일이 아닙니다.', storage: '브라우저에 저장할 수 없습니다. 백업을 이용하세요.' },
      demo: { children: ['민준', '서연'], tasks: [['숙제하기', 10], ['방 정리', 5], ['설거지', 5], ['늦게 자기', -5]], rewards: [['영화 고르기', 20], ['공원 가기', 50]] } },
  };
});
