// =====================================
// CONFIGURATION
// =====================================

// Direct file:// opens use local FastAPI; server-hosted UI uses same origin.
const LOCAL_API_BASE = "http://127.0.0.1:8000";
const API_URL = window.location.protocol === "file:" || window.location.port === "5500"
    ? `${LOCAL_API_BASE}/api/analyze`
    : "/api/analyze";

const MAX_FILE_SIZE = 5 * 1024 * 1024;


// =====================================
// DOM ELEMENTS
// =====================================

const analysisForm = document.getElementById("analysisForm");

const resumeFile = document.getElementById("resumeFile");

const uploadArea = document.getElementById("uploadArea");

const filePreview = document.getElementById("filePreview");

const fileName = document.getElementById("fileName");

const fileSize = document.getElementById("fileSize");

const removeFile = document.getElementById("removeFile");

const jobDescription = document.getElementById("jobDescription");

const characterCount = document.getElementById("characterCount");

const analyzeButton = document.getElementById("analyzeButton");

const buttonText = document.getElementById("buttonText");

const buttonArrow = document.getElementById("buttonArrow");

const loadingSection = document.getElementById("loadingSection");

const errorMessage = document.getElementById("errorMessage");

const resultsSection = document.getElementById("resultsSection");

const analysisResult = document.getElementById("analysisResult");

const newAnalysis = document.getElementById("newAnalysis");


// =====================================
// STATE
// =====================================

let selectedFile = null;


// =====================================
// HELPER FUNCTIONS
// =====================================

function formatFileSize(bytes) {

    if (bytes < 1024) {
        return `${bytes} Bytes`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}


function showError(message) {

    errorMessage.textContent = message;

    errorMessage.classList.remove("hidden");
}


function hideError() {

    errorMessage.textContent = "";

    errorMessage.classList.add("hidden");
}


function setLoading(isLoading) {

    analyzeButton.disabled = isLoading;

    if (isLoading) {

        buttonText.textContent = "Analyzing Resume...";

        buttonArrow.textContent = "◌";

        loadingSection.classList.remove("hidden");

    } else {

        buttonText.textContent = "Generate Career Analysis";

        buttonArrow.textContent = "→";

        loadingSection.classList.add("hidden");
    }

}


// =====================================
// FILE VALIDATION
// =====================================

function validateFile(file) {

    if (!file) {
        showError("Please select a resume file.");
        return false;
    }

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {

        showError(
            "Invalid file format. Please upload a PDF or DOCX file."
        );

        return false;
    }

    if (file.size > MAX_FILE_SIZE) {

        showError(
            "File size exceeds 5 MB. Please upload a smaller file."
        );

        return false;
    }

    if (file.size === 0) {

        showError("The selected file is empty.");

        return false;
    }

    return true;
}


// =====================================
// HANDLE FILE SELECTION
// =====================================

function handleFile(file) {

    hideError();

    if (!validateFile(file)) {
        return;
    }

    selectedFile = file;

    fileName.textContent = file.name;

    fileSize.textContent = formatFileSize(file.size);

    filePreview.classList.remove("hidden");

    uploadArea.classList.add("hidden");
}


// =====================================
// UPLOAD AREA EVENTS
// =====================================

uploadArea.addEventListener("click", () => {

    resumeFile.click();

});


uploadArea.addEventListener("keydown", (event) => {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        resumeFile.click();
    }

});


resumeFile.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (file) {
        handleFile(file);
    }

});


// =====================================
// DRAG AND DROP
// =====================================

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    uploadArea.classList.add("dragover");

});


uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("dragover");

});


uploadArea.addEventListener("drop", (event) => {

    event.preventDefault();

    uploadArea.classList.remove("dragover");

    const file = event.dataTransfer.files[0];

    if (file) {
        handleFile(file);
    }

});


// =====================================
// REMOVE FILE
// =====================================

removeFile.addEventListener("click", () => {

    selectedFile = null;

    resumeFile.value = "";

    filePreview.classList.add("hidden");

    uploadArea.classList.remove("hidden");

    hideError();

});


// =====================================
// CHARACTER COUNTER
// =====================================

jobDescription.addEventListener("input", () => {

    const count = jobDescription.value.length;

    characterCount.textContent = `${count} characters`;

});


// =====================================
// SAFE RESULT RENDERING
// =====================================

// Create an element with safe text content
function createElement(tag, className, text = "") {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    element.textContent = String(text);

    return element;
}


// Convert field names into readable titles
function formatTitle(key) {

    return key
        .replace(/_/g, " ")
        .replace(/\b\w/g, character => character.toUpperCase());
}


