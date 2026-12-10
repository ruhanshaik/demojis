const SHEETS_WEB_APP_URL = "";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#enrollment-form");
  const status = document.querySelector("#enrollment-status");

  if (!form || !status) return;

  const submitButton = form.querySelector('button[type="submit"]');

  function showStatus(message, state) {
    status.textContent = message;
    status.dataset.state = state;
    status.hidden = false;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    if (!SHEETS_WEB_APP_URL) {
      showStatus("The enrollment form is not connected yet. Please contact the school office to send your enquiry.", "error");
      return;
    }

    let endpoint;
    try {
      endpoint = new URL(SHEETS_WEB_APP_URL);
      if (endpoint.protocol !== "https:" || endpoint.hostname !== "script.google.com") {
        throw new Error("The Apps Script URL must use https://script.google.com.");
      }
    } catch (error) {
      showStatus("The enrollment form is not configured correctly. Please contact the school office.", "error");
      return;
    }

    const requestId = window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const formData = new FormData(form);
    const payload = {
      requestId,
      studentName: String(formData.get("studentName") || "").trim(),
      parentName: String(formData.get("parentName") || "").trim(),
      mobile: String(formData.get("mobile") || "").trim(),
      age: String(formData.get("age") || "").trim(),
      currentSchool: String(formData.get("currentSchool") || "").trim(),
      grade: String(formData.get("grade") || "").trim(),
      homeAddress: String(formData.get("homeAddress") || "").trim(),
      consent: formData.get("consent") === "on",
      website: String(formData.get("website") || "").trim()
    };
    const frame = document.createElement("iframe");
    const transport = document.createElement("form");
    const responseField = document.createElement("input");
    let timeoutId;
    let finished = false;

    frame.name = `enrollment-response-${requestId}`;
    frame.title = "Enrollment submission response";
    frame.hidden = true;
    transport.method = "post";
    transport.action = endpoint.href;
    transport.target = frame.name;
    responseField.type = "hidden";
    responseField.name = "payload";
    responseField.value = JSON.stringify(payload);
    transport.append(responseField);

    function finish() {
      if (finished) return;
      finished = true;
      window.clearTimeout(timeoutId);
      window.removeEventListener("message", handleResponse);
      frame.remove();
      transport.remove();
      submitButton.disabled = false;
    }

    function handleResponse(messageEvent) {
      const response = messageEvent.data;
      if (!response || response.type !== "enrollment-sheet-result" || response.requestId !== requestId) return;

      finish();
      if (response.ok === true) {
        showStatus(response.message || "Thank you. Your enrollment enquiry has been sent.", "success");
        form.reset();
      } else {
        showStatus(response.message || "We couldn’t save your enquiry. Please try again or contact the school office.", "error");
      }
    }

    submitButton.disabled = true;
    showStatus("Sending your enrollment enquiry…", "pending");
    window.addEventListener("message", handleResponse);
    document.body.append(frame, transport);
    timeoutId = window.setTimeout(() => {
      finish();
      showStatus("We couldn’t confirm that your enquiry was saved. Please contact the school office before submitting again.", "error");
    }, 45000);
    transport.submit();
  });
});
