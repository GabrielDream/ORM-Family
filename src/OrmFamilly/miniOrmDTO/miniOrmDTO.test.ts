/// <reference types="jest" />

import {
	db,
	sanitizeUserInput,
	buildUser,
	postDb,
	getUser,
	updateUser,
	deleteUser
} from './miniOrmDTO'; 

beforeEach(() => {
	db.users.length = 0;
});

afterEach(() => {
	db.users.length = 0;
});

describe('miniOrmDTO - essential suite', () => {
	test('sanitizeUserInput: rejeita input inválido e campos extras', () => {
		expect(() => sanitizeUserInput(null)).toThrow('Invalid input');
		expect(() => sanitizeUserInput('x' as any)).toThrow('Invalid input');

		expect(() =>
			sanitizeUserInput({
				name: 'Gabriel',
				age: 26,
				email: 'g@email.com',
				password: '123',
				role: 'ADMIN'
			} as any)
		).toThrow('Extra fields not allowed');
	});

	test('sanitizeUserInput: aceita payload válido e tipa corretamente', () => {
		const dto = sanitizeUserInput({
			name: 'Gabriel',
			age: 26,
			email: 'g@email.com',
			password: '123'
		});

		expect(dto.name).toBe('Gabriel');
		expect(dto.age).toBe(26);
		expect(dto.email).toBe('g@email.com');
		expect(dto.password).toBe('123');
	});

	test('postDb + getUser: cria usuário e getUser NÃO retorna password', () => {
		const dto = sanitizeUserInput({
			name: 'Jibrail',
			age: 26,
			email: 'jibrail@email.com',
			password: 'secret123'
		});

		const created = postDb(dto);

		expect(created.id).toBeDefined();
		expect(created.createdAt).toBeDefined();
		expect(created.updatedAt).toBeDefined();

		const list = getUser();
		expect(list).toHaveLength(1);

		const saved = list[0];
		if (!saved) throw new Error('User not found in list');

		expect(saved.id).toBe(created.id);
		expect(saved.email).toBe('jibrail@email.com');

		// garante que password não vaza no response
		expect((saved as any).password).toBeUndefined();
	});

	test('buildUser: validações essenciais de domínio', () => {
		expect(() =>
			buildUser({
				name: '',
				age: 26,
				email: 'x@email.com',
				password: '123'
			})
		).toThrow('Name is required');

		expect(() =>
			buildUser({
				name: 'Ok',
				age: 0,
				email: 'x@email.com',
				password: '123'
			})
		).toThrow('Age must be greater than zero');

		expect(() =>
			buildUser({
				name: 'Ok',
				age: 10,
				email: '',
				password: '123'
			})
		).toThrow('Email is required');

		expect(() =>
			buildUser({
				name: 'Ok',
				age: 10,
				email: 'x@email.com',
				password: ''
			})
		).toThrow('Password is required');
	});

	test('updateUser: atualiza e atualiza updatedAt; id inexistente lança erro', () => {
		const created = postDb(
			sanitizeUserInput({
				name: 'User 1',
				age: 25,
				email: 'u1@email.com',
				password: 'secret123'
			})
		);

		const updated = updateUser(
			created.id,
			sanitizeUserInput({
				name: 'User 1 Updated',
				age: 30,
				email: 'u1updated@email.com',
				password: 'newpass'
			})
		);

		expect(updated.id).toBe(created.id);
		expect(updated.name).toBe('User 1 Updated');
		expect(updated.age).toBe(30);
		expect(updated.email).toBe('u1updated@email.com');

		expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
			new Date(created.updatedAt).getTime()
		);

		expect(() =>
			updateUser(
				'id-inexistente',
				sanitizeUserInput({
					name: 'x',
					age: 1,
					email: 'x@x.com',
					password: 'x'
				})
			)
		).toThrow('USER NOT FOUND');
	});

	test('deleteUser: remove e retorna true; id inexistente lança erro', () => {
		const created = postDb(
			sanitizeUserInput({
				name: 'To Delete',
				age: 33,
				email: 'del@email.com',
				password: 'secret123'
			})
		);

		expect(getUser()).toHaveLength(1);

		const ok = deleteUser(created.id);
		expect(ok).toBe(true);
		expect(getUser()).toHaveLength(0);

		expect(() => deleteUser('id-inexistente')).toThrow('USER NOT FOUND!');
	});
});
