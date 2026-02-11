const form = document.getElementById("dev-form");
const prompts = Array.from(document.querySelectorAll(".prompt"));
const exportBtn = document.getElementById("export-pdf");
const sheetPreview = document.getElementById("sheet-preview");
const thumbnailInput = document.getElementById("thumbnail");
const thumbnailPreview = document.getElementById("thumbnail-preview");
const thumbnailPrompt = document.getElementById("thumbnail-prompt");
const generateBtn = document.getElementById("generate-thumbnail");
const variantsWrap = document.getElementById("thumbnail-variants");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const wowAudio = document.getElementById("wow-audio");
const lockScreen = document.getElementById("lock-screen");
const lockInput = document.getElementById("lock-input");
const lockSubmit = document.getElementById("lock-submit");
const lockError = document.getElementById("lock-error");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.getElementById("lightbox-close");

const ACCESS_CODE = "ALTERNATIVEF0X";
const ACCESS_KEY = "soon-access-granted";

const state = {
  thumbnailData: "",
  thumbnailType: "",
  thumbnailSource: "",
};

const requiredFields = [
  ["title"],
  ["thumbnail-or-generated"],
  ["reference"],
  ["intro"],
  ["char1-name", "char1-topic", "char1-growth", "char1-social"],
  ["beat1", "connect1", "beat2", "connect2", "beat3", "connect3", "beat4", "connect4", "beat5"],
];

const unlockPrompt = (index) => {
  if (!prompts[index]) return;
  prompts[index].classList.remove("locked");
};

const checkStepCompletion = (index) => {
  const fields = requiredFields[index];
  if (!fields) return false;

  return fields.every((name) => {
    if (name === "thumbnail-or-generated") {
      return Boolean(state.thumbnailData);
    }
    if (name.endsWith("-growth")) {
      return Boolean(form.querySelector(`input[name='${name}']:checked`));
    }
    const input = form.querySelector(`[name='${name}']`);
    if (!input) return false;
    if (input.type === "file") {
      return input.files && input.files.length > 0;
    }
    return input.value.trim().length > 0;
  });
};

const updateUnlocks = () => {
  requiredFields.forEach((_, index) => {
    if (index === 0) return;
    const prevComplete = checkStepCompletion(index - 1);
    if (prevComplete) {
      unlockPrompt(index);
    }
  });

  const allComplete = requiredFields.every((_, index) => checkStepCompletion(index));
  exportBtn.disabled = !allComplete;
  if (allComplete) {
    unlockPrompt(requiredFields.length);
  }

  updateProgress();
  updateSheetPreview();
};

const updateProgress = () => {
  const total = requiredFields.length;
  const completed = requiredFields.filter((_, index) => checkStepCompletion(index)).length;
  const percent = Math.round((completed / total) * 100);
  progressFill.style.width = `${percent}%`;
  progressText.textContent = `${percent}%`;
};

