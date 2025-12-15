interface User {
	id: string,
	name: string,
	age: number,
	email: string,
	password: string,
	createdAt: string,
	updatedAt: string
};

export const db = { users: [] as User[] };

export function sanitizedUserInput(input: Partial<User>): Partial<User> {
	const allowedFields = ['name', 'age', 'email', 'password'];
	const sanitized: Partial<User> = {};

	for (const key of allowedFields) {
		if (Object.prototype.hasOwnProperty.call(input, key)) {
			(sanitized as any)[key] = (input as any)[key];
		}
	}

	const extraFields = Object.keys(input).filter((field) => {
		const isAllowed = allowedFields.includes(field);
		return !isAllowed;
	})

	if (extraFields.length > 0) throw new Error("Extra fields not allowed!");

	return sanitized;
}

export function buildUser(input: Partial<User>): User {
	const userIn = sanitizedUserInput(input);

	if (!userIn.name || userIn.age === undefined || !userIn.email || !userIn.password) throw new Error("All fields are required!");

	if (typeof userIn.age !== 'number' || userIn.age <= 0) {
		throw new Error("Age must be a number greater than zero!");
	}

	const buildId = () => {
		const id = Math.random().toString(36).slice(2);
		return id;
	}

	const now = new Date().toISOString();

	const newUser: User = {
		id: buildId(),
		name: userIn.name,
		age: userIn.age,
		email: userIn.email,
		password: userIn.password,
		createdAt: now,
		updatedAt: now
	};

	return newUser;
}

export function postUser(input: Partial<User>): User {
	const user = buildUser(input);

	db.users.push(user);
	return user;
}

export function getUser(): User[] {
	return db.users;
}

export function deleteUser(id: string): boolean {
	const userIndex = db.users.findIndex((u) => u.id === id);

	if (userIndex === -1) throw new Error("USER NOT FOUND!");
	db.users.splice(userIndex, 1)

	return true;
}

export function updateUser(id: string, input: Partial<User>): User {
	const userIndex = db.users.findIndex((u) => u.id === id);

	if (userIndex === -1) throw new Error("USER NOT FOUND!");

	const userToUIpdate = sanitizedUserInput(input);

	if (userToUIpdate.name === undefined && userToUIpdate.age === undefined && userToUIpdate.email === undefined && userToUIpdate.password === undefined) {
		throw new Error("At least one field must be provided");
	}

	const optionsInput: Partial<User> = {};

	const existingUser = db.users[userIndex];
	if (!existingUser) throw new Error("User is empty!")

	if (userToUIpdate.name !== undefined) optionsInput.name = userToUIpdate.name;
	if (userToUIpdate.age !== undefined) optionsInput.age = userToUIpdate.age;
	if (userToUIpdate.email !== undefined) optionsInput.email = userToUIpdate.email;
	if (userToUIpdate.password !== undefined) optionsInput.password = userToUIpdate.password;

	const now = new Date().toISOString();

	const userUpdated: User = {
		...existingUser,
		...optionsInput,
		updatedAt: now
	}

	db.users[userIndex] = userUpdated;

	return userUpdated;
}
