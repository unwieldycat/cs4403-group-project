import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import mime from "mime-types";

const app = express();
const port = 3000;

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

	const pathToFile = path.join("files/media", fileName);
	const fileData = await fs.readFile(pathToFile);
	const mimeType = mime.lookup(pathToFile);

	console.log("sending: ", pathToFile, " ", mimeType);

	if (mimeType) {
		res.setHeader("Content-Type", mimeType);
	} else {
		res.setHeader("Content-Type", "text/plain");
	}

	res.send(fileData);
});

app.listen(port, () => {
	console.log(`Listening on http://localhost:${port}/`);
});