const updateSheetPreview = () => {
  const title = form.title.value.trim();
  const altTitle1 = form["title-alt-1"].value.trim();
  const altTitle2 = form["title-alt-2"].value.trim();
  const reference = form.reference.value.trim();
  const intro = form.intro.value.trim();
  const characters = [
    {
      name: form["char1-name"].value.trim(),
      topic: form["char1-topic"].value.trim(),
      growth: form.querySelector("input[name='char1-growth']:checked")?.value || "",
      social: form["char1-social"].value.trim(),
    },
    {
      name: form["char2-name"].value.trim(),
      topic: form["char2-topic"].value.trim(),
      growth: form.querySelector("input[name='char2-growth']:checked")?.value || "",
      social: form["char2-social"].value.trim(),
    },
    {
      name: form["char3-name"].value.trim(),
      topic: form["char3-topic"].value.trim(),
      growth: form.querySelector("input[name='char3-growth']:checked")?.value || "",
      social: form["char3-social"].value.trim(),
    },
  ].filter((char) => char.name || char.topic || char.growth || char.social);
  const beats = [
    form.beat1.value.trim(),
    form.connect1.value.trim(),
    form.beat2.value.trim(),
    form.connect2.value.trim(),
    form.beat3.value.trim(),
    form.connect3.value.trim(),
    form.beat4.value.trim(),
    form.connect4.value.trim(),
    form.beat5.value.trim(),
  ].filter(Boolean);

  sheetPreview.innerHTML = `
    <h3>Project Sheet</h3>
    <div class="sheet-item"><strong>Title:</strong> <span>${title || "—"}</span></div>
    <div class="sheet-item"><strong>Alt title 1:</strong> <span>${altTitle1 || "—"}</span></div>
    <div class="sheet-item"><strong>Alt title 2:</strong> <span>${altTitle2 || "—"}</span></div>
    <div class="sheet-item"><strong>Thumbnail:</strong> <span>${state.thumbnailData ? (state.thumbnailSource || "Ready") : "—"}</span></div>
    <div class="sheet-item"><strong>Reference:</strong> <span>${reference || "—"}</span></div>
    <div class="sheet-item"><strong>Intro (10s):</strong> <span>${intro || "—"}</span></div>
    <div class="sheet-item"><strong>Main characters:</strong> <span>${
      characters.length
        ? characters
            .map((char) => `${char.name} (${char.topic}) • ${char.growth || "?"} • ${char.social || "-"}`)
            .join(" | ")
        : "—"
    }</span></div>
    <div class="sheet-item"><strong>Story beats:</strong> <span>${beats.length ? beats.join(" ") : "—"}</span></div>
  `;
};

thumbnailInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    state.thumbnailData = reader.result;
    state.thumbnailType = file.type || "image/png";
    state.thumbnailSource = "Uploaded";
    thumbnailPreview.innerHTML = `<img src="${reader.result}" alt="Thumbnail preview" />`;
    variantsWrap.querySelectorAll(".variant").forEach((variant) => variant.classList.remove("selected"));
    updateUnlocks();
  };
  reader.readAsDataURL(file);
});

const clearVariants = () => {
  variantsWrap.innerHTML = "";
};

const showVariantError = (message) => {
  clearVariants();
  const msg = document.createElement("div");
  msg.className = "upload-preview";
  msg.textContent = message;
  variantsWrap.appendChild(msg);
};

const showLoadingIndicator = () => {
  clearVariants();
  const container = document.createElement("div");
  container.className = "loading-indicator";
  container.innerHTML = `
    <div>Generating thumbnails...</div>
    <div class="loading-bar"></div>
  `;
  variantsWrap.appendChild(container);
};

const setVariantSelection = (element, dataUrl) => {
  variantsWrap.querySelectorAll(".variant").forEach((variant) => variant.classList.remove("selected"));
  element.classList.add("selected");
  element.dataset.selected = "true";
  state.thumbnailData = dataUrl;
  state.thumbnailType = "image/png";
  state.thumbnailSource = "Generated";
  thumbnailPreview.innerHTML = `<img src="${dataUrl}" alt="Thumbnail preview" />`;
  updateUnlocks();
};

const setGenerateState = (isLoading) => {
  generateBtn.disabled = isLoading;
  generateBtn.textContent = isLoading ? "GENERATING..." : "GENERATE VARIANTS";
};

const unlockApp = () => {
  lockScreen.classList.add("hidden");
  sessionStorage.setItem(ACCESS_KEY, "true");
};

const handleUnlock = () => {
  const entered = lockInput.value.trim();
  if (entered === ACCESS_CODE) {
    lockError.textContent = "";
    unlockApp();
  } else {
    lockError.textContent = "Incorrect code.";
  }
};

if (sessionStorage.getItem(ACCESS_KEY) === "true") {
  unlockApp();
}

lockSubmit.addEventListener("click", handleUnlock);
lockInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleUnlock();
  }
});

const updateGenerateEnabled = () => {
  generateBtn.disabled = !thumbnailPrompt.value.trim();
};

