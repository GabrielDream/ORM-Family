/*let now = new Date().toISOString();
export const userModel = {
	id: String,
	name: String,
	age: Number,
	email: String,
	password: String,
	createdAt: now,
	updatedAt: now
};
*/
export const db = { users: [] };

function buildUser(input) {
	if (!input) {
		throw new Error("Input cannot be enpty!");
	}

	const userInput = {
		name: input.name,
		age: input.age,
		email: input.email,
		password: input.password
	}

	if (!userInput.name || !userInput.age || !userInput.email || !userInput.password) {
		throw new Error("Invalid user!");
	}

	if (userInput.age <= 0) {
		throw new Error("Invalid age!");
	}

	const createID = () => {
		const id = Date.now().toString() + Math.random().toString(16).slice(2);
		return id;
	}

	let now = new Date().toISOString();

	const user = {
		id: createID(),
		name: userInput.name,
		age: userInput.age,
		email: userInput.email,
		password: userInput.password,
		createdAt: now,
		updatedAt: now
	};

	return user;
}

export function postUser(input) {
	if (!input) {
		throw new Error("Input cannot be empty!");
	}

	const user = buildUser(input);

	db.users.push(user);
	return user;
}

export function getUsers() {
	return db.users;
}

export function getUniqueUser(id) {
	if (!id) {
		throw new Error("INVALID ID!");
	}

	const user = db.users.find(user => user.id === id);

	if (!user) {
		throw new Error("User not found!");
	}

	return user;
}

export function deleteUsers(id) {
	if (!id) {
		throw new Error("INVALID ID!");
	}

	const userIndex = db.users.findIndex(user => user.id === id);

	if (userIndex === -1) {
		throw new Error("User not found!");
	}

	db.users.splice(userIndex, 1);
	return true;
}

export function updateUser(id, input) {
	if (!id) {
		throw new Error("INVALID ID!");
	}

	if (!input) {
		throw new Error("INVALID USER!");

	}

	const userIndex = db.users.findIndex(user => user.id === id);

	if (userIndex === -1) {
		throw new Error("User not found!");
	}

	const existingUser = db.users[userIndex];

	const datasToUpdate = {};

	if (input.name !== undefined) datasToUpdate.name = input.name;
	if (input.age !== undefined) datasToUpdate.age = input.age;
	if (input.email !== undefined) datasToUpdate.email = input.email;
	if (input.password !== undefined) datasToUpdate.password = input.password;

	let now = new Date().toISOString();

	const updatedUser = {
		...existingUser,
		...datasToUpdate,
		updatedAt: now
	};

	db.users[userIndex] = updatedUser;
	return updatedUser;
}