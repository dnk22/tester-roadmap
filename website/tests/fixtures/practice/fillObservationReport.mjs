export async function fillObservationReport(
  page,
  actual = "Ảnh xuất hiện sau ba giây (minh họa)",
) {
  const workspace = page.locator(".practice-workspace");
  for (const [label, value] of [
    ["Hệ điều hành", "Windows 11"],
    ["CPU đang dùng (%)", "18"],
    ["Thời điểm hoặc bối cảnh đo CPU", "Khi mở ảnh mẫu"],
    ["RAM đang dùng", "6"],
    ["Tổng RAM", "8"],
    ["Dung lượng trống", "72"],
    ["Thao tác", "Mở tệp ảnh mẫu"],
    ["Kết quả mong đợi", "Ảnh hiển thị"],
    ["Kết quả thực tế", actual],
    ["Giả thuyết", "Chưa đủ bằng chứng"],
    ["Bằng chứng cần thêm", "Quan sát lại với cùng ảnh mẫu"],
  ]) {
    await workspace
      .getByRole("textbox", { name: label + " (Bắt buộc)", exact: true })
      .fill(value);
  }
  await workspace
    .getByRole("checkbox", {
      name: "Tôi đã phân biệt quan sát với giả thuyết.",
    })
    .check();
}
