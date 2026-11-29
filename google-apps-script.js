/**
 * Dán toàn bộ code này vào Google Sheets:
 * Tiện ích mở rộng (Extensions) > Apps Script > Code.gs
 *
 * Cấu trúc 3 tab trong Google Sheets:
 * 1. Tab đầu tiên (Scores): Timestamp | Username | StudentName | CourseId | LessonId | Score
 * 2. Tab "Users": Username | Password | Role (student/admin) | FullName | AssignedCourses (VD: * hoặc zh-comm-vi,zh-trade-vi)
 * 3. Tab "Lessons": CourseId | UpdatedAt | JsonPayload
 */

function getOrCreateUsersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Users");
  if (!sheet) {
    sheet = ss.insertSheet("Users");
    sheet.appendRow(["Username", "Password", "Role", "FullName", "AssignedCourses"]);
    sheet.appendRow(["admin", "admin123", "admin", "Giáo viên Admin", "*"]);
    sheet.appendRow(["hocvien1", "123456", "student", "Nguyễn Văn A", "zh-comm-vi,zh-trade-vi"]);
    sheet.appendRow(["hocvien2", "123456", "student", "Trần Minh (陈明)", "vi-comm-zh,vi-biz-zh"]);
  }
  return sheet;
}

function getOrCreateLessonsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Lessons");
  if (!sheet) {
    sheet = ss.insertSheet("Lessons");
    sheet.appendRow(["CourseId", "UpdatedAt", "JsonPayload"]);
  }
  return sheet;
}

function doGet(e) {
  try {
    const action = e && e.parameter ? e.parameter.action : "getLessons";
    if (action !== "getLessons") {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Unsupported GET action" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = getOrCreateLessonsSheet();
    const lastRow = sheet.getLastRow();
    const courses = {};

    if (lastRow >= 2) {
      const rows = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
      for (let i = 0; i < rows.length; i++) {
        const courseId = String(rows[i][0] || "").trim();
        const rawJson = String(rows[i][2] || "").trim();
        if (courseId && rawJson) {
          courses[courseId] = JSON.parse(rawJson);
        }
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, courses: courses })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const raw = e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    // 1. Đăng nhập tài khoản từ tab Users
    if (data.action === "login") {
      const usersSheet = getOrCreateUsersSheet();
      const lastRow = usersSheet.getLastRow();
      const inputUser = String(data.username || "").trim().toLowerCase();
      const inputPass = String(data.password || "").trim();

      if (lastRow >= 2) {
        const rows = usersSheet.getRange(2, 1, lastRow - 1, 5).getValues();
        for (let i = 0; i < rows.length; i++) {
          const u = String(rows[i][0] || "").trim().toLowerCase();
          const p = String(rows[i][1] || "").trim();
          if (u === inputUser && p === inputPass) {
            const role = String(rows[i][2] || "student").trim();
            const fullName = String(rows[i][3] || u).trim();
            const rawCourses = String(rows[i][4] || "*").trim();
            const assignedCourses = rawCourses
              .split(",")
              .map(function (s) { return s.trim(); })
              .filter(Boolean);

            return ContentService.createTextOutput(
              JSON.stringify({
                ok: true,
                user: {
                  username: u,
                  fullName: fullName,
                  role: role,
                  assignedCourses: assignedCourses.length > 0 ? assignedCourses : ["*"]
                }
              })
            ).setMimeType(ContentService.MimeType.JSON);
          }
        }
      }

      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Tên đăng nhập hoặc mật khẩu không đúng." })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // 2. Ghi điểm kiểm tra học viên vào sheet đầu tiên
    const vnTime = Utilities.formatDate(
      new Date(),
      "Asia/Ho_Chi_Minh",
      "yyyy-MM-dd HH:mm:ss"
    );
    const scoreSheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    scoreSheet.appendRow([
      vnTime,
      data.username || "",
      data.studentName || "",
      data.courseId || "",
      data.lessonId || "",
      data.score || ""
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
