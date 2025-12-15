import {
	db,
	postUser,
	getUsers,
	getUniqueUser,
	deleteUsers,
	updateUser
} from './miniOrmVanillaBasic.js';

console.log('PURE TEST');

const user = {
	name: 'Jibrail',
	age: 26,
	email: 'example@email.com',
	password: 'secret1234'
};

const created = postUser(user);

const user2 = {
	name: 'Gabriel',
	age: 26,
	email: 'exampleGabriel@email.com',
	password: 'secret1234'
};

const created2 = postUser(user2);

//Post case:
if (created) console.log('User created!');
try {
	postUser();
	throw new Error("ERRO: postUser should have failed but didn't");
} catch (err) {
	console.log("Input cannot be empty!", err.message);
}

//Get cases: Just a Jest simulation:
const usersListed = getUsers();
if (Array.isArray(usersListed) && usersListed.length > 0) {
	console.log("Get Users successfully!", usersListed)
} else {
	console.log("Failed to get users!");
}

const fetched = getUniqueUser(created.id);

const fetched2 = getUniqueUser(created2.id);

if (fetched && fetched.id === created.id) {
	console.log('User founded!', fetched);
} else {
	console.log("failed to fetch unique user!");
}
if (fetched2 && fetched2.id === created2.id) {
	console.log('User founded!', fetched2);
} else {
	console.log("failed to fetch unique user!");
}

try {
	getUniqueUser('InvalidId');
	throw new Error("ERRO: getUniqueUser should have failed but didn't");
} catch (err) {
	console.log('User not found!', err.message);
}

//DELETE USER
const userToDelete = {
	name: 'toDelete',
	age: 26,
	email: 'exampleGabriel@email.com',
	password: 'secret1234'
}

const userToDeleteCreated = postUser(userToDelete);

const userDeleted = deleteUsers(userToDeleteCreated.id);
if (userDeleted) console.log("User deleted!");

try {
	deleteUsers();
	throw new Error("ERRO: deleteUsers should have failed but didn't");
} catch (err) {
	console.log("User not found!", err.message);
}

//Update user:
const userToUpdate = {
	name: 'toUpdate',
	age: 26,
	email: 'exampleGabriel@email.com',
	password: 'secret1234'
}

const userToUpdateCreated = postUser(userToUpdate); 
console.log("User before update: ", userToUpdateCreated);

const userUpdated = updateUser(userToUpdateCreated.id, {
	name: "New Name",
	age: 30
});

if (userUpdated) console.log('User updated!', userUpdated);

try {
	updateUser();
	throw new Error("ERRO: updateUser should have failed but didn't");
} catch (err) {
	console.log("User not found!", err.message); 
}
