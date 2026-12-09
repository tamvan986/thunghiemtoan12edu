const modelsToTry = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"];
let response = null;
let lastError = null;

for (const modelName of modelsToTry) {
  try {
    response = await ai.models.generateContent({
      model: modelName,
      contents: prompt, // giữ nguyên biến prompt/contents hiện tại của bạn
      config: config,   // giữ nguyên config hiện tại nếu có
    });
    if (response) break; // Thành công thì thoát vòng lặp
  } catch (err: any) {
    lastError = err;
    // Nếu lỗi 503 (quá tải) hoặc 429 (giới hạn lượt), tự động thử model tiếp theo
    if (err?.status === 503 || err?.status === 429 || String(err).includes("503")) {
      continue;
    }
    throw err;
  }
}

if (!response) {
  throw lastError || new Error("Tất cả các model AI đều đang bận, vui lòng thử lại sau.");
}
