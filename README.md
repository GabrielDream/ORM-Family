CRUD Vanilla Node + TypeScript — ORM Family

This repository contains a family of mini ORMs built from scratch using JavaScript and TypeScript, with a strong focus on domain logic, data boundaries, and testing — not on frameworks or magical abstractions.

The core idea is to solve the same CRUD problem multiple times, using progressive versions, refining responsibility, safety, and clarity at each step.

🎯 Purpose

	Practice realistic CRUD (create, read, update, delete)

	Understand sanitize vs domain vs data contracts

	Exercise PATCH vs PUT semantics

	Prepare for technical interviews and live coding

	Demonstrate design evolution, not just stack usage

🧱 Structure (ORM Family)

	Each version solves the same problem with increasing rigor:

	Vanilla Basic (JS)
	Pure runtime logic, minimal abstractions.

	Vanilla Sanitized (JS)
	Introduces sanitize to block extra fields and protect updates.

	TypeScript Basic
	Structural typing, interfaces, and essential validations.

	TypeScript + Sanitize (any)
	Sanitization with TypeScript while keeping runtime simple.

	TypeScript Type-Safe (Helper)
	Type-safe sanitization using generic helpers and safe narrowing.

	TypeScript with DTOs (Final version)
	Clear separation between:

	input (DTO)

	domain (buildUser)

	output (response DTO)

	tests validating the data contract

🧪 Tests

	Vanilla JS: “pure” tests running directly with Node (no Jest)

	TypeScript: test suites using Jest + ts-jest

	Tests focus on:

	domain rules

	input validation

	update behavior

	preventing sensitive data leakage (e.g. password)

▶️ How to run
	Install dependencies
	npm install

	Run TypeScript tests
	npm test

	Run pure (Vanilla JS) tests
	node src/OrmFamilly/ormVanillaBasic/miniOrmVanillaBasic.test.js
	node src/OrmFamilly/miniOrmVanillaSanitized/miniOrmVanillaSanitized.test.js

🧠 Why this project exists

	This is not a framework demo or a “toy project”.

	It is a deliberate exercise to:

	understand where data should be validated

	separate boundary, domain, and response layers

	write code that is easy to explain on a whiteboard

	gain fluency with CRUD, partial updates, and testing

-> Architecture Evolution

	[Basic JS] → [Sanitized] → [TypeScript] → [Type-Safe] → [DTO Layer]
		|            |            |            |            |
	Runtime    Field       Type      Generic     Separation
	Logic      Control    Safety     Helpers     of Concerns


📌 Notes

No external ORM was used

No framework dependency

Focused on clarity, control, and intent