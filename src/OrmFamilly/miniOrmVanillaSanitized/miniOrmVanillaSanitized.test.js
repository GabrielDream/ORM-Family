import {
	postUser,
	getUsers,
	getUniqueUser,
	deleteUser,
	updateUser
} from './miniOrmVanillaSanitized.js';

const user1 = {
	name: "Gabriel",
	age: 26,
	email: "gabriel@email.com",
	password: "12324345"
};

const user2 = {
	name: "dsdsdGabriel",
	age: 26,
	email: "gabriel@email.com",
	password: "12324345"
};

//Post cases:
const user1Created = postUser(user1);
const user2Created = postUser(user2);
if (user1Created) console.log("User created!");
try {
	postUser();
	console.log("Strange... no error thrown"); // caso inesperado
} catch (err) {
	console.log("Input cannot be enpty!");
}

//Get cases: 
const check = getUsers();
if (Array.isArray(check) && check.length > 0) {
	console.log("Users: ", check);
}

const checkByid = getUniqueUser(user1Created.id);
if (checkByid) console.log("User:", checkByid);


//Delete cases: 
const userToDelete = {
	name: "dsdsdGabriel",
	age: 26,
	email: "gabriel@email.com",
	password: "12324345"
}

const createUserToDelete = postUser(userToDelete);

const deleted = deleteUser(createUserToDelete.id);
if (deleted) {
	console.log("USER DELETED!");
}


//Update case:
const userToUpdate = {
	name: "dsdsdGabriel",
	age: 26,
	email: "gabriel@email.com",
	password: "12324345"
}

const createUserUpdate = postUser(userToUpdate);

const userUpdated = updateUser(createUserUpdate.id, {
	name: "New Name",
	age: 30
});

if (userToUpdate) console.log("USER UPDATED! Previous user: ", createUserUpdate, "User updated: ", userUpdated);