// Render arrays
function renderArray(items, container) {

    if (items.length === 0) {

        container.appendChild(
            createElement("p", "", "No information available.")
        );

        return;
    }

    const allStrings = items.every(
        item => typeof item === "string"
    );

    if (allStrings) {

        const tagsContainer = createElement(
            "div",
            "skill-tags"
        );

        items.forEach(item => {

            tagsContainer.appendChild(
                createElement("span", "skill-tag", item)
            );

        });

        container.appendChild(tagsContainer);

        return;
    }

    const list = createElement("ul", "result-list");

    items.forEach(item => {

        const listItem = document.createElement("li");

        if (item !== null && typeof item === "object") {

            renderObject(item, listItem);

        } else {

            listItem.textContent = String(item);
        }

        list.appendChild(listItem);

    });

    container.appendChild(list);
}


// Render objects recursively
function renderObject(data, container) {

    Object.entries(data).forEach(([key, value]) => {

        const field = createElement(
            "div",
            "result-field"
        );

        const title = createElement(
            "div",
            "result-field-title",
            formatTitle(key)
        );

        field.appendChild(title);

        if (Array.isArray(value)) {

            renderArray(value, field);

        } else if (
            value !== null &&
            typeof value === "object"
        ) {

            renderObject(value, field);

        } else {

            const displayValue =
                value === null ? "Not available" : String(value);

            field.appendChild(
                createElement(
                    "div",
                    "result-field-value",
                    displayValue
                )
            );
        }

        container.appendChild(field);

    });

}


// =====================================
// AI REPORT (MARKDOWN) RENDERING
// =====================================

// Add text with **bold**, *italic* and `code`, using safe DOM nodes only
function appendInline(element, text) {

    const pattern = /(\*\*.+?\*\*|`[^`]+`|\*[^*\s](?:[^*]*[^*\s])?\*)/g;

    text.split(pattern).forEach((part, index) => {

        if (!part) {
            return;
        }

        // Odd indexes are the formatted parts
        if (index % 2 === 0) {
            element.append(part);
            return;
        }

        const isBold = part.startsWith("**");
        const tag = isBold ? "strong" : part.startsWith("`") ? "code" : "em";
        const size = isBold ? 2 : 1;
        const child = document.createElement(tag);

        appendInline(child, part.slice(size, -size));
        element.appendChild(child);

    });

}


