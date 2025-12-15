/*let now = new Date().toISOString();
export const userModel = {
	id: String,
	name: String,
	age: Number,
	email: String,
	password: String,
	createdAt: now,
	updatedAt: now
}; - Anotation only */

interface User {
	id: string,
	name: string,
	age: number,
	email: string,
	password: string,
	createdAt: string,
	updatedAt: string
};

type createUserInput = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;

export const db = { users: [] as User[] }; //[] Array of User Interface. 

export function buildUser(input: createUserInput): User {
	if (!input) throw new Error('INPUT CANNOT BE ENPTY!'); //Teaching objectives. Its redundant cause TS does not allowed to call this function with an enpty input.

	const userIn = {
		name: input.name,
		age: input.age,
		email: input.email,
		password: input.password
	};

	if (!userIn.name || userIn.age === undefined || !userIn.email || !userIn.password) throw new Error("ALL PARAMETERS MUST BE PROVIDED!");
	if (userIn.age <= 0) {
		throw new Error("Age must be greater than zero!");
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

export function postUser(input: createUserInput): User {
	const userIn = {
		name: input.name,
		age: input.age,
		email: input.email,
		password: input.password
	}

	const userCreated = buildUser(userIn);

	db.users.push(userCreated);

	return userCreated;
}

export function getUser(): User[] {
	return db.users;
}

export function getUniqueUser(id: string): User {
	const user = db.users.find((u) => u.id === id);

	if (!user) {
		throw new Error("Id not found!");
	}

	return user;
}

export function deleteUser(id: string): boolean {
	const userIdIndex = db.users.findIndex((u) => u.id === id);

	if (userIdIndex === -1) throw new Error("User not found!");

	db.users.splice(userIdIndex, 1);

	return true;
}

export function updateUser(id: string, input: createUserInput): User {
	const userIdIndex = db.users.findIndex((u) => u.id === id);

	if (userIdIndex === -1) throw new Error("Id not found!");

	const userIn = {
		name: input.name,
		age: input.age,
		email: input.email,
		password: input.password
	}

	const userToUpdate = {
		name: userIn.name,
		age: userIn.age,
		email: userIn.email,
		password: userIn.password
	};

	const existingUser = db.users[userIdIndex];
	if (!existingUser) throw new Error("User not found!");

	const now = new Date().toISOString();

	const userUpdated: User = {
		...existingUser,
		...userToUpdate,
		updatedAt: now
	};

	db.users[userIdIndex] = userUpdated;

	return userUpdated;
}

type updateUserInput = Partial<createUserInput>;

export function updateUserPatch(id: string, input: updateUserInput): User {
	const userIdIndex = db.users.findIndex((u) => u.id === id);
	if (userIdIndex === -1) throw new Error("Id not found!");

	if (input.name === undefined && input.age === undefined && input.email === undefined && input.password === undefined
	) {
		throw new Error("At least one field must be provided");
	}

	const userToUpdate: updateUserInput = {};

	if (input.name !== undefined) userToUpdate.name = input.name;
	if (input.age !== undefined) userToUpdate.age = input.age;
	if (input.email !== undefined) userToUpdate.email = input.email;
	if (input.password !== undefined) userToUpdate.password = input.password;

	const exisginUser = db.users[userIdIndex];
	if (!exisginUser) throw new Error("User not found!");

	const now = new Date().toISOString();

	const userUpdated: User = {
		...exisginUser,
		...userToUpdate,
		updatedAt: now
	}

	db.users[userIdIndex] = userUpdated;

	return userUpdated;
}


//Post withou helper builderUser: (Quick livecodings like):
export function createUserByItSelf(input: createUserInput): User {
	const userInput = {
		name: input.name,
		age: input.age,
		email: input.email,
		password: input.password,
	}

	const createUser = (userInput: createUserInput) => {
		const buildId = () => {
			const id = Math.random().toString(36).slice(2);
			return id;
		};

		const now = new Date().toISOString();

		const newUser: User = {
			id: buildId(),
			name: userInput.name,
			age: userInput.age,
			email: userInput.email,
			password: userInput.password,
			createdAt: now,
			updatedAt: now
		};
		return newUser;
	}

	const userCreated = createUser(userInput);

	db.users.push(userCreated);

	return userCreated;
}

export function patchLike(id: string, input: updateUserInput): User {
	const userIdIndex = db.users.findIndex((u) => u.id === id);
	if (userIdIndex === -1) throw new Error("Id not found!");

	if (input.name === undefined && input.age === undefined && input.email === undefined && input.password === undefined
	) {
		throw new Error("At least one field must be provided");
	}

	const userToUpdate: updateUserInput = {};

	if (input.name !== undefined) userToUpdate.name = input.name;
	if (input.age !== undefined) userToUpdate.age = input.age;
	if (input.email !== undefined) userToUpdate.email = input.email;
	if (input.password !== undefined) userToUpdate.password = input.password;

	const existingUser = db.users[userIdIndex];
	if (!existingUser) throw new Error("User not found!");

	const now = new Date().toISOString();


	const userUpdated: User = {
		...existingUser,
		...userToUpdate,
		updatedAt: now
	};

	db.users[userIdIndex] = userUpdated;

	return userUpdated;

}
