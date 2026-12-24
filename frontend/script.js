// =====================================
// CONFIGURATION
// =====================================

// Direct file:// opens use local FastAPI; server-hosted UI uses same origin.
const LOCAL_API_BASE = "http://127.0.0.1:8000";
const API_URL = window.location.protocol === "file:"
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

            analysisResult.appendChild(
                createElement(
                    "div",
                    "result-field-value",
                    data
                )
            );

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


        const data = await response.json();


        // Handle API errors
        if (!response.ok) {

            let message = "Unable to analyze resume.";

            if (typeof data.detail === "string") {

                message = data.detail;

            } else if (Array.isArray(data.detail)) {

                message = data.detail
                    .map(error => error.msg || "Invalid input")
                    .join("; ");
            }

            throw new Error(message);
        }


        // Validate response
        if (data.status !== "success") {

            throw new Error(
                data.message || "Analysis was not successful."
            );
        }


        // Display analysis
        displayResults(data.analysis);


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