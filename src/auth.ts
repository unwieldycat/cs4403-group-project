import { type Request, type Response, Router, type RequestHandler } from "express"
import path from "node:path"
import jwt, { type JwtPayload } from "jsonwebtoken"
import 'dotenv/config'

const router: Router = Router();

interface SessionPayload extends JwtPayload {
	user: string
	admin: boolean
}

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
	let JWT_payload;
	try{
		JWT_payload = jwt.verify(req.cookies.JWT, jwtSecret) as SessionPayload;
	} catch (err) {
		console.warn(`CHECKING ADMIN ACCESS: JWT Verification failed (Potential cookie tampering!)`);
		return res.sendStatus(401);
	}

	// check if JWT admin property is true
	if (JWT_payload.admin) {
		console.log(JWT_payload.admin)
		next();
	} else {
		console.warn(`CHECKING ADMIN ACCESS: Regular user trying to access admin page`)
		return res.redirect("/");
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

	// keep track of wheter user logging into admin or regular account
	let regular_user = true;

	// Check known usernames
	if (username == process.env.ADMIN_USERNAME) {
		regular_user = false;
	} else if (username !== process.env.REGULAR_USERNAME) {
		return res.status(401).json({
			error: "Invalid username",
		});
	}

	// if regular user logging in, check against regular user password
	let token;
	if (regular_user){
		if (password !== process.env.REGULAR_PASSWORD){
			return res.status(401).json({
				error: "Invalid password",
			}); 
		} else {
			console.log('regular user loging in')
			token = jwt.sign({ user: username, admin: false}, jwtSecret);
		}
	}

	// same check for admin
	if (! regular_user){
		if (password !== process.env.ADMIN_PASSWORD) {
			return res.status(401).json({
				error: "Invalid password",
			})
		} else {
			console.log('admin loging in')
			console.log(`regular user: ${regular_user}\nusername: ${username}\nadmin_username: ${process.env.ADMIN_USERNAME}`)
			token = jwt.sign({ user: username, admin: true}, jwtSecret);
		}
	}


	// got this far = logged in = JWT generated
	res.cookie('JWT', token, {
		maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
		httpOnly: true,              
		secure: true,                
		sameSite: 'strict'           
	});

	return res.redirect("/");
});

router.post("/logout", (req, res) => {
	res.cookie('JWT', '', {
		maxAge:	0
	});

	return res.redirect("/");
});

router.get("/status", requireAdmin, (req, res) => {
	return res.status(200).json({
		isAdmin: true
	});
});


export default router;
