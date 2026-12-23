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
      csvHead: ['Thời gian', 'Tên bé', 'Loại', 'Nội dung', 'Điểm'],
      err: { name: 'Hãy nhập tên.', points: 'Điểm phải là số nguyên khác 0, tối đa 10000.', balance: 'Chưa đủ điểm để đổi.', backup: 'File sao lưu không hợp lệ.', storage: 'Trình duyệt không lưu được dữ liệu. Hãy bấm Sao lưu.' },
      badges: 'Huy hiệu', noBadge: 'Làm việc tốt để mở huy hiệu đầu tiên.',
      badge: { 'first-point': 'Điểm đầu tiên', 'points-50': 'Đủ 50 điểm', 'points-100': 'Đủ 100 điểm', 'points-500': 'Đủ 500 điểm',
        'streak-3': '3 ngày liên tiếp', 'streak-7': '7 ngày liên tiếp', 'streak-30': '30 ngày liên tiếp', 'first-reward': 'Đổi thưởng lần đầu', 'rewards-10': 'Đổi 10 phần thưởng' },
      demo: { children: ['Bé An', 'Bé Bình'], tasks: [['Làm bài tập', 10], ['Dọn phòng', 5], ['Rửa bát', 5], ['Thức khuya', -5]], rewards: [['Chọn phim tối', 20], ['Đi công viên', 50]] } },
    en: { name: 'English', title: 'Family Rewards', child: "Child's name", task: 'Task', reward: 'Reward', points: 'Points (+/−)', cost: 'Cost in points',
      add: 'Add', children: 'Children', tasks: 'Give points', rewards: 'Redeem', week: 'Last 7 days', history: 'History', undo: 'Undo',
      del: 'Delete', export: 'Back up', import: 'Restore', sample: 'Try sample data', noChild: 'Add a child to get started.',
      noTask: 'No tasks yet.', noReward: 'No rewards yet.', noLog: 'Nothing recorded yet.', unit: 'points',
      askDel: 'Delete this item? Deleting a child also deletes their history.', askImport: 'Replace all current data with this backup?',
      streak: 'Good days in a row', days: '', edit: 'Edit lists', done: 'Done', data: 'Data', next: '{n} more points for: {r}', ready: 'Enough points for: {r}', csv: 'Export CSV', print: 'Print report', language: 'Language',
      csvHead: ['Time', 'Child', 'Type', 'Item', 'Points'],
      err: { name: 'Enter a name.', points: 'Points must be a non-zero whole number, up to 10000.', balance: 'Not enough points.', backup: 'This is not a valid backup file.', storage: 'The browser could not save your data. Use Back up.' },
      badges: 'Badges', noBadge: 'Do something good to earn the first badge.',
      badge: { 'first-point': 'First point', 'points-50': '50 points', 'points-100': '100 points', 'points-500': '500 points',
        'streak-3': '3 days in a row', 'streak-7': '7 days in a row', 'streak-30': '30 days in a row', 'first-reward': 'First reward', 'rewards-10': '10 rewards' },
      demo: { children: ['Alex', 'Sam'], tasks: [['Homework', 10], ['Tidy room', 5], ['Wash dishes', 5], ['Late bedtime', -5]], rewards: [['Pick the movie', 20], ['Trip to the park', 50]] } },
    ko: { name: '한국어', title: '우리 가족 칭찬 점수', child: '아이 이름', task: '할 일', reward: '보상', points: '점수 (+/−)', cost: '필요한 점수',
      add: '추가', children: '아이들', tasks: '점수 주기', rewards: '보상 교환', week: '최근 7일', history: '기록', undo: '취소',
      del: '삭제', export: '백업', import: '복원', sample: '예시 데이터로 사용해 보기', noChild: '아이를 추가해 시작하세요.',
      noTask: '아직 할 일이 없습니다.', noReward: '아직 보상이 없습니다.', noLog: '아직 기록이 없습니다.', unit: '점',
      askDel: '이 항목을 삭제할까요? 아이를 삭제하면 해당 기록도 함께 삭제됩니다.', askImport: '현재 데이터를 모두 이 백업으로 바꿀까요?',
      streak: '연속 칭찬일', days: '일', edit: '목록 편집', done: '완료', data: '데이터', next: '{n}점 더 모으면: {r}', ready: '지금 교환 가능: {r}', csv: 'CSV 내보내기', print: '보고서 인쇄', language: '언어',
      csvHead: ['시간', '아이', '유형', '항목', '점수'],
      err: { name: '이름을 입력하세요.', points: '점수는 0이 아닌 정수여야 하며 최대 10000입니다.', balance: '점수가 부족합니다.', backup: '올바른 백업 파일이 아닙니다.', storage: '브라우저에 저장할 수 없습니다. 백업을 이용하세요.' },
      badges: '배지', noBadge: '좋은 일을 하면 첫 배지를 받아요.',
      badge: { 'first-point': '첫 점수', 'points-50': '50점 달성', 'points-100': '100점 달성', 'points-500': '500점 달성',
        'streak-3': '3일 연속', 'streak-7': '7일 연속', 'streak-30': '30일 연속', 'first-reward': '첫 보상 교환', 'rewards-10': '보상 10회 교환' },
      demo: { children: ['민준', '서연'], tasks: [['숙제하기', 10], ['방 정리', 5], ['설거지', 5], ['늦게 자기', -5]], rewards: [['영화 고르기', 20], ['공원 가기', 50]] } },
  };
});