generateBtn.addEventListener("click", async () => {
  const prompt = thumbnailPrompt.value.trim();
  if (!prompt) return;

  setGenerateState(true);
  showLoadingIndicator();

  try {
    const response = await fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, n: 3, size: "1024x1024", quality: "high" }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const details = errorData.details ? ` ${errorData.details}` : "";
      throw new Error(`${errorData.error || "Failed to generate image."}${details}`);
    }

    const data = await response.json();
    const images = data.images || [];
    if (!images.length) {
      throw new Error("No variants returned");
    }

    clearVariants();
    images.forEach((dataUrl, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "variant";
      button.setAttribute("aria-label", `Variant ${index + 1}`);
      button.innerHTML = `<img src="${dataUrl}" alt="Variant ${index + 1}" />`;
      button.addEventListener("click", () => {
        if (button.classList.contains("selected")) {
          lightboxImage.src = dataUrl;
          lightbox.classList.add("open");
          return;
        }
        variantsWrap.querySelectorAll(".variant").forEach((variant) => variant.removeAttribute("data-selected"));
        setVariantSelection(button, dataUrl);
      });
      button.addEventListener("dblclick", () => {
        lightboxImage.src = dataUrl;
        lightbox.classList.add("open");
      });
      variantsWrap.appendChild(button);
    });
  } catch (error) {
    showVariantError(error?.message || "Generation failed. Try again.");
  } finally {
    setGenerateState(false);
  }
});

form.addEventListener("input", updateUnlocks);
form.addEventListener("change", updateUnlocks);
thumbnailPrompt.addEventListener("input", updateGenerateEnabled);

