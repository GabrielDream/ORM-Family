/// <reference types="jest" />

import {
	db,
	postDb,
	updateDb,
	deleteDb,
	listDb,
	buildUser
} from './miniOrmSanitizedTypeSafe';

beforeEach(() => {
	db.users.length = 0;
});

afterEach(() => {
	db.users.length = 0;
});

describe('miniOrmSanitizedTypeSafe - essential suite', () => {
	test('postDb: cria usuário válido e salva no db', () => {
		const user = postDb({
			name: 'Gabriel',
			age: 25,
			email: 'gabriel@example.com',
			password: 'secret123'
		});

		expect(user.id).toBeDefined();
		expect(user.createdAt).toBeDefined();
		expect(user.updatedAt).toBeDefined();

		const users = listDb();
		expect(users).toHaveLength(1);

		const saved = users[0];
		if (!saved) throw new Error('User not found in list');

		expect(saved.email).toBe('gabriel@example.com');
	});

	test('sanitize: não permite campos extras no payload', () => {
		const createFn = () =>
			buildUser({
				// @ts-expect-error campo extra proposital
				role: 'ADMIN',
				name: 'Foo',
				age: 20,
				email: 'foo@example.com',
				password: '123456'
			});

		expect(createFn).toThrow('EXTRA FIELDS ARE NOT ALLOWED:');
	});

	test('buildUser: não cria usuário se campos obrigatórios faltarem', () => {
		const fn = () =>
			postDb({
				name: 'SemDados'
			});

		expect(fn).toThrow('REQUIRED FIELDS ARE MISSING!');
	});

	test('updateDb: atualiza campos e NÃO muta o objeto anterior', () => {
		const created = postDb({
			name: 'Original',
			age: 25,
			email: 'orig@example.com',
			password: '123456'
		});

		const updated = updateDb(created.id, { name: 'Atualizado' });

		// ainda só existe 1 usuário
		const users = listDb();
		expect(users).toHaveLength(1);

		// id permanece e nome muda
		expect(updated.id).toBe(created.id);
		expect(updated.name).toBe('Atualizado');

		// referência diferente (imutabilidade)
		expect(updated).not.toBe(created);

		// updatedAt foi setado (evitar flake)
		expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
			new Date(created.updatedAt).getTime()
		);
	});

	test('deleteDb: remove usuário e retorna boolean correto', () => {
		const created = postDb({
			name: 'ToDelete',
			age: 30,
			email: 'delete@example.com',
			password: '123456'
		});

		const ok = deleteDb(created.id);
		const fail = deleteDb('nao-existe');

		const users = listDb();

		expect(ok).toBe(true);
		expect(fail).toBe(false);
		expect(users).toHaveLength(0);
	});

	test('updateDb: lança erro ao tentar atualizar usuário inexistente', () => {
		const fn = () => updateDb('id-que-nao-existe', { name: 'X' });

		expect(fn).toThrow('USER NOT FOUND');
	});
});
