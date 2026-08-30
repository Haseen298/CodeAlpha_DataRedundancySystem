document.addEventListener("DOMContentLoaded", function () {

```
var table = document.getElementById("recordsTable");
var search = document.getElementById("search");

function loadRecords() {

    var searchValue = "";

    if (search) {
        searchValue = search.value.trim();
    }

    var url = "/users";

    if (searchValue !== "") {
        url = "/users?search=" + encodeURIComponent(searchValue);
    }

    fetch(url)
        .then(function (response) {

            if (!response.ok) {
                throw new Error("Could not connect to server");
            }

            return response.json();

        })
        .then(function (data) {

            table.innerHTML = "";

            if (!Array.isArray(data) || data.length === 0) {

                table.innerHTML =
                    "<tr>" +
                    "<td colspan='4'>" +
                    "No verified records found." +
                    "</td>" +
                    "</tr>";

                return;
            }

            data.forEach(function (user) {

                var row = document.createElement("tr");

                var id = document.createElement("td");
                id.textContent = user.id;

                var name = document.createElement("td");
                name.textContent = user.name;

                var email = document.createElement("td");
                email.textContent = user.email;

                var action = document.createElement("td");

                var button =
                    document.createElement("button");

                button.textContent = "Delete";
                button.className = "delete-button";

                button.onclick = function () {
                    deleteRecord(user.id);
                };

                action.appendChild(button);

                row.appendChild(id);
                row.appendChild(name);
                row.appendChild(email);
                row.appendChild(action);

                table.appendChild(row);

            });

        })
        .catch(function (error) {

            console.log(error);

            table.innerHTML =
                "<tr>" +
                "<td colspan='4'>" +
                "Unable to load records." +
                "</td>" +
                "</tr>";

        });

}


function deleteRecord(id) {

    var confirmDelete =
        confirm("Are you sure you want to delete this record?");

    if (!confirmDelete) {
        return;
    }

    fetch("/users/" + id, {
        method: "DELETE"
    })
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {

        alert(data.message);

        loadRecords();

    })
    .catch(function (error) {

        console.log(error);

        alert("Unable to delete record.");

    });

}


if (search) {

    search.addEventListener("input", function () {
        loadRecords();
    });

}


loadRecords();
```

});