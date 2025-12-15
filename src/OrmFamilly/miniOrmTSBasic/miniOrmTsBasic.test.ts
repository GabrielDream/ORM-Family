/// <reference types="jest" />

import {
	db,
	buildUser,
	postUser,
	getUser,
	getUniqueUser,
	updateUser,
	updateUserPatch,
	deleteUser
} from './miniOrmTsBasic';

beforeEach(() => {
	db.users.length = 0;
});

describe('miniOrmTsBasic - essential suite', () => {
	test('postUser: cria usuário com id/createdAt/updatedAt e salva no db', () => {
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
		expect(Array.isArray(list)).toBe(true);
		expect(list.length).toBe(1);

		const firstUser = list[0];
		if (!firstUser) throw new Error('User not found in list');

		expect(firstUser.id).toBe(created.id);
	});

	test('getUniqueUser: retorna o usuário pelo id; id inexistente lança erro', () => {
		const created = postUser({
			name: 'Gabriel',
			age: 26,
			email: 'gabriel@email.com',
			password: 'secret123'
		});

		const found = getUniqueUser(created.id);
		expect(found.id).toBe(created.id);

		expect(() => getUniqueUser('id-inexistente')).toThrow('Id not found!');
	});

	test('updateUser (PUT-like): atualiza campos e atualiza updatedAt; id inexistente lança erro', () => {
		const created = postUser({
			name: 'User 1',
			age: 25,
			email: 'u1@email.com',
			password: 'secret123'
		});

		const updated = updateUser(created.id, {
			name: 'User 1 Updated',
			age: 30,
			email: 'u1updated@email.com',
			password: 'newpass'
		});

		expect(updated.id).toBe(created.id);
		expect(updated.name).toBe('User 1 Updated');
		expect(updated.age).toBe(30);
		expect(updated.email).toBe('u1updated@email.com');
		expect(updated.password).toBe('newpass');

		expect(
			new Date(updated.updatedAt).getTime()
		).toBeGreaterThanOrEqual(new Date(created.updatedAt).getTime());

		expect(() =>
			updateUser('id-inexistente', {
				name: 'x',
				age: 1,
				email: 'x@x.com',
				password: 'x'
			})
		).toThrow('Id not found!');
	});

	test('updateUserPatch (PATCH-like): atualiza somente o que veio; vazio lança erro; id inexistente lança erro', () => {
		const created = postUser({
			name: 'Patch Me',
			age: 20,
			email: 'patch@email.com',
			password: 'secret123'
		});

		const patched = updateUserPatch(created.id, { age: 21 });

		expect(patched.id).toBe(created.id);
		expect(patched.age).toBe(21);
		expect(patched.name).toBe(created.name);
		expect(patched.email).toBe(created.email);

		expect(
			new Date(patched.updatedAt).getTime()
		).toBeGreaterThanOrEqual(new Date(created.updatedAt).getTime());

		expect(() => updateUserPatch(created.id, {})).toThrow(
			'At least one field must be provided'
		);

		expect(() => updateUserPatch('id-inexistente', { name: 'x' })).toThrow(
			'Id not found!'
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

		expect(() => deleteUser('id-inexistente')).toThrow('User not found!');
	});

	test('buildUser: validações essenciais (age <= 0 e falta de parâmetros)', () => {
		expect(() =>
			buildUser({
				name: 'Bad Age',
				age: 0,
				email: 'bad@email.com',
				password: 'secret123'
			})
		).toThrow('Age must be greater than zero!');

		expect(() =>
			buildUser({
				name: '' as any,
				age: 1,
				email: 'x@email.com',
				password: 'secret123'
			})
		).toThrow('ALL PARAMETERS MUST BE PROVIDED!');
	});
});