function renderReport(markdown, container) {

    const report = createElement("div", "report");

    // Show 66.66666666666666% as 66.67%
    const lines = String(markdown)
        .replace(/\d+\.\d{3,}(?=\s*%)/g, value => String(Number(Number(value).toFixed(2))))
        .split(/\r?\n/);

    let section = report;
    let lists = [];          // open lists, one per indent level
    let table = null;

    const splitRow = row => row.trim().replace(/^\||\|$/g, "").split("|");

    lines.forEach((raw, i) => {

        const line = raw.trim();
        let match;

        // Table rows
        if (line.startsWith("|")) {

            if (/^[|\s:-]+$/.test(line)) {
                return;
            }

            const isHead = !table;

            if (isHead) {
                const wrapper = createElement("div", "report-table");
                table = document.createElement("table");
                wrapper.appendChild(table);
                section.appendChild(wrapper);
                lists = [];
            }

            const row = table.insertRow();

            splitRow(line).forEach(cell => {
                const td = document.createElement(isHead ? "th" : "td");
                appendInline(td, cell.trim());
                row.appendChild(td);
            });

            return;
        }

        table = null;

        // Blank lines and --- separators
        if (!line || /^([-*_])\1{2,}$/.test(line)) {
            return;
        }

        // Headings: each main heading starts a new section block
        if ((match = line.match(/^(#{1,6})\s+(.*)$/))) {

            const isMain = match[1].length <= 3;

            if (isMain) {
                section = createElement("section", "report-section");
                report.appendChild(section);
            }

            const heading = document.createElement(isMain ? "h4" : "h5");
            appendInline(heading, match[2].replace(/\*\*/g, ""));
            section.appendChild(heading);
            lists = [];
            return;
        }

        // Bullet and numbered lists (with nesting)
        if ((match = raw.match(/^(\s*)([-*+•]|\d+[.)])\s+(.*)$/))) {

            const indent = match[1].length;
            const tag = /\d/.test(match[2]) ? "ol" : "ul";

            while (lists.length && indent < lists[lists.length - 1].indent) {
                lists.pop();
            }

            let current = lists[lists.length - 1];

            if (current && indent === current.indent && current.element.tagName.toLowerCase() !== tag) {
                lists.pop();
                current = lists[lists.length - 1];
            }

            if (!current || indent > current.indent) {
                const element = document.createElement(tag);

                if (tag === "ol") {
                    element.start = parseInt(match[2], 10);
                }

                (current ? current.element.lastElementChild : section).appendChild(element);
                current = { indent, element };
                lists.push(current);
            }

            const item = document.createElement("li");
            appendInline(item, match[3]);
            current.element.appendChild(item);
            return;
        }

        // A line that is only bold text is a sub-heading
        if ((match = line.match(/^\*\*([^*]+)\*\*:?$/))) {
            section.appendChild(createElement("h5", "", match[1].replace(/:$/, "")));
            lists = [];
            return;
        }

        const paragraph = document.createElement("p");
        appendInline(paragraph, line);
        section.appendChild(paragraph);
        lists = [];

    });

    container.appendChild(report);

}


// Main render function
function displayResults(data) {

    analysisResult.replaceChildren();

    // Handle JSON strings
    if (typeof data === "string") {

        let cleanedData = data.trim();

        // Remove optional Markdown JSON fences
        cleanedData = cleanedData
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "");

        try {

            data = JSON.parse(cleanedData);

        } catch {

            renderReport(data, analysisResult);

            resultsSection.classList.remove("hidden");

            resultsSection.scrollIntoView({
                behavior: "smooth"
            });

            return;
        }
    }

    if (Array.isArray(data)) {

        renderArray(data, analysisResult);

    } else if (
        data !== null &&
        typeof data === "object"
    ) {

        renderObject(data, analysisResult);

    } else {

        analysisResult.appendChild(
            createElement(
                "p",
                "",
                data == null ? "No analysis returned." : data
            )
        );
    }

    resultsSection.classList.remove("hidden");

    resultsSection.scrollIntoView({
        behavior: "smooth"
    });

}


// =====================================
// SUBMIT ANALYSIS
// =====================================

analysisForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    hideError();

    resultsSection.classList.add("hidden");

    analysisResult.replaceChildren();


    // Validate resume
    if (!validateFile(selectedFile)) {
        return;
    }


    // Validate job description
    const jdText = jobDescription.value.trim();

    if (!jdText) {

        showError(
            "Please enter a job description before continuing."
        );

        jobDescription.focus();

        return;
    }


    // Prepare form data
    const formData = new FormData();

    formData.append(
        "resume",
        selectedFile,
        selectedFile.name
    );

    formData.append(
        "jd_text",
        jdText
    );


    // Start loading
    setLoading(true);


    try {

        const response = await fetch(API_URL, {

            method: "POST",

            body: formData

        });


        // Handle validation errors returned as JSON before streaming starts.
        if (!response.ok) {
            let message = "Unable to analyze resume.";
            try {
                const errorData = await response.json();
                if (typeof errorData.detail === "string") {
                    message = errorData.detail;
                } else if (Array.isArray(errorData.detail)) {
                    message = errorData.detail.map(e => e.msg || "Invalid input").join("; ");
                }
            } catch (_) { /* Keep default error message. */ }
            throw new Error(message);
        }
        if (!response.body) {
            throw new Error("This browser does not support response streaming.");
        }

        // Display each new chunk as the model generates its answer.
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let fullText = "";
        let renderScheduled = false;
        resultsSection.classList.remove("hidden");
        resultsSection.scrollIntoView({ behavior: "smooth" });
        loadingSection.classList.add("hidden");

        function updateReport() {
            renderScheduled = false;
            analysisResult.replaceChildren();
            // Completion marker is for backend verification, not the UI.
            const visibleText = fullText.replace(/\[REPORT_COMPLETE\]/g, "");
            renderReport(visibleText, analysisResult);
        }
        function scheduleRender() {
            if (!renderScheduled) {
                renderScheduled = true;
                requestAnimationFrame(updateReport);
            }
        }

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            fullText += decoder.decode(value, { stream: true });
            scheduleRender();
        }
        fullText += decoder.decode();
        updateReport();
        if (!fullText.trim()) {
            throw new Error("The server returned an empty analysis.");
        }
        if (fullText.includes("Error: Resume analysis failed.")) {
            throw new Error("Resume analysis failed while streaming. Please try again.");
        }
    } catch (error) {

        console.error("Analysis Error:", error);

        const message = error instanceof TypeError
            ? "Cannot reach the FastAPI server. Start it with: python -m uvicorn api.main:app --reload"
            : (error.message || "Something went wrong. Please try again.");
        showError(message);

    } finally {

        setLoading(false);

    }

});


// =====================================
// NEW ANALYSIS
// =====================================

newAnalysis.addEventListener("click", () => {

    analysisForm.reset();

    selectedFile = null;

    resumeFile.value = "";

    filePreview.classList.add("hidden");

    uploadArea.classList.remove("hidden");

    characterCount.textContent = "0 characters";

    resultsSection.classList.add("hidden");

    analysisResult.replaceChildren();

    hideError();

    document.getElementById("analyzer").scrollIntoView({
        behavior: "smooth"
    });

});