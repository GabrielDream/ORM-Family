/*let now = new Date().toISOString();
export const userModel = {
	id: String,
	name: String,
	age: Number,
	email: String,
	password: String,
	createdAt: now,
	updatedAt: now
}; */
export const db = { users: [] };

export function sanitize(input) {
	if (!input) throw new Error("Invalid input");

	const allowedFields = ['name', 'age', 'email', 'password'];
	const sanitized = {};

	for (const key of allowedFields) {
		if (Object.prototype.hasOwnProperty.call(input, key)) {
			sanitized[key] = input[key];
		}
	}

	const extraFields = Object.keys(input).filter((field) => {
		const isAllowed = allowedFields.includes(field);
		return !isAllowed;
	});

	if (extraFields.length > 0) {
		throw new Error("FIELDS NOT ALLOWED!");

	}

	return sanitized;
}

export function buildUser(input) {
	if (!input) {
		throw new Error("User cannot be empty");
	}

	const userSent = sanitize(input);

	if (!userSent.name || userSent.age === undefined || !userSent.email || !userSent.password) {
		throw new Error("Invalid user!");
	}

	if (userSent.age < 0) throw new Error("Age must be greater than zero!");

	const createId = () => {
		const id = Math.random().toString(36).slice(2);
		return id;
	}
	const now = new Date().toISOString();

	const user = {
		id: createId(),
		name: userSent.name,
		age: userSent.age,
		email: userSent.email,
		password: userSent.password,
		createdAt: now,
		updatedAt: now
	};

	return user;
}

export function postUser(input) {
	if (!input) {
		throw new Error("No user to create!");
	}

	const user = buildUser(input);

	db.users.push(user);

	return user;
}

export function getUsers() {
	return db.users;
}

export function getUniqueUser(input) {
	if (!input) {
		throw new Error("Id cannont be empty!");
	}

	const user = db.users.find((u) => u.id === input);

	if (!user) throw new Error("USER NOT FOUND!");

	return user;
}

export function deleteUser(input) {
	if (!input) throw new Error("ERROR: INPUT CANNOT BE ENPTY");

	const userIndex = db.users.findIndex((u) => u.id === input);
	if (userIndex === -1) throw new Error("USER NOT FOUND!");

	db.users.splice(userIndex, 1);

	return true;
}
export function updateUser(id, input) {
	if (!id) throw new Error("ID EMPTY!");

	const userIndex = db.users.findIndex((uIndex) => uIndex.id === id);
	if (userIndex === -1) throw new Error("Id not found!");

	const currentUser = db.users[userIndex];
	if (!currentUser) throw new Error("User not found!");

	const userToUpdate = sanitize(input);

	if (
		userToUpdate.name === undefined &&
		userToUpdate.age === undefined &&
		userToUpdate.email === undefined &&
		userToUpdate.password === undefined
	) {
		throw new Error("At least one field must be filled!");
	}

	const now = new Date().toISOString();

	const userUpdated = {
		...currentUser,
		...userToUpdate,
		updatedAt: now
	};

	db.users[userIndex] = userUpdated;

	return userUpdated;
}
