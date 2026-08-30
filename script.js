// ==========================================
// DATA REDUNDANCY REMOVAL SYSTEM
// FRONTEND JAVASCRIPT
// ==========================================


// ==========================================
// ELEMENTS
// ==========================================

const form = document.getElementById("dataForm");
const message = document.getElementById("message");
const searchBox = document.getElementById("search");


// ==========================================
// PAGE SECTIONS
// ==========================================

const sections = {

    dashboard: document.getElementById("dashboard"),

    addData: document.getElementById("addData"),

    records: document.getElementById("records"),

    classification: document.getElementById("classification"),

    activity: document.getElementById("activity")

};


// ==========================================
// NAVIGATION
// ==========================================

const navigationLinks = document.querySelectorAll("nav a");


navigationLinks.forEach(function (link) {

    link.addEventListener("click", function (event) {

        event.preventDefault();

        const target = link.getAttribute("href").replace("#", "");

        showPage(target);

    });

});


// ==========================================
// SHOW PAGE
// ==========================================

function showPage(pageName) {

    // Hide all sections

    Object.values(sections).forEach(function (section) {

        if (section) {

            section.style.display = "none";

        }

    });


    // Remove active from all links

    navigationLinks.forEach(function (link) {

        link.classList.remove("active");

    });


    // Show selected page

    if (sections[pageName]) {

        sections[pageName].style.display = "block";

    }


    // Make selected menu active

    navigationLinks.forEach(function (link) {

        const linkPage =
            link.getAttribute("href").replace("#", "");

        if (linkPage === pageName) {

            link.classList.add("active");

        }

    });


    // Load required data

    if (pageName === "dashboard") {

        loadStatistics();

    }


    if (pageName === "records") {

        loadRecords(searchBox.value);

    }


    if (pageName === "classification") {

        loadClassifications();

    }

}


// ==========================================
// ADD DATA
// ==========================================

form.addEventListener("submit", async function (event) {

    event.preventDefault();


    const name =
        document.getElementById("name").value.trim();


    const email =
        document.getElementById("email").value.trim();


    // Check empty fields

    if (name === "" || email === "") {

        message.innerHTML =
            "Please enter name and email.";

        return;

    }


    // Disable button while processing

    const button =
        form.querySelector("button");

    button.disabled = true;

    button.innerHTML = "Checking...";


    try {

        const response = await fetch("/add-user", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                name: name,

                email: email

            })

        });


        const data =
            await response.json();


        // Show server message

        message.innerHTML =
            data.message;


        // If successful

        if (response.ok) {

            form.reset();

        }


    }

    catch (error) {

        console.log(error);

        message.innerHTML =
            "Cannot connect to server.";

    }


    finally {

        button.disabled = false;

        button.innerHTML =
            "Verify & Add Data";

    }

});


// ==========================================
// STATISTICS
// ==========================================

async function loadStatistics() {

    try {

        const response =
            await fetch("/statistics");


        if (!response.ok) {

            throw new Error(
                "Statistics request failed"
            );

        }


        const data =
            await response.json();


        document.getElementById(
            "totalRecords"
        ).innerHTML = data.total;


        document.getElementById(
            "uniqueRecords"
        ).innerHTML = data.unique;


        document.getElementById(
            "duplicateRecords"
        ).innerHTML = data.duplicates;


        document.getElementById(
            "falsePositiveRecords"
        ).innerHTML =
            data.falsePositives;


    }

    catch (error) {

        console.log(
            "Statistics error:",
            error
        );

    }

}


// ==========================================
// LOAD VERIFIED RECORDS
// ==========================================

async function loadRecords(search = "") {

    try {

        const response =
            await fetch(
                "/users?search=" +
                encodeURIComponent(search)
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load users"
            );

        }


        const users =
            await response.json();


        const table =
            document.getElementById(
                "recordsTable"
            );


        table.innerHTML = "";


        if (users.length === 0) {

            table.innerHTML = `

                <tr>

                    <td colspan="4">

                        No verified records found.

                    </td>

                </tr>

            `;

            return;

        }


        users.forEach(function (user) {

            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>${user.id}</td>

                <td>${escapeHTML(user.name)}</td>

                <td>${escapeHTML(user.email)}</td>

                <td>

                    <button
                        class="delete-button"
                        onclick="deleteUser(${user.id})"
                    >

                        Delete

                    </button>

                </td>

            `;


            table.appendChild(row);

        });

    }

    catch (error) {

        console.log(
            "Records error:",
            error
        );

    }

}


// ==========================================
// SEARCH
// ==========================================

searchBox.addEventListener(
    "input",
    function () {

        loadRecords(
            searchBox.value
        );

    }
);


// ==========================================
// DELETE USER
// ==========================================

async function deleteUser(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this record?"
        );


    if (!confirmDelete) {

        return;

    }


    try {

        const response =
            await fetch(
                "/users/" + id,
                {

                    method: "DELETE"

                }
            );


        const data =
            await response.json();


        alert(data.message);


        loadRecords(
            searchBox.value
        );


        loadStatistics();

    }

    catch (error) {

        console.log(error);

        alert(
            "Unable to delete record."
        );

    }

}


// ==========================================
// CLASSIFICATION HISTORY
// ==========================================

async function loadClassifications() {

    try {

        const response =
            await fetch(
                "/classifications"
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load classifications"
            );

        }


        const records =
            await response.json();


        const table =
            document.getElementById(
                "classificationTable"
            );


        table.innerHTML = "";


        if (records.length === 0) {

            table.innerHTML = `

                <tr>

                    <td colspan="5">

                        No classification history found.

                    </td>

                </tr>

            `;

            return;

        }


        records.forEach(function (record) {

            let classificationClass =
                "";


            if (
                record.classification ===
                "UNIQUE"
            ) {

                classificationClass =
                    "classification-unique";

            }

            else if (
                record.classification ===
                "REDUNDANT"
            ) {

                classificationClass =
                    "classification-redundant";

            }

            else {

                classificationClass =
                    "classification-false";

            }


            const row =
                document.createElement("tr");


            const date =
                new Date(
                    record.created_at
                );


            row.innerHTML = `

                <td>${record.id}</td>

                <td>${escapeHTML(record.name)}</td>

                <td>${escapeHTML(record.email)}</td>

                <td>

                    <span
                        class="${classificationClass}"
                    >

                        ${record.classification}

                    </span>

                </td>

                <td>

                    ${date.toLocaleString()}

                </td>

            `;


            table.appendChild(row);

        });

    }

    catch (error) {

        console.log(
            "Classification error:",
            error
        );

    }

}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value ?? "";

    return div.innerHTML;

}


// ==========================================
// INITIAL PAGE
// ==========================================

// Only Dashboard will be visible
// when the website opens.

showPage("dashboard");