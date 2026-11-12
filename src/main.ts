import express from "express";
import fs from "node:fs/promises";
import path from "node:path";

const app = express();
const port = 3000;

app.get("/", (req, res) => {
	res.send("Hello World!");
});

// GET getFile/path/to/file

// /getMedia?fileName=/hello/i/am/some/file/path
app.get("/getMedia", async (req, res) => {
	const fileName = req.query.fileName;

	if (!fileName || typeof fileName != "string") {
		res.send("You need to specify a valid filePath");
		return;
	}

	const pathToFile = path.join("files/media", fileName);
	const fileData = await fs.readFile(pathToFile, { encoding: "utf-8" });

	res.send(fileData);
});

app.listen(port, () => {
	console.log(`Listening on https://localhost:${port}/`);
});
