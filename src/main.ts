import express from "express";

const app = express();
const port = 3000;

app.get("/", (req, res) => {
	res.send("Hello World!");
});

// /getMedia?filePath=/hello/i/am/some/file/path
app.get("/getMedia", (req, res) => {
	const filePath = req.query.filePath;

	if (!filePath) {
		res.send("You need to specify a filePath");
		return;
	}

	// TODO: Get file from file system
	res.send("you wanted to get " + filePath);
});

app.listen(port, () => {
	console.log(`Listening on https://localhost:${port}/`);
});
