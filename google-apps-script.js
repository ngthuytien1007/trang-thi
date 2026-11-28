/**
 * Dán toàn bộ code này vào Google Sheets:
 * Tiện ích mở rộng (Extensions) > Apps Script > Code.gs
 *
 * File Google Sheets cần có 2 tab:
 * - Tab đầu tiên (hoặc tab Scores): cột A..E = Timestamp, StudentName, Course, LessonId, Score
 * - Tab "Lessons": cột A..C = CourseId, UpdatedAt, JsonPayload
 */
const SECRET_CODE = "LOP5NGUOI";
const LESSONS_SHEET_NAME = "Lessons";

function getOrCreateLessonsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(LESSONS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(LESSONS_SHEET_NAME);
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

    if (data.secretCode !== SECRET_CODE) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Invalid secretCode" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const vnTime = Utilities.formatDate(
      new Date(),
      "Asia/Ho_Chi_Minh",
      "yyyy-MM-dd HH:mm:ss"
    );

    // Trường hợp 1: Lưu / cập nhật bài học tự động vào tab Lessons
    if (data.action === "saveCourse" && data.courseId && data.courseData) {
      const lessonsSheet = getOrCreateLessonsSheet();
      const lastRow = lessonsSheet.getLastRow();
      const payloadStr = JSON.stringify(data.courseData);
      let foundRow = -1;

      if (lastRow >= 2) {
        const ids = lessonsSheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (let i = 0; i < ids.length; i++) {
          if (String(ids[i][0] || "").trim() === String(data.courseId).trim()) {
            foundRow = i + 2;
            break;
          }
        }
      }

      if (foundRow > 0) {
        lessonsSheet.getRange(foundRow, 2, 1, 2).setValues([[vnTime, payloadStr]]);
      } else {
        lessonsSheet.appendRow([data.courseId, vnTime, payloadStr]);
      }

      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, saved: data.courseId })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // Trường hợp 2: Mặc định ghi điểm học viên vào sheet chính
    const scoreSheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    scoreSheet.appendRow([
      vnTime,
      data.studentName || "",
      data.course || "",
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
