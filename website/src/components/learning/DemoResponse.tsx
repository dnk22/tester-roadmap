import { useState } from "react";

export default function DemoResponse() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="demo-controls">
      <button
        type="button"
        aria-expanded={isVisible}
        aria-controls="demo-response"
        onClick={() => setIsVisible(!isVisible)}
      >
        {isVisible ? "Ẩn phản hồi mẫu" : "Xem phản hồi mẫu"}
      </button>
      <p id="demo-response" hidden={!isVisible} role="status">
        Phản hồi mô phỏng: 200 OK · Số lượng: 2.
      </p>
    </div>
  );
}
