
const form = document.getElementById("wasteForm");
const table = document.getElementById("wasteTable");

let records = JSON.parse(
    localStorage.getItem("foodSaverRecords") || "[]"
);

// Set today's date
document.getElementById("date").value =
    new Date().toLocaleDateString("en-CA");

// Create Waste Analysis Chart
const ctx = document.getElementById("wasteChart");

const chart = new Chart(ctx, {
    type: "doughnut",

    data: {
        labels: ["Donated", "Composted", "Biogas", "Landfill"],

        datasets: [{
            data: [0, 0, 0, 0],

            backgroundColor: [
                "#6366f1",
                "#22c55e",
                "#38bdf8",
                "#ef4444"
            ],

            borderWidth: 3,
            borderColor: "#ffffff"
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                position: "bottom"
            }
        }
    }
});

// Add food waste record
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const record = {
        id: Date.now(),
        food: document.getElementById("foodName").value.trim(),
        category: document.getElementById("category").value,
        quantity: Number(document.getElementById("quantity").value),
        method: document.getElementById("method").value,
        date: document.getElementById("date").value,
        notes: document.getElementById("notes").value.trim()
    };

    if (!record.food || !record.date ||
        !Number.isFinite(record.quantity) ||
        record.quantity <= 0) {

        alert("Please enter valid details.");
        return;
    }

    records.push(record);

    saveRecords();

    form.reset();

    document.getElementById("date").value =
        new Date().toLocaleDateString("en-CA");
});

// Save records
function saveRecords() {

    localStorage.setItem(
        "foodSaverRecords",
        JSON.stringify(records)
    );

    updateDashboard();
}

// Update dashboard and chart
function updateDashboard() {

    let totals = {
        Donated: 0,
        Composted: 0,
        Biogas: 0,
        Landfill: 0
    };

    let total = 0;

    records.forEach(record => {

        total += record.quantity;

        if (totals[record.method] !== undefined) {
            totals[record.method] += record.quantity;
        }
    });

    // Update dashboard cards
    document.getElementById("totalWaste").textContent =
        total.toFixed(2) + " kg";

    document.getElementById("totalDonated").textContent =
        totals.Donated.toFixed(2) + " kg";

    document.getElementById("totalComposted").textContent =
        totals.Composted.toFixed(2) + " kg";

    document.getElementById("totalLandfill").textContent =
        totals.Landfill.toFixed(2) + " kg";

    // Update doughnut chart
    chart.data.datasets[0].data = [
        totals.Donated,
        totals.Composted,
        totals.Biogas,
        totals.Landfill
    ];

    chart.update();

    // Display food waste records
    table.innerHTML = "";

    records.slice().reverse().forEach(record => {

        const row = document.createElement("tr");

        [
            record.food,
            record.category,
            record.quantity.toFixed(2) + " kg",
            record.method,
            record.date
        ].forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            if (confirm("Delete this record?")) {

                records = records.filter(
                    item => item.id !== record.id
                );

                saveRecords();
            }
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// Display saved records when page loads
updateDashboard();
