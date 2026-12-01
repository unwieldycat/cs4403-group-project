import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import mime from "mime-types";
import multer, { diskStorage } from "multer";
import "dotenv/config";
import authRouter from "./auth.ts";
import {requireAdmin, setLoggedInUser} from "./auth.ts";
import cookieParser from "cookie-parser"

const app = express();
app.use(cookieParser());
const port = 3000;

const upload = multer({
	storage: diskStorage({
		destination(_req, _file, callback) {
			callback(null, "files/media/");
		},
		filename(_req, file, callback) {
			callback(null, file.originalname);
		},
	}),
});

app.use(express.urlencoded({ extended: false }));

app.use("/auth", authRouter);

app.get("/", (req, res) => {
	res.sendFile(path.join(import.meta.dirname, "../files/pages/home.html"));
});

app.get("/listMedia", async (req, res) => {
	const fileNames = await fs.readdir("files/media");
	res.send(fileNames);
});

// Path traversal to .env: http://localhost:3000/getMedia?fileName=../../.env
app.get("/getMedia", async (req, res) => {
	const fileName = req.query.fileName;

	if (!fileName || typeof fileName != "string") {
		res.send("You need to specify a valid fileName");
		return;
  }

  const mediaDir = path.resolve(
    import.meta.dirname, "../files/media"
  );

  const pathToFile = path.resolve(mediaDir, fileName); 

  // Ensure the resolved path stays inside the media directory
  if (!pathToFile.startsWith(mediaDir + path.sep)) {
    res.status(403).send("Path traversal blocked");
  }

  try {
    const fileData = await fs.readFile(pathToFile); 
    const mimeType = mime.lookup(pathToFile); 

    console.log("sending: ", pathToFile, " ", mimeType);

    res.setHeader("Content-Type", mimeType || "text/plain");
    res.send(fileData);
  } catch {
    res.sendStatus(404); 
  }
});

app.post("/uploadMedia", setLoggedInUser, requireAdmin, upload.single("file"), async (req, res) => {
	if (!req.file) return res.sendStatus(400);

	res.redirect("/");
});

app.listen(port, (error) => {
	if (error) {
		console.error(error);
		process.exit();
	}

	console.log(`Listening on http://localhost:${port}/`);
});
