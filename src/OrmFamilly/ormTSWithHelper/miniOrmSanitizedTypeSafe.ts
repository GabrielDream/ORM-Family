let now = new Date().toISOString()

export interface User {
	id: string;
	name: string;
	age: number;
	email: string;
	password: string;
	createdAt: string;
	updatedAt: string;
}

export const userModel: User = {
	id: '1233',
	name: 'User 1',
	age: 25,
	email: 'email@example.com',
	password: '1233',
	createdAt: now,
	updatedAt: now
};

export let db = {
	users: [] as User[]
};


//SANITIZE:
const allowedFields = ['name', 'age', 'email', 'password'] as const;

type EditableUserField = (typeof allowedFields)[number]; // 'name' | 'age' | 'email' | 'password' -  Union type derived from allowedFields. Wherever EditableUserField is used (including the for-loop key and the Pick<User, EditableUserField>),it guarantees we only work with these allowed fields.
type SanitizedUser = Partial<Pick<User, EditableUserField>>; //"Partial" is because the crud's update function

// Helper para garantir narrowing seguro
function setEditableField<K extends EditableUserField >(sanitized: SanitizedUser, userKeys: Partial<User>, key: K) {
	const value = userKeys[key]; //“K estendido de EditableUserFields será SEMPRE um desses literais, nunca outro.”
	// If key = "name" then source[key] means source["name"].
	// If key = "age" then source[key] means source["age"].

	if (value !== undefined) {// TS needs this if for type narrowing (JS doesn't care about types).
		// Here TS understands: for this specific K, target[K] must match User[K].
		sanitized[key] = value as User[K];
		// "key" cannot be used inside User[...] directly because it's a *value*.
		// User[...] needs a *type*, so we use K (the type) instead of key (the value).
	}
}

export function sanitize(userKeys: Partial<User>): SanitizedUser {
	const sanitized: SanitizedUser = {};

	// Copia apenas campos permitidos, usando narrowing via helper
	for (const key of allowedFields) { /*O problema do helper no “super typesafe” era outro: usar key (string em runtime) para indexar/atribuir em tipos (sanitized[key] = ...) e o TS exigir prova de que key é um literal permitido. ALICERCE DE TODO O PROBLEMA*/
		if (Object.prototype.hasOwnProperty.call(userKeys, key)) {
			setEditableField(sanitized, userKeys, key);
		}
	}

	// Detecta campos extras
	const extraFields = Object.keys(userKeys).filter((field) => {
		const isAllowed = allowedFields.includes(field as EditableUserField);
		return !isAllowed;
	});

	if (extraFields.length > 0) {
		throw new Error('EXTRA FIELDS ARE NOT ALLOWED: ' + extraFields.join(', '));
	}

	return sanitized;
}

export function buildUser(input: Partial<User>): User {
	const sanitizedInput = sanitize(input);

	if (Object.keys(sanitizedInput).length === 0) {
		throw new Error('USER IS MISSING!');
	}

	const buildId = () => {
		const id = Date.now().toString() + Math.random().toString(16).slice(2);
		return id;
	};

	const now = new Date().toISOString();

	const { name, age, email, password } = sanitizedInput;
	/*
		if (!name?.trim()) throw new Error('NAME_REQUIRED');
		if (!email?.includes('@')) throw new Error('INVALID_EMAIL');
		if (age && (age < 0 || age > 150)) throw new Error('INVALID_AGE');
		if (!password || password.length < 6) throw new Error('WEAK_PASSWORD');
	*/
	if (!name || !email || !password || age === undefined) {
		throw new Error('REQUIRED FIELDS ARE MISSING!');
	}

	const user: User = {
		id: buildId(),
		name,
		age,
		email,
		password,
		createdAt: now,
		updatedAt: now
	};

	return user;
}

//CRUD:
export function postDb(input: Partial<User>): User {
	const user = buildUser(input);
	db.users.push(user);
	return user;
}

export function deleteDb(id: string): boolean {
	const userIndex = db.users.findIndex((user) => user.id === id);
	if (userIndex === -1) {
		return false;
	}

	db.users.splice(userIndex, 1);
	return true; //success
}

