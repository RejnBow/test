
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "leads.json");

// Tworzenie folderu i pliku z danymi
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

function readLeads() {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveLeads(leads) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(leads, null, 2));
}

// Odbieranie zgłoszeń
app.post("/api/leads", (req, res) => {
    const { firstName, lastName, phone } = req.body || {};

    const first = typeof firstName === "string" ? firstName.trim() : "";
    const last = typeof lastName === "string" ? lastName.trim() : "";
    const tel = typeof phone === "string" ? phone.trim() : "";

    if (!first || first.length > 60 || !last || last.length > 60) {
        return res.status(400).json({
            error: "Wpisz poprawne imię i nazwisko."
        });
    }

    if (!/^[0-9]{6}$/.test(tel)) {
    return res.status(400).json({
        error: "Wpisz dokładnie 6 cyfr."
    });
}

    try {
        const leads = readLeads();

        const newLead = {
            id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
            firstName: first,
            lastName: last,
            phone: tel,
            createdAt: new Date().toISOString()
        };

        leads.unshift(newLead);
        saveLeads(leads);

        res.json({ ok: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Nie udało się zapisać zgłoszenia."
        });
    }
});

// Pobieranie zgłoszeń do panelu
app.get("/api/leads", (req, res) => {
    try {
        res.json({ leads: readLeads() });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Błąd odczytu zgłoszeń." });
    }
});

// Usuwanie zgłoszenia
app.delete("/api/leads/:id", (req, res) => {
    try {
        const leads = readLeads();
        const updated = leads.filter(lead => lead.id !== req.params.id);

        if (updated.length === leads.length) {
            return res.status(404).json({ error: "Nie znaleziono zgłoszenia." });
        }

        saveLeads(updated);
        res.json({ ok: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Nie udało się usunąć zgłoszenia." });
    }
});

app.listen(PORT, () => {
    console.log(`Serwer działa: http://localhost:${PORT}`);
    console.log(`Panel instalatora: http://localhost:${PORT}/admin`);
});
