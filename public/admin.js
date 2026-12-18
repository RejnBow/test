
const leadsContainer = document.getElementById("leads");
const statusBox = document.getElementById("status");

async function loadLeads() {
    statusBox.textContent = "Ładowanie zgłoszeń...";
    leadsContainer.replaceChildren();

    try {
        const response = await fetch("/api/leads");
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Błąd pobierania danych.");
        }

        const leads = result.leads;

        statusBox.textContent = `Liczba zgłoszeń: ${leads.length}`;

        if (leads.length === 0) {
            leadsContainer.textContent = "Nie ma jeszcze żadnych zgłoszeń.";
            return;
        }

        leads.forEach(lead => {
            const card = document.createElement("div");
            card.className = "lead";

            const info = document.createElement("div");
            info.className = "info";

            const name = document.createElement("p");
            const nameStrong = document.createElement("strong");
            nameStrong.textContent = `${lead.firstName} ${lead.lastName}`;
            name.appendChild(nameStrong);

            const phone = document.createElement("p");
            phone.textContent = `Telefon: ${lead.phone}`;

            const date = document.createElement("p");
            date.textContent = `Data: ${new Date(lead.createdAt).toLocaleString("pl-PL")}`;

            info.append(name, phone, date);

            const button = document.createElement("button");
            button.className = "delete";
            button.textContent = "Usuń";

            button.addEventListener("click", () => deleteLead(lead.id));

            card.append(info, button);
            leadsContainer.appendChild(card);
        });

    } catch (error) {
        statusBox.textContent = error.message;
    }
}

async function deleteLead(id) {
    if (!confirm("Czy na pewno chcesz usunąć to zgłoszenie?")) {
        return;
    }

    try {
        const response = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Nie udało się usunąć zgłoszenia.");
        }

        loadLeads();

    } catch (error) {
        alert(error.message);
    }
}

loadLeads();


setInterval(() => {
    loadLeads();
}, 5000);