export function updateDb(id: string, input: Partial<User>): User {
	const userIndex = db.users.findIndex((user) => user.id === id);
	if (userIndex === -1) {
		throw new Error('USER NOT FOUND');
	}
	const sanitizedInput = sanitize(input);

	const existingUser = db.users[userIndex];
	const now = new Date().toISOString();

	const updatedUser: User = Object.assign(
		{},                 // ← CREATE THE NEW OBJECT.
		existingUser,       // ← Previous state
		sanitizedInput,     // ← Changes sent by user
		{ updatedAt: now }  // ← timestamp updated. 
	);

	db.users[userIndex] = updatedUser;
	return updatedUser;
}

export function listDb(): User[] {
	return db.users;
}

/*
const updatedUser: User = {
	...existingUser,
	...sanitizedInput,
	updatedAt: now
} as User;
*/


/*
Queremos uma função sanitize, mas para isso precisamos deixá-la estrita no compile time, igual ela age no runtime em JavaScript (a função genérica em JS). Para deixá-la fortemente tipada no compile time, começamos criando o allowedFields: para que o comportamento seja igual ao runtime, precisamos que esse array seja tratado pelo TypeScript como uma tupla fixa e literal, assim usamos "as const", transformando o array em uma tupla readonly. Essa tupla transforma cada elemento ('name', 'age', 'email', 'password') em tipos literais. É dessa forma que o TypeScript garante que a função sanitize só aceite chaves permitidas, igual ao runtime — mas agora no compile time. Agora, como queremos acessar o tipo de um elemento da tupla, usamos typeof allowedFields[number]. O [number] significa “um índice possível do array”. Como qualquer índice pode cair em qualquer elemento, o TypeScript combina todos os literais e cria a união: 'name' | 'age' | 'email' | 'password'. Isso nos dá controle total em compile time, pois estamos lidando com tipos, não valores. Controlar pelos valores seria runtime; controlar pelos tipos é compile time. Agora criamos o segundo contrato: é ele que conecta os campos permitidos (EditableUserField, derivados de allowedFields) com o modelo User. Usando Pick<User, EditableUserField>, dizemos: pegue do User somente as chaves listadas em EditableUserField e mantenha os tipos originais. Em seguida, com Partial<...>, tornamos cada um desses campos opcional, para que o objeto sanitizado possa representar updates parciais (PUT/PATCH), mas ainda assim nunca tenha campos fora de allowedFields. Aqui vale lembrar: embora pareça que estamos lidando com valores ('name', 'email'), tudo ainda é tipo — são nomes de chaves usados como contrato em compile time. Agora, como os campos de User relacionados ao sanitize têm tipos diferentes (string em alguns e number em outros), o TypeScript não consegue validar a atribuição usando um key que é uma união literal.
 Para que ele consiga validar individualmente (tipo por tipo) ao receber dados externos, precisamos de um helper que transforme esse key de união em um tipo concreto (um literal exato, não uma união). Assim, cada chamada é tratada como se o key fosse um único literal específico, permitindo que o TypeScript valide corretamente: 
se K = 'age' → o valor deve ser number; 
se K = 'name' → o valor deve ser string. 
Isso é um tipo concreto.
A função deve ser:
target é o objeto sanitizado, com os campos:
name?: string; age?: number; email?: string; password?: string.
source é Partial<User>, ou seja, o usuário parcial vindo de fora, que pode ter qualquer combinação desses campos.
key é um valor cujo tipo é K, e K é um literal que sempre é um dos EditableUserField ("name" | "age" | "email" | "password").
Quando fazemos const value = source[key], o TS entende:
value tem tipo User[K] | undefined
(por exemplo: se K = "age", então User[K] = number).
Depois do if (value !== undefined), value vira User[K] (sem undefined).
Finalmente:
target[key] = value as User[K];
significa:
“No campo key do objeto sanitizado, grava o valor vindo do source,
garantindo que o tipo desse valor é exatamente o tipo daquele campo em User.”
🎯 Em uma frase:
target são os campos permitidos; source é o usuário parcial; key/K dizem qual campo estamos tratando; e o valor de source[key] é copiado para target[key] com o tipo exato determinado por User[K].
*/