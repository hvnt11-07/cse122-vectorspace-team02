# Schema dữ liệu (db.json)

Tài liệu này là "hợp đồng dữ liệu" của cả nhóm. Muốn đổi tên entity, tên trường hoặc giá trị trạng thái thì phải báo nhóm trước.

## Cách chạy mock API

```bash
npx json-server@0.17.4 --watch db.json --port 3001
```

- Base URL: `http://localhost:3001`
- Gọi API trong code qua `js/api.js`:

```javascript
import { api } from './api.js';

const lessons = await api.getAll('lessons', '?status=published');
const one = await api.getById('lessons', 1);
await api.create('lessons', { title: 'Bài mới', status: 'draft' });
await api.update('lessons', 1, { status: 'published' });
await api.remove('lessons', 1);
```

## Quy ước chung

| Nội dung | Quy ước |
|---|---|
| Tên entity | Số nhiều, tiếng Anh, chữ thường (`lessons`) |
| Tên trường | camelCase (`courseId`, `dueDate`) |
| Khóa chính | `id` kiểu số nguyên, không trùng trong cùng entity |
| Khóa ngoại | Dạng `<entity số ít>Id` (`lessonId`, `studentId`) |
| Thời gian | ISO 8601, ví dụ `2026-12-10T09:30:00Z` |
| Ngày hạn | `YYYY-MM-DD`, ví dụ `2027-01-12` |
| Xóa dữ liệu nghiệp vụ | Đổi trạng thái (`archived`, `closed`, `disabled`...) thay vì xóa cứng |

## Sơ đồ quan hệ

```
courses 1 ── n chapters 1 ── n lessons 1 ── n questions
   │                              │
   │                              └── n assignments 1 ── n submissions n ── 1 students
   └── n exams ── (questionIds) ──> questions
```

## Các entity

### courses (khóa học)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| title | string | |
| semester | string | Ví dụ `HKI`, `HKII` |
| status | string | `active`, `archived` |
| createdAt, updatedAt | string | ISO 8601 |

### chapters (chương)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| courseId | number | Trỏ tới `courses.id` |
| title | string | |
| order | number | Thứ tự chương |
| status | string | `active`, `archived` |
| createdAt, updatedAt | string | ISO 8601 |

### lessons (bài giảng)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| chapterId | number | Trỏ tới `chapters.id` |
| courseId | number | Trỏ tới `courses.id` |
| title | string | |
| content | string | Nội dung bài giảng |
| status | string | `draft`, `published`, `closed` |
| hasMatrixSim | boolean | Có nhúng mô phỏng ma trận hay không |
| createdAt, updatedAt | string | ISO 8601 |

### questions (câu hỏi)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| lessonId | number | Trỏ tới `lessons.id` |
| type | string | `trac_nghiem`, `tu_luan` |
| topic | string | Xem bảng chủ đề bên dưới |
| text | string | Nội dung câu hỏi |
| options | array | Danh sách đáp án (xem phần lưu ý) |
| answer | number hoặc string | Xem phần lưu ý |
| difficulty | string | `de`, `trung_binh`, `kho` |
| status | string | `active` |
| A, B | array 2 chiều | Chỉ có ở câu hỏi phép toán ma trận (id 1, 2, 3) |

**Lưu ý về `options` và `answer` (cả nhóm cần xử lý đúng):**

- Câu 1, 2, 3 (phép toán ma trận): mỗi phần tử của `options` là **một ma trận** (mảng 2 chiều). `answer` là **chỉ số** của đáp án đúng, bắt đầu từ 0.
- Câu 4 đến 7 (trắc nghiệm văn bản): mỗi phần tử của `options` là **một chuỗi**. `answer` là **chỉ số** của đáp án đúng, bắt đầu từ 0.
- Câu 8 (tự luận): `options` là mảng rỗng `[]`, `answer` là **chuỗi** đáp án tham khảo.

Giá trị của `topic`:

