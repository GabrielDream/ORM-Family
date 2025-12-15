/// <reference types="jest" />

import {
	db,
	sanitizedUserInput,
	buildUser,
	postUser,
	getUser,
	updateUser,
	deleteUser
} from './miniOrmTSSanitizeAny'; // <-- ajusta o path

beforeEach(() => {
	db.users.length = 0;
});

afterEach(() => {
	db.users.length = 0;
});

describe('miniOrmTSSanitizeAny - essential suite', () => {
	test('postUser: cria usuário e salva no db', () => {
		const created = postUser({
			name: 'Jibrail',
			age: 26,
			email: 'jibrail@email.com',
			password: 'secret123'
		});

		expect(created.id).toBeDefined();
		expect(created.createdAt).toBeDefined();
		expect(created.updatedAt).toBeDefined();

		const list = getUser();
		expect(list.length).toBe(1);

		const firstUser = list[0];
		if (!firstUser) throw new Error('User not found in list');

		expect(firstUser.id).toBe(created.id);
	});

	test('sanitizedUserInput: remove campos não permitidos? (aqui: deve RECUSAR extra fields)', () => {
		expect(() =>
			sanitizedUserInput({
				name: 'User',
				age: 25,
				email: 'u@email.com',
				password: 'x',
				role: 'ADMIN' as any // extra field proposital
			} as any)
		).toThrow('Extra fields not allowed!');
	});

	test('buildUser: valida age e exige todos os campos', () => {
		expect(() =>
			buildUser({
				name: 'Bad Age',
				age: 0,
				email: 'bad@email.com',
				password: 'secret123'
			})
		).toThrow('Age must be a number greater than zero!');

		expect(() =>
			buildUser({
				name: 'Missing',
				age: 10,
				email: 'missing@email.com'
				// password faltando
			} as any)
		).toThrow('All fields are required!');
	});

	test('updateUser: atualiza somente campos enviados e atualiza updatedAt', () => {
		const created = postUser({
			name: 'User 1',
			age: 25,
			email: 'u1@email.com',
			password: 'secret123'
		});

		const updated = updateUser(created.id, { age: 30 });

		expect(updated.id).toBe(created.id);
		expect(updated.age).toBe(30);

		// campos não enviados devem ficar iguais
		expect(updated.name).toBe(created.name);
		expect(updated.email).toBe(created.email);
		expect(updated.password).toBe(created.password);

		expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
			new Date(created.updatedAt).getTime()
		);
	});

	test('updateUser: vazio lança erro', () => {
		const created = postUser({
			name: 'User 1',
			age: 25,
			email: 'u1@email.com',
			password: 'secret123'
		});

		expect(() => updateUser(created.id, {})).toThrow(
			'At least one field must be provided'
		);
	});

	test('updateUser: id inexistente lança erro', () => {
		expect(() => updateUser('id-inexistente', { name: 'x' })).toThrow(
			'USER NOT FOUND!'
		);
	});

	test('deleteUser: remove e retorna true; id inexistente lança erro', () => {
		const created = postUser({
			name: 'To Delete',
			age: 33,
			email: 'del@email.com',
			password: 'secret123'
		});

		expect(getUser().length).toBe(1);

		const ok = deleteUser(created.id);
		expect(ok).toBe(true);
		expect(getUser().length).toBe(0);

		expect(() => deleteUser('id-inexistente')).toThrow('USER NOT FOUND!');
	});
});
