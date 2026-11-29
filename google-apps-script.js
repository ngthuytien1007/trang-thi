/**
 * Dán toàn bộ code này vào Google Sheets:
 * Tiện ích mở rộng (Extensions) > Apps Script > Code.gs
 *
 * Cấu trúc 3 tab:
 * 1. Tab đầu tiên (Scores): Timestamp | Username | StudentName | CourseId | LessonId | Score | WrongDetails
 * 2. Tab "Users": Username | Password | Role | FullName | AssignedCourses | Contact | Notes | CreatedAt
 * 3. Tab "Lessons": CourseId | UpdatedAt | JsonPayload
 */

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getOrCreateUsersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Users");
  if (!sheet) {
    sheet = ss.insertSheet("Users");
    sheet.appendRow([
      "Username",
      "Password",
      "Role",
      "FullName",
      "AssignedCourses",
      "Contact",
      "Notes",
      "CreatedAt"
    ]);
    sheet.appendRow([
      "admin",
      "admin123",
      "admin",
      "Thầy Thành (Admin)",
      "*",
      "Zalo: 0795.777.607",
      "Tài khoản quản trị",
      "2026-11-01"
    ]);
    sheet.appendRow([
      "hocvien1",
      "123456",
      "student",
      "Nguyễn Minh Anh",
      "zh-comm-vi,zh-trade-vi",
      "Zalo: 0905111222",
      "Đã đóng Combo Tiếng Trung",
      "2026-11-20"
    ]);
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
    return jsonOut({ ok: true, courses: courses });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const raw = e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);
    const action = data.action || "submitScore";

    // 1. LOGIN
    if (action === "login") {
      const usersSheet = getOrCreateUsersSheet();
      const lastRow = usersSheet.getLastRow();
      const inputUser = String(data.username || "").trim().toLowerCase();
      const inputPass = String(data.password || "").trim();

      if (lastRow >= 2) {
        const rows = usersSheet.getRange(2, 1, lastRow - 1, 8).getValues();
        for (let i = 0; i < rows.length; i++) {
          const u = String(rows[i][0] || "").trim().toLowerCase();
          const p = String(rows[i][1] || "").trim();
          if (u === inputUser && p === inputPass) {
            const rawCourses = String(rows[i][4] || "").trim();
            const assignedCourses = rawCourses
              ? rawCourses.split(",").map(function (s) { return s.trim(); }).filter(Boolean)
              : [];
            return jsonOut({
              ok: true,
              user: {
                username: u,
                fullName: String(rows[i][3] || u).trim(),
                role: String(rows[i][2] || "student").trim(),
                assignedCourses: assignedCourses,
                contact: String(rows[i][5] || "").trim(),
                notes: String(rows[i][6] || "").trim()
              }
            });
          }
        }
      }
      return jsonOut({ ok: false, error: "Tên đăng nhập hoặc mật khẩu không đúng." });
    }

    // 2. REGISTER (Học viên tự đăng ký hoặc Admin tạo mới)
    if (action === "register") {
      const usersSheet = getOrCreateUsersSheet();
      const lastRow = usersSheet.getLastRow();
      const inputUser = String(data.username || "").trim().toLowerCase();
      if (!inputUser) return jsonOut({ ok: false, error: "Thiếu tên đăng nhập" });

      if (lastRow >= 2) {
        const existingUsers = usersSheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (let i = 0; i < existingUsers.length; i++) {
          if (String(existingUsers[i][0] || "").trim().toLowerCase() === inputUser) {
            return jsonOut({ ok: false, error: "Tên đăng nhập đã tồn tại, vui lòng chọn tên khác." });
          }
        }
      }

      const today = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
      const assigned = Array.isArray(data.assignedCourses) ? data.assignedCourses : [];
      usersSheet.appendRow([
        inputUser,
        String(data.password || "123456").trim(),
        String(data.role || "student").trim(),
        String(data.fullName || inputUser).trim(),
        assigned.join(","),
        String(data.contact || "").trim(),
        String(data.notes || "").trim(),
        today
      ]);

      return jsonOut({
        ok: true,
        user: {
          username: inputUser,
          fullName: String(data.fullName || inputUser).trim(),
          role: String(data.role || "student").trim(),
          assignedCourses: assigned,
          contact: String(data.contact || "").trim(),
          notes: String(data.notes || "").trim()
        }
      });
    }

    // 3. LIST USERS (Admin)
    if (action === "listUsers") {
      const usersSheet = getOrCreateUsersSheet();
      const lastRow = usersSheet.getLastRow();
      const users = [];
      if (lastRow >= 2) {
        const rows = usersSheet.getRange(2, 1, lastRow - 1, 8).getValues();
        for (let i = 0; i < rows.length; i++) {
          const u = String(rows[i][0] || "").trim();
          if (!u) continue;
          const rawCourses = String(rows[i][4] || "").trim();
          users.push({
            username: u,
            password: "***",
            role: String(rows[i][2] || "student").trim(),
            fullName: String(rows[i][3] || u).trim(),
            assignedCourses: rawCourses
              ? rawCourses.split(",").map(function (s) { return s.trim(); }).filter(Boolean)
              : [],
            contact: String(rows[i][5] || "").trim(),
            notes: String(rows[i][6] || "").trim(),
            createdAt: String(rows[i][7] || "").trim()
          });
        }
      }
      return jsonOut({ ok: true, users: users });
    }

    // 4. UPSERT USER (Admin cập nhật khóa học, ghi chú, liên hệ)
    if (action === "upsertUser") {
      const usersSheet = getOrCreateUsersSheet();
      const uObj = data.user || {};
      const targetUser = String(uObj.username || "").trim().toLowerCase();
      const lastRow = usersSheet.getLastRow();
      const coursesStr = Array.isArray(uObj.assignedCourses) ? uObj.assignedCourses.join(",") : "";

      if (lastRow >= 2) {
        const rows = usersSheet.getRange(2, 1, lastRow - 1, 8).getValues();
        for (let i = 0; i < rows.length; i++) {
          if (String(rows[i][0] || "").trim().toLowerCase() === targetUser) {
            const rowIdx = i + 2;
            usersSheet.getRange(rowIdx, 5).setValue(coursesStr);
            usersSheet.getRange(rowIdx, 6).setValue(String(uObj.contact || ""));
            usersSheet.getRange(rowIdx, 7).setValue(String(uObj.notes || ""));
            return jsonOut({ ok: true });
          }
        }
      }
      return jsonOut({ ok: false, error: "Không tìm thấy tài khoản" });
    }

    // 5. SAVE COURSE (Admin soạn bài)
    if (action === "saveCourse") {
      const sheet = getOrCreateLessonsSheet();
      const courseId = String(data.courseId || "").trim();
      const payloadStr = JSON.stringify(data.courseData || {});
      const vnTime = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd HH:mm:ss");
      const lastRow = sheet.getLastRow();

      if (lastRow >= 2) {
        const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (let i = 0; i < ids.length; i++) {
          if (String(ids[i][0] || "").trim() === courseId) {
            sheet.getRange(i + 2, 2).setValue(vnTime);
            sheet.getRange(i + 2, 3).setValue(payloadStr);
            return jsonOut({ ok: true });
          }
        }
      }
      sheet.appendRow([courseId, vnTime, payloadStr]);
      return jsonOut({ ok: true });
    }

    // 6. DELETE COURSE
    if (action === "deleteCourse") {
      const sheet = getOrCreateLessonsSheet();
      const courseId = String(data.courseId || "").trim();
      const lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (let i = ids.length - 1; i >= 0; i--) {
          if (String(ids[i][0] || "").trim() === courseId) {
            sheet.deleteRow(i + 2);
          }
        }
      }
      return jsonOut({ ok: true });
    }

    // 7. LIST SCORES (Admin theo dõi điểm & lỗi sai)
    if (action === "listScores") {
      const scoreSheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      const lastRow = scoreSheet.getLastRow();
      const reports = [];
      if (lastRow >= 2) {
        const rows = scoreSheet.getRange(2, 1, lastRow - 1, 7).getValues();
        for (let i = rows.length - 1; i >= 0; i--) {
          reports.push({
            timestamp: String(rows[i][0] || ""),
            username: String(rows[i][1] || ""),
            studentName: String(rows[i][2] || ""),
            courseId: String(rows[i][3] || ""),
            lessonId: String(rows[i][4] || ""),
            score: String(rows[i][5] || ""),
            wrongDetails: String(rows[i][6] || "Không có ghi chú lỗi sai")
          });
        }
      }
      return jsonOut({ ok: true, reports: reports });
    }

    // 8. SUBMIT SCORE + WRONG DETAILS
    const vnTime = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd HH:mm:ss");
    const scoreSheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    scoreSheet.appendRow([
      vnTime,
      data.username || "",
      data.studentName || "",
      data.courseId || "",
      data.lessonId || "",
      data.score || "",
      data.wrongDetails || ""
    ]);
    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
