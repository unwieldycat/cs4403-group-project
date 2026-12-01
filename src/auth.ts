import {
	type Request,
	type Response,
	Router,
	type RequestHandler,
} from "express";
import path from "node:path";
import jwt, { type JwtPayload } from "jsonwebtoken";
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";

const USER_FILE = "users.json";
const router: Router = Router();

interface SessionPayload extends JwtPayload {
	session_id: number;
}

/*
Finds a user's information from a session_id

Throws error only if the JWT secret isn't set up

Sets variables:
res.locals.user_exists : boolean - false if cookie isn't present, or JWT was tampered with, or session_id doesn't match any users
res.locals.users_json : string - JSON parse of users.json file
res.locals.user_index : number - index of user associated with session_id, -1 if user doesn't exist
*/
export const setLoggedInUser: RequestHandler = (req, res, next) => {
	res.locals.user_exists = true;

	// no JWT cookie = already logged out = set user as non existent
	if (!req.cookies.JWT) {
		console.log("CHECKING LOGGED IN USER: no cookie");
		res.locals.user_exists = false;
	}

	// make sure secret is configured, throw error if not
	let jwtSecret = process.env.JWT_SECRET;
	if (!jwtSecret) {
		console.warn("CHECKING LOGGED IN USER: JWT Secret not configured");
		res.locals.user_exists = false;
		return res.sendStatus(500);
	}

	// tampered JWT => set user as non existent
	let JWT_payload;
	try {
		JWT_payload = jwt.verify(req.cookies.JWT, jwtSecret) as SessionPayload;
	} catch (err) {
		res.locals.user_exists = false;
	}

	// try to find user from session_id, make sure they are logged in
	// If user not found, set user as non existent
	res.locals.users_json = JSON.parse(readFileSync(USER_FILE, 'utf-8'));
	res.locals.user_index = -1;

	// check each user to find one with associated session_id
	if (res.locals.user_exists && JWT_payload) {
		for (let i = 0; i < res.locals.users_json.length; i++) {
			let user = res.locals.users_json[i];
			if (JWT_payload.session_id === user.session_id && user.active) {
				// user is found, save index of user
				res.locals.user_index = i;
			}
		}
	}

	// If user is found, send legitimate full json and location of user 
	next();
};

export const requireAdmin: RequestHandler = (req, res, next) => {
	// make sure there is a JWT token
	if (!res.locals.user_exists){
		console.warn("CHECKING ADMIN ACCESS: either no cookie, or tampered JWT, or session_id doesn't correspond to logged in user")
	}

	// check if JWT admin property is true
	let admin_access = res.locals.users_json[res.locals.user_index].admin;
	if (admin_access) {
		console.log("CHECKING ADMIN ACCESS: granted");
		next();
	} else {
		console.warn(
			`CHECKING ADMIN ACCESS: Regular user trying to access admin page`,
		);
		return res.redirect("/");
	}
};


router.get("/login", (req, res) => {
	res.sendFile(path.join(import.meta.dirname, "../files/pages/login.html"));
});

router.post("/login", (req, res) => {
	const { username } = req.body;
	const { password } = req.body;

	// check for required fields
	if (typeof username !== "string") {
		return res.status(400).json({
			error: "Username is required",
		});
	}

	if (typeof password !== "string") {
		return res.status(400).json({
			error: "Password is required",
		});
	}

	// check that JWT authentication is set up
	let jwtSecret = process.env.JWT_SECRET;
	if (!jwtSecret) {
		return res.status(500).json({
			error: "JWT secret is not configured",
		});
	}

	// Check known usernames
	let users_file = readFileSync(USER_FILE, 'utf-8');
	let users_json = JSON.parse(users_file)
	let token;
	let found = false;

	for (const user of users_json) {
		// find the user based on username and password
		if (username === user.user && password == user.password) {
			// set the session id based on if they are admin or not
			let session_id = 42; //session id for regular user
			if (user.admin){
				session_id = 1024;
			}
			token = jwt.sign({ session_id: session_id }, jwtSecret);
			found = true;
			// activate the user's session
			user.active = true;
			writeFileSync(USER_FILE, JSON.stringify(users_json, null, 4))
		}
	}

	if (!found) {
		return res.status(401).json({
			error: "Invalid credentials",
		});
	}

	// got this far = logged in = JWT generated
	res.cookie("JWT", token, {
		maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
		httpOnly: true,
		secure: true,
		sameSite: "strict",
	});

	return res.redirect("/");
});

router.post("/logout", setLoggedInUser, (req, res) => {
	// if user exists, set their session as inactive
	if (res.locals.user_exists){
		res.locals.users_json[res.locals.user_index].active = false;
	}
	writeFileSync(USER_FILE, JSON.stringify(res.locals.users_json, null, 4))

	// delete the cookie no matter what
	res.cookie("JWT", "", {
		maxAge: 0,
	});

	return res.redirect("/");
});

router.get("/status", setLoggedInUser, (req, res) => {
	// logged in user doesn't exist
	if (! res.locals.user_exists){
		return res.json({ authed: false, admin: false });
	}
	let user = res.locals.users_json[res.locals.user_index]

	// Check whether logged in user is admin or not
	if (user.admin) {
		return res.json({ authed: true, admin: true });
	} else {
		console.warn(
			`CHECKING ADMIN ACCESS: Regular user trying to access admin page`,
		);
		return res.json({ authed: true, admin: false });
	}
});

export default router;
