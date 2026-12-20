
const $ = id => document.getElementById(id);

$("year").textContent = new Date().getFullYear();

$("menuBtn").addEventListener("click", () => {
  $("navigation").classList.toggle("open");
});

let activeCategory = "all";

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;

    document.querySelectorAll(".filter").forEach(b =>
      b.classList.remove("active")
    );
    button.classList.add("active");
    filterTools();
  });
});

$("searchInput").addEventListener("input", filterTools);

function filterTools() {
  const query = $("searchInput").value.toLowerCase();
  let count = 0;

  document.querySelectorAll(".tool-card").forEach(card => {
    const category = card.dataset.category;
    const matchesCategory =
      activeCategory === "all" || activeCategory === category;
    const matchesText = card.innerText.toLowerCase().includes(query);

    card.hidden = !(matchesCategory && matchesText);
    if (!card.hidden) count++;
  });

  $("noResults").hidden = count > 0;
}

function closeTool() {
  $("toolModal").hidden = true;
  $("toolBody").innerHTML = "";
}

function showResult(html) {
  $("toolBody").querySelector(".result")?.remove();
  $("toolBody").insertAdjacentHTML("beforeend",
    `<div class="result">${html}</div>`);
}

function formField(label, id, type = "number") {
  return `
    <div>
      <label for="${id}">${label}</label>
      <input id="${id}" type="${type}" required>
    </div>
  `;
}

function openTool(tool) {
  const titles = {
    age: "Age Calculator",
    emi: "EMI Calculator",
    gst: "GST Calculator",
    percentage: "Percentage Calculator",
    bmi: "BMI Calculator",
    word: "Word Counter",
    qr: "QR Code Generator",
    image: "Image Compressor",
    unit: "Unit Converter"
  };

  $("toolTitle").textContent = titles[tool];
  $("toolBody").innerHTML = "";

  const forms = {
    age: `
      <div class="tool-form">
        ${formField("Date of Birth", "dob", "date")}
        <button onclick="calculateAge()">Calculate Age</button>
      </div>`,

    emi: `
      <div class="tool-form">
        ${formField("Loan Amount (₹)", "loan")}
        ${formField("Annual Interest Rate (%)", "rate")}
        ${formField("Tenure (Years)", "years")}
        <button onclick="calculateEMI()">Calculate EMI</button>
      </div>`,

    gst: `
      <div class="tool-form">
        ${formField("Amount (₹)", "amount")}
        <label for="gstRate">GST Rate</label>
        <select id="gstRate">
          <option value="5">5%</option>
          <option value="12">12%</option>
          <option value="18" selected>18%</option>
          <option value="28">28%</option>
        </select>
        <button onclick="calculateGST()">Calculate GST</button>
      </div>`,

    percentage: `
      <div class="tool-form">
        ${formField("Percentage (%)", "percent")}
        ${formField("Total Number", "total")}
        <button onclick="calculatePercentage()">Calculate</button>
      </div>`,

    bmi: `
      <div class="tool-form">
        ${formField("Weight (kg)", "weight")}
        ${formField("Height (cm)", "height")}
        <button onclick="calculateBMI()">Calculate BMI</button>
      </div>`,

    word: `
      <div class="tool-form">
        <label for="textInput">Enter Your Text</label>
        <textarea id="textInput" rows="6" oninput="countWords()"></textarea>
        <p id="wordResult">Words: 0 | Characters: 0</p>
      </div>`,

    qr: `
      <div class="tool-form">
        <label for="qrInput">Enter Text or URL</label>
        <input id="qrInput" type="text">
        <button onclick="generateQR()">Generate QR</button>
      </div>`,

    image: `
      <div class="tool-form">
        <label for="imageInput">Select Image</label>
        <input type="file" id="imageInput" accept="image/*">
        <label for="quality">Quality (20–95%)</label>
        <input type="range" id="quality" min="20" max="95" value="75">
        <button onclick="compressImage()">Compress Image</button>
      </div>`,

    unit: `
      <div class="tool-form">
        <label for="unitType">Conversion Type</label>
        <select id="unitType" onchange="updateUnits()">
          <option value="length">Length</option>
          <option value="weight">Weight</option>
          <option value="temperature">Temperature</option>
        </select>
        ${formField("Value", "unitValue")}
        <label for="unitFrom">From</label>
        <select id="unitFrom"></select>
        <label for="unitTo">To</label>
        <select id="unitTo"></select>
        <button onclick="convertUnit()">Convert</button>
      </div>`
  };

  $("toolBody").innerHTML = forms[tool];
  $("toolModal").hidden = false;

  if (tool === "unit") updateUnits();
}

function getNumber(id) {
  const el = $(id);
  if (!el || el.value.trim() === "") return NaN;
  return Number(el.value);
}

function validPositive(...values) {
  return values.every(v => Number.isFinite(v) && v > 0);
}

