document.addEventListener("DOMContentLoaded", function () {

```
var table = document.getElementById("classificationTable");

function loadClassification() {

    fetch("/classifications")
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
                    "<td colspan='5'>" +
                    "No classification records found." +
                    "</td>" +
                    "</tr>";

                return;
            }

            data.forEach(function (item) {

                var row = document.createElement("tr");

                var id = document.createElement("td");
                id.textContent = item.id;

                var name = document.createElement("td");
                name.textContent = item.name;

                var email = document.createElement("td");
                email.textContent = item.email;

                var classification =
                    document.createElement("td");

                classification.textContent =
                    item.classification;

                var date = document.createElement("td");

                if (item.created_at) {

                    date.textContent =
                        new Date(
                            item.created_at
                        ).toLocaleString();

                } else {

                    date.textContent = "-";

                }

                row.appendChild(id);
                row.appendChild(name);
                row.appendChild(email);
                row.appendChild(classification);
                row.appendChild(date);

                table.appendChild(row);

            });

        })
        .catch(function (error) {

            console.log(
                "Classification error:",
                error
            );

            table.innerHTML =
                "<tr>" +
                "<td colspan='5'>" +
                "Unable to load classification records." +
                "</td>" +
                "</tr>";

        });

}

loadClassification();
```

});