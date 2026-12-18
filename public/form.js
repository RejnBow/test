
const stepOne = document.getElementById("step-one");
const stepTwo = document.getElementById("step-two");
const stepDone = document.getElementById("step-done");
const errorBox = document.getElementById("error");

let firstName = "";
let lastName = "";

document.getElementById("name-form").addEventListener("submit", event => {
    event.preventDefault();

    errorBox.textContent = "";

    firstName = document.getElementById("firstName").value.trim();
    lastName = document.getElementById("lastName").value.trim();

    if (!firstName || !lastName) return;

    stepOne.hidden = true;
    stepTwo.hidden = false;

    document.getElementById("phone").focus();
});

document.getElementById("back-button").addEventListener("click", () => {
    errorBox.textContent = "";
    stepTwo.hidden = true;
    stepOne.hidden = false;
});

document.getElementById("phone-form").addEventListener("submit", async event => {
    event.preventDefault();

    errorBox.textContent = "";

    const phone = document.getElementById("phone").value.trim();
    const button = event.currentTarget.querySelector('button[type="submit"]');

    button.disabled = true;

    try {
        const response = await fetch("/api/leads", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                firstName,
                lastName,
                phone
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Nie udało się wysłać formularza.");
        }

        stepTwo.hidden = true;
        stepDone.hidden = false;

    } catch (error) {
        errorBox.textContent = error.message || "Wystąpił błąd. Spróbuj ponownie.";
    } finally {
        button.disabled = false;
    }
});