const buildPdf = () => {
  wowAudio?.play?.();
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginBottom = 16;

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - marginBottom) {
      doc.addPage();
      y = 18;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Soon YouTube Video Development Sheet", 14, 18);

  let y = 30;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  const writeWrappedText = (text, x, maxWidth) => {
    const lines = doc.splitTextToSize(text || "—", maxWidth);
    const lineHeight = 6;
    const blockHeight = lines.length * lineHeight;
    ensureSpace(blockHeight + 4);
    doc.text(lines, x, y);
    y += blockHeight + 4;
  };

  doc.setFont("helvetica", "bold");
  doc.text("Title:", 14, y);
  doc.setFont("helvetica", "normal");
  y += 8;
  writeWrappedText(form.title.value.trim(), 14, 180);
  const altTitle1 = form["title-alt-1"].value.trim();
  const altTitle2 = form["title-alt-2"].value.trim();
  if (altTitle1) {
    doc.setFontSize(11);
    writeWrappedText(`Alt title 1: ${altTitle1}`, 14, 180);
    doc.setFontSize(12);
  }
  if (altTitle2) {
    doc.setFontSize(11);
    writeWrappedText(`Alt title 2: ${altTitle2}`, 14, 180);
    doc.setFontSize(12);
  }

  if (state.thumbnailData) {
    ensureSpace(80);
    doc.setFont("helvetica", "bold");
    doc.text("Thumbnail:", 14, y);
    doc.setFont("helvetica", "normal");
    y += 4;
    try {
      const format = state.thumbnailType.includes("png") ? "PNG" : "JPEG";
      const props = doc.getImageProperties(state.thumbnailData);
      const boxW = 120;
      const boxH = 70;
      const ratio = props.width / props.height;
      let drawW = boxW;
      let drawH = boxH;
      if (ratio > boxW / boxH) {
        drawW = boxW;
        drawH = boxW / ratio;
      } else {
        drawH = boxH;
        drawW = boxH * ratio;
      }
      const drawX = 14 + (boxW - drawW) / 2;
      const drawY = y + 6 + (boxH - drawH) / 2;
      doc.rect(14, y + 6, boxW, boxH);
      doc.addImage(state.thumbnailData, format, drawX, drawY, drawW, drawH);
    } catch (error) {
      doc.text("[Thumbnail attached in app]", 14, y + 10);
    }
    y += 84;
  }

  ensureSpace(16);
  doc.setFont("helvetica", "bold");
  doc.text("Reference:", 14, y);
  doc.setFont("helvetica", "normal");
  y += 8;
  writeWrappedText(form.reference.value.trim(), 14, 180);

  ensureSpace(30);
  doc.setFont("helvetica", "bold");
  doc.text("Intro:", 14, y);
  doc.setFont("helvetica", "normal");
  y += 8;
  writeWrappedText(form.intro.value.trim(), 14, 180);

  ensureSpace(24);
  doc.setFont("helvetica", "bold");
  doc.text("Main characters:", 14, y);
  doc.setFont("helvetica", "normal");
  y += 8;
  const pdfChars = [
    {
      name: form["char1-name"].value.trim(),
      topic: form["char1-topic"].value.trim(),
      growth: form.querySelector("input[name='char1-growth']:checked")?.value || "",
      social: form["char1-social"].value.trim(),
    },
    {
      name: form["char2-name"].value.trim(),
      topic: form["char2-topic"].value.trim(),
      growth: form.querySelector("input[name='char2-growth']:checked")?.value || "",
      social: form["char2-social"].value.trim(),
    },
    {
      name: form["char3-name"].value.trim(),
      topic: form["char3-topic"].value.trim(),
      growth: form.querySelector("input[name='char3-growth']:checked")?.value || "",
      social: form["char3-social"].value.trim(),
    },
  ].filter((char) => char.name || char.topic || char.growth || char.social);

  if (!pdfChars.length) {
    writeWrappedText("—", 18, 176);
  } else {
    pdfChars.forEach((char, index) => {
      const growthLabel =
        char.growth === "Yes" ? "good for growth" : char.growth === "No" ? "not good for growth" : "?";
      const line = `${index + 1}. ${char.name} — ${char.topic} — ${growthLabel} — ${char.social || "-"}`;
      doc.setFontSize(11);
      writeWrappedText(line, 18, 176);
      doc.setFontSize(12);
    });
    y += 4;
  }

  ensureSpace(20);
  doc.setFont("helvetica", "bold");
  doc.text("Story beats:", 14, y);
  doc.setFont("helvetica", "normal");
  y += 10;
  const beats = [
    form.beat1.value.trim(),
    form.beat2.value.trim(),
    form.beat3.value.trim(),
    form.beat4.value.trim(),
    form.beat5.value.trim(),
  ];
  const connectors = [
    form.connect1.value.trim(),
    form.connect2.value.trim(),
    form.connect3.value.trim(),
    form.connect4.value.trim(),
  ];

  const startX = 14;
  const maxW = 180;
  const beatW = maxW;
  const connW = 110;
  const beatPad = 4;
  const connPad = 3;
  const beatFont = 10;
  const connFont = 8;
  const lineGap = 4;

  const drawWrappedBox = (x, yPos, w, text, fontSize, pad) => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text || "-", w - pad * 2);
    const lineHeight = fontSize * 0.36 + 6;
    const boxH = lines.length * lineHeight + pad * 2;
    doc.rect(x, yPos, w, boxH);
    doc.text(lines, x + pad, yPos + pad + lineHeight - 4);
    return boxH;
  };

  const drawDownArrow = (x, yPos, length) => {
    doc.line(x, yPos, x, yPos + length);
    doc.line(x - 2, yPos + length - 3, x, yPos + length);
    doc.line(x + 2, yPos + length - 3, x, yPos + length);
  };

  doc.setFont("helvetica", "normal");
  beats.forEach((beat, index) => {
    ensureSpace(40);
    const beatH = drawWrappedBox(startX, y, beatW, beat, beatFont, beatPad);
    y += beatH + lineGap;
    if (index < connectors.length) {
      const arrowX = startX + beatW / 2;
      drawDownArrow(arrowX, y, 6);
      y += 8;
      const connX = startX + (beatW - connW) / 2;
      const connH = drawWrappedBox(connX, y, connW, connectors[index] || "BUT/THEREFORE", connFont, connPad);
      y += connH + lineGap;
      drawDownArrow(arrowX, y, 6);
      y += 10;
    }
  });

  doc.save(`soon-youtube-sheet-${Date.now()}.pdf`);
};

exportBtn.addEventListener("click", buildPdf);

updateUnlocks();
updateGenerateEnabled();

lightboxClose.addEventListener("click", () => lightbox.classList.remove("open"));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.classList.remove("open");
  }
});