| topic | Nội dung |
|---|---|
| cong_tru_ma_tran | Cộng, trừ ma trận |
| nhan_ma_tran | Nhân ma trận |
| dinh_thuc | Định thức |
| hang | Hạng ma trận |
| khu_gauss | Khử Gauss |
| co_so | Cơ sở, số chiều |

### assignments (bài tập)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| lessonId | number | Trỏ tới `lessons.id` |
| title | string | |
| difficulty | string | `de`, `trung_binh`, `kho` |
| dueDate | string | `YYYY-MM-DD` |
| status | string | `draft`, `open`, `closed` |

### exams (đề kiểm tra)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| courseId | number | Trỏ tới `courses.id` |
| title | string | |
| durationMinutes | number | Thời gian làm bài (phút) |
| questionIds | number[] | Danh sách `questions.id` |
| status | string | `draft`, `open`, `closed`, `archived` |

### students (sinh viên)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| name | string | |
| email | string | |
| status | string | `active`, `pending`, `disabled` |
| createdAt | string | ISO 8601 |

### submissions (bài nộp)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| studentId | number | Trỏ tới `students.id` |
| assignmentId | number | Trỏ tới `assignments.id` |
| answer | string | Bài làm của sinh viên |
| score | number hoặc null | 0 đến 10. `null` khi chưa chấm |
| feedback | string | Nhận xét của giảng viên, rỗng nếu chưa có |
| status | string | `pending`, `graded`, `rejected`, `late` |
| submittedAt | string | ISO 8601 |

### progress (tiến độ, do SV1 quản lý)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| id | number | |
| questionId | number | Trỏ tới `questions.id` |
| correct | boolean | Làm đúng hay sai |

Chưa có `studentId`, nên chưa biết tiến độ của ai. Nếu `my-progress.html` cần phân biệt sinh viên thì thêm trường này (chỉ thêm, không đổi tên trường cũ).

## Bảng trạng thái

| Entity | Giá trị `status` |
|---|---|
| courses | `active`, `archived` |
| chapters | `active`, `archived` |
| lessons | `draft`, `published`, `closed` |
| questions | `active` |
| assignments | `draft`, `open`, `closed` |
| exams | `draft`, `open`, `closed`, `archived` |
| students | `active`, `pending`, `disabled` |
| submissions | `pending`, `graded`, `rejected`, `late` |

## Truy vấn hay dùng (JSON Server)

| Mục đích | URL |
|---|---|
| Bài giảng đã xuất bản | `/lessons?status=published` |
| Bài giảng của một chương | `/lessons?chapterId=1` |
| Bài nộp chờ chấm | `/submissions?status=pending` |
| Bài nộp của một sinh viên | `/submissions?studentId=1` |
| Câu hỏi khó về hạng | `/questions?topic=hang&difficulty=kho` |
| Tìm theo từ khóa | `/lessons?q=ma trận` |
| Sắp xếp theo hạn nộp giảm dần | `/assignments?_sort=dueDate&_order=desc` |
| Phân trang | `/submissions?_page=1&_limit=5` |
| Kèm bản ghi con | `/lessons?_embed=questions` |
| Kèm bản ghi cha | `/lessons?_expand=chapter` |

## Quy tắc khi sửa `db.json`

1. Chỉ **thêm** trường hoặc bản ghi, không đổi tên hay xóa cái đang có, để code của các bạn khác không bị vỡ.
2. Khóa ngoại phải khớp thật (ví dụ `lessonId: 3` thì phải có bài giảng `id: 3`).
3. Sau khi sửa, kiểm tra cú pháp:
   ```bash
   node -e "JSON.parse(require('fs').readFileSync('db.json','utf8')); console.log('OK')"
   ```
4. Không commit `db.json` đã bị thay đổi do test thêm, sửa, xóa. Kiểm tra bằng `git diff db.json` trước khi commit.
5. Mỗi thay đổi schema ghi vào mục này và báo nhóm.