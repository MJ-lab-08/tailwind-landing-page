const loadButton = document.getElementById("loadUsers");
const usersContainer = document.getElementById("usersContainer");


async function getUsers() {

    try {

        usersContainer.textContent = "Loading users...";

        // API request
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users"
        );

        // Check response
        if (!response.ok) {
            throw new Error("Failed to fetch users");
        }

        // Convert response into JSON
        const users = await response.json();

        if (!users.length) {
            usersContainer.textContent = "No users found.";
            return;
        }



        console.log(users);

        // Display users
        usersContainer.innerHTML = "";

        users.forEach(user => {

            const card = document.createElement("div");

            card.className = "user-card";

            card.innerHTML = `
    <h3>${user.name}</h3>
    <p><strong>Email:</strong> ${user.email}</p>
    <p><strong>Phone:</strong> ${user.phone}</p>
    <p><strong>City:</strong> ${user.address.city}</p>
`;

            usersContainer.appendChild(card);

        });

    } catch (error) {

        usersContainer.textContent = error.message;

        console.log(error);

    }

}


// Button click event
loadButton.addEventListener("click", getUsers);