document.addEventListener("DOMContentLoaded", function () {

```
var totalChecks = document.getElementById("totalChecks");
var uniqueRecords = document.getElementById("uniqueRecords");
var redundantRecords = document.getElementById("redundantRecords");
var falsePositiveRecords =
    document.getElementById("falsePositiveRecords");

var uniquePercentage =
    document.getElementById("uniquePercentage");

var redundantPercentage =
    document.getElementById("redundantPercentage");

var falsePositivePercentage =
    document.getElementById("falsePositivePercentage");


function loadValidationReport() {

    fetch("/validation-report")

        .then(function (response) {

            if (!response.ok) {
                throw new Error(
                    "Unable to load validation report."
                );
            }

            return response.json();

        })

        .then(function (data) {

            totalChecks.textContent =
                data.totalChecks || 0;

            uniqueRecords.textContent =
                data.uniqueRecords || 0;

            redundantRecords.textContent =
                data.redundantRecords || 0;

            falsePositiveRecords.textContent =
                data.falsePositiveRecords || 0;


            uniquePercentage.textContent =
                (data.uniquePercentage || "0.0") + "%";

            redundantPercentage.textContent =
                (data.redundantPercentage || "0.0") + "%";

            falsePositivePercentage.textContent =
                (data.falsePositivePercentage || "0.0") + "%";

        })

        .catch(function (error) {

            console.log(
                "Validation report error:",
                error
            );

        });

}


loadValidationReport();
```

});