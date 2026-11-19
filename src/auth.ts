import { type Request, type Response, Router, type RequestHandler } from "express"
import path from "node:path"
import jwt from "jsonwebtoken"
import 'dotenv/config'

const router: Router = Router();

export const requireAdmin: RequestHandler = (req, res, next) => {
	// make sure there is a JWT token
	if (! req.cookies.JWT){
		console.log("CHECKING ADMIN ACCESS: no cookie")
		return res.redirect("/auth/login")
	}

	// get JWT Secret
	let jwtSecret = process.env.JWT_SECRET;
	if (!jwtSecret) {
		console.warn("CHECKING ADMIN ACCESS: JWT secret is not configured")
		return res.sendStatus(500);
	}

	// make sure JWT hasn't been tampered with
	try{
		jwt.verify(req.cookies.JWT, jwtSecret)
		console.log(`CHECKING ADMIN ACCESS: Success!`);
		next();
	} catch (err) {
		console.warn(`CHECKING ADMIN ACCESS: JWT Verification failed (Potential cookie tampering!)`);
		return res.sendStatus(401);
	}
};

router.get("/login", (req, res) => {
  res.sendFile(
    path.join(import.meta.dirname, "../files/pages/login.html")
  );
});

router.post("/login", (req, res) => {
	const { username } = req.body;
	const { password } = req.body;

	if (typeof username !== "string") {
		return res.status(400).json({
			error: "Username is required",
		});
	}

	if (username !== process.env.AUTH_USERNAME) {
		return res.status(401).json({
			error: "Invalid username",
		});
	}

	if (typeof password !== "string") {
		return res.status(400).json({
			error: "Password is required",
		});
	}

	if (password !== process.env.AUTH_PASSWORD) {
		return res.status(401).json({
			error: "Invalid password",
		});
	}

	let jwtSecret = process.env.JWT_SECRET;
	if (!jwtSecret) {
		return res.status(500).json({
			error: "JWT secret is not configured",
		});
	}

	// got this far = logged in = admin access
	const token = jwt.sign({ user: username, admin: true}, jwtSecret);
	res.cookie('JWT', token, {
		maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
		httpOnly: true,              
		secure: true,                
		sameSite: 'strict'           
	});

	return res.redirect("/");
});

router.get("/status", requireAdmin, (req, res) => {
	return res.status(200).json({
		isAdmin: true
	});
});


export default router;
