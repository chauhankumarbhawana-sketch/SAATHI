let uploadedFile = null;


// ===============================
// LOAD SAVED CHAT
// ===============================

window.onload = function () {

    const oldChat = localStorage.getItem("saathi_chat");

    if (oldChat) {
        document.getElementById("chat-box").innerHTML = oldChat;
    }

};


// ===============================
// SAVE CHAT
// ===============================

function saveChat() {

    const chatBox =
        document.getElementById("chat-box");

    localStorage.setItem(
        "saathi_chat",
        chatBox.innerHTML
    );

}


// ===============================
// FORMAT SAATHI RESPONSE
// ===============================

function formatResponse(text) {

    if (!text) {
        return "";
    }

    let formatted = text;

    // Escape HTML first
    formatted = formatted
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");


    // Headings
    formatted = formatted.replace(
        /^### (.*)$/gm,
        '<h4>$1</h4>'
    );

    formatted = formatted.replace(
        /^## (.*)$/gm,
        '<h3>$1</h3>'
    );

    formatted = formatted.replace(
        /^# (.*)$/gm,
        '<h2>$1</h2>'
    );


    // Bold
    formatted = formatted.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );


    // Italic
    formatted = formatted.replace(
        /(?<!\*)\*([^*]+)\*(?!\*)/g,
        "<em>$1</em>"
    );


    // Bullet lists
    formatted = formatted.replace(
        /^[-*] (.*)$/gm,
        "<li>$1</li>"
    );


    // Group consecutive list items
    formatted = formatted.replace(
        /(<li>.*?<\/li>(?:\s*<li>.*?<\/li>)*)/gs,
        "<ul>$1</ul>"
    );


    // Numbered lists
    formatted = formatted.replace(
        /^\d+\.\s+(.*)$/gm,
        "<li>$1</li>"
    );


    // Convert remaining line breaks
    formatted = formatted.replace(
        /\n{2,}/g,
        "<br><br>"
    );

    formatted = formatted.replace(
        /\n/g,
        "<br>"
    );


    return formatted;
}


// ===============================
// OPEN ASSISTANT
// ===============================

function openAssistant() {

    document
        .getElementById("chat-container")
        .scrollIntoView({
            behavior: "smooth"
        });

    setTimeout(function () {

        document
            .getElementById("user-input")
            .focus();

    }, 500);

}


// ===============================
// FIND SCHEME
// ===============================

function findScheme() {

    document
        .getElementById("chat-container")
        .scrollIntoView({
            behavior: "smooth"
        });

    document.getElementById("user-input").value =
        "I want to find government schemes I may be eligible for. Please ask me questions one by one.";

    sendMessage();

}


// ===============================
// DOCUMENT HELP
// ===============================

function documentHelp() {

    document
        .getElementById("chat-container")
        .scrollIntoView({
            behavior: "smooth"
        });

    setTimeout(function () {

        document
            .getElementById("document-upload")
            .click();

    }, 500);

}


// ===============================
// DOCUMENT SELECTED
// ===============================

document
    .getElementById("document-upload")
    .addEventListener("change", function () {

        uploadedFile = this.files[0];

        if (!uploadedFile) {
            return;
        }

        const chatBox =
            document.getElementById("chat-box");

        chatBox.innerHTML += `
<div class="bot-message upload-message">
    <span>📄 <strong>Document uploaded</strong></span>
    <small>${uploadedFile.name}</small>
</div>
`;

        chatBox.scrollTop =
            chatBox.scrollHeight;

        saveChat();

    });


// ===============================
// SEND MESSAGE
// ===============================

async function sendMessage() {

    const input =
        document.getElementById("user-input");

    const chatBox =
        document.getElementById("chat-box");

    const message =
        input.value.trim();

    if (!message) {
        return;
    }


    // User message

    chatBox.innerHTML += `
<div class="user-message">
    <span>${message}</span>
</div>
`;

    input.value = "";


    // Typing indicator

    chatBox.innerHTML += `
<div class="bot-message" id="typing">
    <span>SAATHI is typing...</span>
</div>
`;

    chatBox.scrollTop =
        chatBox.scrollHeight;


    try {

        let response;


        // ===========================
        // DOCUMENT MODE
        // ===========================

        if (uploadedFile) {

            const formData =
                new FormData();

            formData.append(
                "file",
                uploadedFile
            );

            response = await fetch(
                "http://127.0.0.1:5000/upload-document",
                {
                    method: "POST",
                    body: formData
                }
            );

        }


        // ===========================
        // NORMAL CHAT MODE
        // ===========================

        else {

            response = await fetch(
                "http://127.0.0.1:5000/chat",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        message: message
                    })
                }
            );

        }


        const data =
            await response.json();


        console.log(
            "SAATHI response:",
            data
        );


        // Remove typing

        const typingElement =
            document.getElementById("typing");

        if (typingElement) {
            typingElement.remove();
        }


        // ===========================
        // SUCCESS
        // ===========================

        if (response.ok && data.reply) {

            const formattedReply =
                formatResponse(data.reply);

            chatBox.innerHTML += `
<div class="bot-message saathi-response">

    <div class="saathi-label">
        ✨ SAATHI
    </div>

    <div class="saathi-content">
        ${formattedReply}
    </div>

</div>
`;

        }


        // ===========================
        // ERROR
        // ===========================

        else {

            chatBox.innerHTML += `
<div class="bot-message error-message">
    <span>
        ❌ ${data.error || "Something went wrong."}
    </span>
</div>
`;

        }


        // Clear uploaded file

        if (uploadedFile) {

            uploadedFile = null;

            document.getElementById(
                "document-upload"
            ).value = "";

        }


        chatBox.scrollTop =
            chatBox.scrollHeight;

        saveChat();

    }


    catch (error) {

        console.error(error);


        const typingElement =
            document.getElementById("typing");

        if (typingElement) {
            typingElement.remove();
        }


        chatBox.innerHTML += `
<div class="bot-message error-message">
    <span>
        ❌ Could not connect to SAATHI.
        Please make sure the Flask backend is running.
    </span>
</div>
`;

        chatBox.scrollTop =
            chatBox.scrollHeight;

        saveChat();

    }

}


// ===============================
// ENTER KEY
// ===============================

document
    .getElementById("user-input")
    .addEventListener(
        "keypress",
        function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                sendMessage();

            }

        }
    );