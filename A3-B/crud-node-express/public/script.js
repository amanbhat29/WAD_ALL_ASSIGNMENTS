const API_BASE_URL = "http://localhost:3000/user";

const showMessage = (elementId, type, text) => {
    const messageDiv = document.getElementById(elementId);
    messageDiv.className = `message show ${type}`;
    messageDiv.textContent = text;
};

document.getElementById("createForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const userData = {
        email: document.getElementById("email").value,
        firstName: document.getElementById("firstName").value,
        lastName: document.getElementById("lastName").value,
        phone: document.getElementById("phone").value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage("createMessage", "success", `Success: ${data.message}`);
            document.getElementById("createForm").reset();
            getAllUsers();
        } else {
            showMessage("createMessage", "error", `Error: ${data.message || "Error creating user"}`);
        }
    } catch (error) {
        showMessage("createMessage", "error", `Error: ${error.message}`);
    }
});

async function getAllUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        const users = await response.json();
        const usersList = document.getElementById("usersList");

        if (Array.isArray(users) && users.length > 0) {
            usersList.innerHTML = users.map(user => `
                <div class="user-card">
                    <h4>${user.firstName} ${user.lastName}</h4>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Phone:</strong> ${user.phone || "N/A"}</p>
                    <div class="user-id"><strong>ID:</strong> ${user._id}</div>
                </div>
            `).join("");
        } else {
            usersList.innerHTML = '<div class="no-users">No users found. Create a user to get started.</div>';
        }
    } catch (error) {
        document.getElementById("usersList").innerHTML = `<div class="message show error">Error: ${error.message}</div>`;
    }
}

document.getElementById("updateForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const userId = document.getElementById("updateId").value;
    const userData = {};

    if (document.getElementById("updateEmail").value) {
        userData.email = document.getElementById("updateEmail").value;
    }
    if (document.getElementById("updateFirstName").value) {
        userData.firstName = document.getElementById("updateFirstName").value;
    }
    if (document.getElementById("updateLastName").value) {
        userData.lastName = document.getElementById("updateLastName").value;
    }
    if (document.getElementById("updatePhone").value) {
        userData.phone = document.getElementById("updatePhone").value;
    }

    if (Object.keys(userData).length === 0) {
        showMessage("updateMessage", "error", "Error: Please fill at least one field to update");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/${userId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage("updateMessage", "success", `Success: ${data.message}`);
            document.getElementById("updateForm").reset();
            getAllUsers();
        } else {
            showMessage("updateMessage", "error", `Error: ${data.message || "Error updating user"}`);
        }
    } catch (error) {
        showMessage("updateMessage", "error", `Error: ${error.message}`);
    }
});

document.getElementById("deleteForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const userId = document.getElementById("deleteId").value;

    if (!confirm("Are you sure you want to delete this user?")) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/${userId}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        if (response.ok) {
            showMessage("deleteMessage", "success", `Success: ${data.message}`);
            document.getElementById("deleteForm").reset();
            getAllUsers();
        } else {
            showMessage("deleteMessage", "error", `Error: ${data.message || "Error deleting user"}`);
        }
    } catch (error) {
        showMessage("deleteMessage", "error", `Error: ${error.message}`);
    }
});

getAllUsers();
