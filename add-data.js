const form = document.getElementById("dataForm");
const message = document.getElementById("message");

form.addEventListener("submit", async function (event) {

```
event.preventDefault();

const name = document.getElementById("name").value.trim();
const email = document.getElementById("email").value.trim();

if (name === "" || email === "") {

    message.innerHTML = "Please enter name and email.";

    return;
}

message.innerHTML = "Checking data...";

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


    const data = await response.json();


    message.innerHTML = data.message;


    if (response.ok) {

        form.reset();

    }

} catch (error) {

    console.log(error);

    message.innerHTML =
        "Unable to connect to the server.";

}
```

});
