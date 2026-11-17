import { Router, type RequestHandler } from "express"
import session from "express-session"
import path from "node:path"

const router: Router = Router();

declare module "express-session" {
  interface SessionData {
    isAdmin?: boolean; 
  }
}

// middleware
export const authSession = session({
  secret: "bad-secret",
  resave: false,
  saveUninitialized: false
});

// admin only middleware 
export const requireAdmin: RequestHandler = (req, res, next) => {
  if (!req.session.isAdmin) {
    res.status(401).send("Unauthorized")
    return; 
  }

  next();
}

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

	return res.status(200).json({
		message: "Authentication successful",
	});
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  })
})

router.get("/status", (req, res) => {
  res.json({ isAdmin: req.session.isAdmin === true }); 
})

export default router;
