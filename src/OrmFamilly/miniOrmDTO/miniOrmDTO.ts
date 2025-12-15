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

//DTO's:
export interface UserDTO {
	name: string;
	age: number;
	email: string;
	password: string;
}
export interface UserResponseDTO {
	id: string;
	name: string;
	age: number;
	email: string;
	createdAt: string;
	updatedAt: string;
}
/*
function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
/*Isso diz ao TS apenas isto:
														“A partir daqui, trate esse valor como
														um objeto COMUM, indexável por string,
														com valores ainda desconhecidos.”//Just to identify extra fields.“Leia de obj o VALOR guardado na chave 'name'
e coloque esse valor na variável name.”*/
export function sanitizeUserInput(input: unknown): UserDTO {
	if (typeof input !== 'object' || input === null) {
		throw new Error('Invalid input');
	}
	const obj = input as Record<string, unknown>; 
	const allowed = new Set(['name', 'age', 'email', 'password']); 

	for (const key of Object.keys(obj)) {
		if (!allowed.has(key)) throw new Error('Extra fields not allowed');
	}

	const { name, age, email, password } = obj; /**/

	if (typeof name !== 'string') throw new Error('Invalid Name!');
	if (typeof age !== 'number') throw new Error('Invalid age!');
	if (typeof email !== 'string') throw new Error('Invalid Email');
	if (typeof password !== 'string') throw new Error('Invalid Password');

	return { name, age, email, password };
}

export function buildUser(input: UserDTO): User {
	if (!input.name || input.name.trim() === '') {
		throw new Error('Name is required');
	}

	if (input.age <= 0) {
		throw new Error('Age must be greater than zero');
	}

	if (!input.email || input.email.trim() === '') {
		throw new Error('Email is required');
	}

	if (!input.password || input.password.trim() === '') {
		throw new Error('Password is required');
	}

	const buildId = () => {
		const id = Date.now().toString() + Math.random().toString(16).slice(2);
		return id;
	};

	const now = new Date().toISOString();

	const newUser: User = {
		id: buildId(), // ou teu buildId
		name: input.name,
		age: input.age,
		email: input.email,
		password: input.password,
		createdAt: now,
		updatedAt: now
	};

	return newUser;
}

export function postDb(input: UserDTO): User {
	const user = buildUser(input);
	db.users.push(user);
	return user;
}

export function getUser(): UserResponseDTO[] {
	return db.users.map(({ password, ...rest }) => rest);
}

export function deleteUser(id: string): boolean {
	const userIndex = db.users.findIndex((u) => u.id === id);

	if (userIndex === -1) throw new Error("USER NOT FOUND!");
	db.users.splice(userIndex, 1)
	return true;
}


export function updateUser(id: string, input: UserDTO): User {
	const userIndex = db.users.findIndex((u) => u.id === id);
	if (userIndex === -1) throw new Error('USER NOT FOUND');

	const existingUser = db.users[userIndex];
	if (!existingUser) throw new Error('User not found');

	// Regras de domínio (PUT exige tudo)
	if (!input.name || input.name.trim() === '') {
		throw new Error('Name is required');
	}

	if (input.age <= 0) {
		throw new Error('Age must be greater than zero');
	}

	if (!input.email || input.email.trim() === '') {
		throw new Error('Email is required');
	}

	if (!input.password || input.password.trim() === '') {
		throw new Error('Password is required');
	}

	const now = new Date().toISOString();

	const userUpdated: User = {
		...existingUser,
		name: input.name,
		age: input.age,
		email: input.email,
		password: input.password,
		updatedAt: now
	};

	db.users[userIndex] = userUpdated;
	return userUpdated;
}




