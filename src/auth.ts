import {
	type Request,
	type Response,
	Router,
	type RequestHandler,
} from "express";
import path from "node:path";
import jwt, { type JwtPayload } from "jsonwebtoken";
import "dotenv/config";
import { readFile } from "node:fs/promises";
import users from "../users.json" with { type: "json" };

const router: Router = Router();

interface SessionPayload extends JwtPayload {
	user: string;
	admin: boolean;
}

export const requireAdmin: RequestHandler = (req, res, next) => {
	// make sure there is a JWT token
	if (!req.cookies.JWT) {
		console.log("CHECKING ADMIN ACCESS: no cookie");
		return res.redirect("/auth/login");
	}

	// get JWT Secret
	let jwtSecret = process.env.JWT_SECRET;
	if (!jwtSecret) {
		console.warn("CHECKING ADMIN ACCESS: JWT secret is not configured");
		return res.sendStatus(500);
	}

	// make sure JWT hasn't been tampered with
	let JWT_payload;
	try {
		JWT_payload = jwt.verify(req.cookies.JWT, jwtSecret) as SessionPayload;
	} catch (err) {
		console.warn(
			`CHECKING ADMIN ACCESS: JWT Verification failed (Potential cookie tampering!)`,
		);
		return res.sendStatus(401);
	}

	// check if JWT admin property is true
	if (JWT_payload.admin) {
		console.log(JWT_payload.admin);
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

	let token;
	let found = false;

	for (const user of users) {
		if (username === user.user && password == user.password) {
			token = jwt.sign({ user: username, admin: user.admin }, jwtSecret);

			found = true;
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

router.post("/logout", (req, res) => {
	res.cookie("JWT", "", {
		maxAge: 0,
	});

	return res.redirect("/");
});

router.get("/status", requireAdmin, (req, res) => {
	if (!req.cookies.JWT) {
		console.log("CHECKING ADMIN ACCESS: no cookie");
		return res.json({ authed: false, admin: false });
	}

	let jwtSecret = process.env.JWT_SECRET;
	if (!jwtSecret) {
		console.warn("CHECKING ADMIN ACCESS: JWT secret is not configured");
		return res.sendStatus(500);
	}

	let JWT_payload;
	try {
		JWT_payload = jwt.verify(req.cookies.JWT, jwtSecret) as SessionPayload;
	} catch (err) {
		return res.json({ authed: false, admin: false });
	}

	// check if JWT admin property is true
	if (JWT_payload.admin) {
		return res.json({ authed: true, admin: true });
	} else {
		console.warn(
			`CHECKING ADMIN ACCESS: Regular user trying to access admin page`,
		);
		return res.json({ authed: true, admin: false });
	}
});

export default router;