function calculateAge() {
  const value = $("dob").value;
  if (!value) return showResult("Please enter your date of birth.");

  const birth = new Date(value + "T00:00:00");
  const today = new Date();

  if (birth > today) return showResult("Birth date cannot be in the future.");

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  showResult(`<strong>${years} Years ${months} Months ${days} Days</strong>`);
}

function calculateEMI() {
  const p = getNumber("loan");
  const annual = getNumber("rate");
  const years = getNumber("years");

  if (!validPositive(p, years) || !Number.isFinite(annual) || annual < 0) {
    return showResult("Enter a valid loan amount, interest rate and tenure.");
  }

  const r = annual / 1200;
  const n = years * 12;
  const emi = r === 0 ? p / n :
    p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);

  const total = emi * n;

  showResult(`
    Monthly EMI<strong>₹${emi.toFixed(2)}</strong>
    Total Payment: ₹${total.toFixed(2)}<br>
    Total Interest: ₹${(total - p).toFixed(2)}
  `);
}

function calculateGST() {
  const amount = getNumber("amount");
  const rate = getNumber("gstRate");

  if (!validPositive(amount) || !Number.isFinite(rate)) {
    return showResult("Enter a valid amount.");
  }

  const gst = amount * rate / 100;

  showResult(`
    GST Amount<strong>₹${gst.toFixed(2)}</strong>
    Total Amount: ₹${(amount + gst).toFixed(2)}
  `);
}

function calculatePercentage() {
  const p = getNumber("percent");
  const total = getNumber("total");

  if (!Number.isFinite(p) || !Number.isFinite(total)) {
    return showResult("Enter both values.");
  }

  showResult(`<strong>${(p * total / 100).toFixed(2)}</strong>`);
}

function calculateBMI() {
  const weight = getNumber("weight");
  const height = getNumber("height") / 100;

  if (!validPositive(weight, height)) {
    return showResult("Enter valid weight and height.");
  }

  const bmi = weight / (height * height);
  const category = bmi < 18.5 ? "Underweight" :
    bmi < 25 ? "Normal range" :
    bmi < 30 ? "Overweight" : "Obesity range";

  showResult(`BMI<strong>${bmi.toFixed(1)}</strong>${category}`);
}

function countWords() {
  const text = $("textInput").value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const characters = text.length;

  $("wordResult").textContent =
    `Words: ${words} | Characters: ${characters} | Without spaces: ${text.replace(/\s/g, "").length}`;
}

function generateQR() {
  const text = $("qrInput").value.trim();

  if (!text) return showResult("Please enter some text or URL.");

  const url = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" +
    encodeURIComponent(text);

  showResult(`
    <img class="preview" src="${url}" alt="Generated QR Code">
    <a href="${url}" target="_blank" rel="noopener">Open / Save QR Code</a>
  `);
}

function compressImage() {
  const file = $("imageInput").files[0];

  if (!file || !file.type.startsWith("image/")) {
    return showResult("Please select a valid image.");
  }

  const reader = new FileReader();

  reader.onload = event => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(blob => {
        if (!blob) return showResult("Image compression failed.");

        const url = URL.createObjectURL(blob);

        showResult(`
          Original: ${(file.size / 1024).toFixed(1)} KB<br>
          Compressed: ${(blob.size / 1024).toFixed(1)} KB<br>
          <a href="${url}" download="compressed-image.jpg">Download Image</a>
        `);
      }, "image/jpeg", getNumber("quality") / 100);
    };

    img.onerror = () => showResult("Could not read this image.");
    img.src = event.target.result;
  };

  reader.onerror = () => showResult("Could not load this file.");
  reader.readAsDataURL(file);
}

const units = {
  length: { m: 1, km: 1000, cm: .01, mm: .001, ft: .3048, in: .0254 },
  weight: { kg: 1, g: .001, mg: .000001, lb: .45359237, oz: .028349523125 },
  temperature: { C: 1, F: 1, K: 1 }
};

function updateUnits() {
  const type = $("unitType").value;
  const list = Object.keys(units[type]);

  $("unitFrom").innerHTML = list.map(u =>
    `<option value="${u}">${u}</option>`).join("");

  $("unitTo").innerHTML = list.map(u =>
    `<option value="${u}">${u}</option>`).join("");

  $("unitTo").value = type === "length" ? "km" :
    type === "weight" ? "kg" : "F";
}

function convertUnit() {
  const value = getNumber("unitValue");
  const type = $("unitType").value;
  const from = $("unitFrom").value;
  const to = $("unitTo").value;

  if (!Number.isFinite(value)) return showResult("Enter a valid value.");

  let answer;

  if (type === "temperature") {
    const c = from === "C" ? value :
      from === "F" ? (value - 32) * 5 / 9 :
      value - 273.15;

    answer = to === "C" ? c :
      to === "F" ? c * 9 / 5 + 32 : c + 273.15;
  } else {
    answer = value * units[type][from] / units[type][to];
  }

  showResult(`<strong>${Number(answer.toPrecision(9))} ${to}</strong>`);
}

$("toolModal").addEventListener("click", event => {
  if (event.target === $("toolModal")) closeTool();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeTool();
});


